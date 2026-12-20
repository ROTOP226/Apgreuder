import { world, system, ItemStack } from "@minecraft/server";
import { ActionFormData, ModalFormData } from "@minecraft/server-ui";
import { ITEMS } from "./items.js";

const TIERS = [
  { name: "Обычные", color: "§7", icon: "▪", max: 10 },
  { name: "Редкие", color: "§9", icon: "◆", max: 60 },
  { name: "Эпические", color: "§5", icon: "★", max: 200 },
  { name: "Легендарные", color: "§6", icon: "✦", max: Infinity }
];
const PAGE = 20;
const MAX_CHANCE = 90;
const MIN_CHANCE = 1;
const BAR_LEN = 24;
const DEFAULT_VALUE = 2;
const busy = new Set();

const VALUES = {};
const NAMES = {};
for (const [id, name, value] of ITEMS) {
  VALUES[id] = value;
  NAMES[id] = name;
}

let REWARDS = null;
function getRewards() {
  if (REWARDS) return REWARDS;
  REWARDS = [];
  for (const it of ITEMS) {
    try {
      new ItemStack(it[0], 1);
      REWARDS.push(it);
    } catch (e) {}
  }
  REWARDS.sort((a, b) => a[2] - b[2]);
  return REWARDS;
}

function valueOf(id) {
  return VALUES[id] ?? DEFAULT_VALUE;
}
function nameOf(id) {
  return NAMES[id] ?? id.replace("minecraft:", "").replace(/_/g, " ");
}
function tierOf(v) {
  return TIERS.findIndex((t) => v <= t.max);
}
function calcChance(stakeValue, rewardId, qty) {
  const c = Math.round((stakeValue / (valueOf(rewardId) * qty)) * 100);
  return Math.max(MIN_CHANCE, Math.min(MAX_CHANCE, c));
}
function maxQtyFor(stakeValue, rewardId) {
  const q = Math.floor((stakeValue * 100) / (valueOf(rewardId) * MIN_CHANCE));
  return Math.max(1, Math.min(64, q));
}
function qtyForChance(stakeValue, rewardId, target) {
  const q = Math.floor((stakeValue * 100) / (valueOf(rewardId) * target));
  return Math.max(1, Math.min(maxQtyFor(stakeValue, rewardId), q));
}
function chanceBar(c) {
  const filled = Math.round(c / 10);
  const color = c >= 50 ? "§a" : c >= 20 ? "§e" : "§c";
  return `${color}${"█".repeat(filled)}§8${"█".repeat(10 - filled)}`;
}

const PRESETS = [
  { name: "Свой выбор (ползунок)", chance: 0 },
  { name: "Безопасный ~75%", chance: 75 },
  { name: "Средний ~50%", chance: 50 },
  { name: "Рискованный ~25%", chance: 25 },
  { name: "Крупный ~10%", chance: 10 },
  { name: "Максимум (шанс от 1%)", chance: -1 }
];

function giveItems(player, id, qty) {
  const inv = player.getComponent("inventory").container;
  const maxStack = new ItemStack(id, 1).maxAmount;
  let left = qty;
  while (left > 0) {
    const n = Math.min(left, maxStack);
    const leftover = inv.addItem(new ItemStack(id, n));
    if (leftover) player.dimension.spawnItem(leftover, player.location);
    left -= n;
  }
}

function stakeSlots(player) {
  const inv = player.getComponent("inventory").container;
  const slots = [];
  for (let i = 0; i < inv.size; i++) {
    const it = inv.getItem(i);
    if (it && it.typeId !== "upgrader:upgrader") {
      slots.push({ slot: i, id: it.typeId, amount: it.amount });
    }
  }
  return slots;
}

function sendStakeList(player) {
  const slots = stakeSlots(player);
  player.sendMessage("§8━━━━━━━━━━━━━━━━━━");
  player.sendMessage("§6§l✦ АПГРЕЙДЕР: что можно ставить");
  if (slots.length === 0) player.sendMessage("§c В инвентаре нет предметов.");
  for (const s of slots) {
    player.sendMessage(`§7• §f${nameOf(s.id)} x${s.amount} §8(цена за 1: ${valueOf(s.id)})`);
  }
  player.sendMessage("§7 Ставить можно любой предмет. Награды: " + getRewards().length + " шт.");
  player.sendMessage("§7 Присядьте и нажмите на предмет, чтобы увидеть этот список.");
  player.sendMessage("§8━━━━━━━━━━━━━━━━━━");
}

world.afterEvents.itemUse.subscribe((ev) => {
  if (ev.itemStack.typeId !== "upgrader:upgrader") return;
  const player = ev.source;
  if (busy.has(player.id)) return;
  system.run(() => {
    if (player.isSneaking) sendStakeList(player);
    else openStake(player);
  });
});

function openStake(player) {
  const slots = stakeSlots(player);
  if (slots.length === 0) {
    player.sendMessage("§c✖ В инвентаре нет предметов для ставки.");
    return;
  }
  const maxStake = Math.max(...slots.map((s) => s.amount));
  new ModalFormData()
    .title("§l§6✦ АПГРЕЙДЕР ✦")
    .dropdown(
      "§e▶ Предмет для ставки",
      slots.map((s) => `${nameOf(s.id)} x${s.amount} §8(слот ${s.slot + 1}, цена ${valueOf(s.id)})`),
      0
    )
    .slider("§e▶ Сколько ставить", 1, Math.max(2, maxStake), 1, 1)
    .show(player)
    .then((res) => {
      if (res.canceled || !res.formValues) return;
      const s = slots[res.formValues[0]];
      const amt = Math.max(1, Math.min(s.amount, res.formValues[1]));
      openTier(player, s, amt);
    });
}

function openTier(player, s, amt) {
  const stakeValue = valueOf(s.id) * amt;
  const all = getRewards();
  const form = new ActionFormData()
    .title("§l§6✦ АПГРЕЙДЕР ✦")
    .body(
      `§8━━━━━━━━━━━━━━━━━━\n§e Ставка: §f${nameOf(s.id)} x${amt}\n§e Ценность: §f${stakeValue}\n` +
      `§8━━━━━━━━━━━━━━━━━━\n§7 Всего наград: §f${all.length}\n§7 Выберите категорию:`
    )
    .button("§8← Назад")
    .button("§b§l🔍 Поиск по названию");
  TIERS.forEach((t, ti) => {
    const list = all.filter((it) => tierOf(it[2]) === ti);
    form.button(`${t.color}§l${t.icon} ${t.name}\n§r§7${list.length} предм.`);
  });
  form.show(player).then((res) => {
    if (res.canceled) return;
    if (res.selection === 0) return openStake(player);
    if (res.selection === 1) return openSearch(player, s, amt);
    const ti = res.selection - 2;
    const list = all.filter((it) => tierOf(it[2]) === ti);
    const t = TIERS[ti];
    showList(player, s, amt, list, `${t.color}§l${t.icon} ${t.name}`, 0, () => openTier(player, s, amt));
  });
}

function openSearch(player, s, amt) {
  new ModalFormData()
    .title("§l§b🔍 Поиск награды")
    .textField("Название или ID (например: алмаз, diamond, music)", "введите текст", "")
    .show(player)
    .then((res) => {
      if (res.canceled || !res.formValues) return;
      const q = String(res.formValues[0] ?? "").trim().toLowerCase();
      if (!q) return openTier(player, s, amt);
      const list = getRewards().filter((it) => it[0].includes(q) || it[1].toLowerCase().includes(q));
      if (list.length === 0) {
        player.sendMessage(`§c✖ Ничего не найдено по запросу: ${q}`);
        return openTier(player, s, amt);
      }
      showList(player, s, amt, list, `§b§l🔍 ${q}`, 0, () => openTier(player, s, amt));
    });
}

function showList(player, s, amt, list, title, page, back) {
  const stakeValue = valueOf(s.id) * amt;
  const pages = Math.max(1, Math.ceil(list.length / PAGE));
  page = Math.max(0, Math.min(pages - 1, page));
  const slice = list.slice(page * PAGE, page * PAGE + PAGE);
  const form = new ActionFormData()
    .title(`${title} §r§8${page + 1}/${pages}`)
    .body(`§e Ставка: §f${nameOf(s.id)} x${amt} §7(цена ${stakeValue})\n§7 Шанс указан для 1 штуки награды.`);
  const actions = [];
  form.button("§8← Назад");
  actions.push(back);
  for (const [id, name, value, icon] of slice) {
    const c = calcChance(stakeValue, id, 1);
    const color = TIERS[tierOf(value)].color;
    const text = `${color}§l${name}\n§r${chanceBar(c)} §f${c}% §8(цена ${value})`;
    if (icon) form.button(text, icon);
    else form.button(text);
    actions.push(() => openQty(player, s, amt, id, () => showList(player, s, amt, list, title, page, back)));
  }
  if (page > 0) {
    form.button("§e◀ Предыдущая страница");
    actions.push(() => showList(player, s, amt, list, title, page - 1, back));
  }
  if (page < pages - 1) {
    form.button("§e▶ Следующая страница");
    actions.push(() => showList(player, s, amt, list, title, page + 1, back));
  }
  form.show(player).then((res) => {
    if (res.canceled) return;
    const fn = actions[res.selection];
    if (fn) fn();
  });
}

function openQty(player, s, amt, rewardId, back) {
  const stakeValue = valueOf(s.id) * amt;
  const c1 = calcChance(stakeValue, rewardId, 1);
  const mq = maxQtyFor(stakeValue, rewardId);
  new ModalFormData()
    .title(`§l§6✦ ${nameOf(rewardId)}`)
    .dropdown("§d▶ Пресет шанса", PRESETS.map((p) => p.name), 0)
    .slider(`§b▶ Сколько выиграть §7(1 шт: ${c1}%, макс. ${mq})`, 1, 64, 1, 1)
    .show(player)
    .then((res) => {
      if (res.canceled || !res.formValues) return;
      const preset = PRESETS[res.formValues[0]];
      let qty;
      if (preset.chance === 0) qty = res.formValues[1];
      else if (preset.chance === -1) qty = mq;
      else qty = qtyForChance(stakeValue, rewardId, preset.chance);
      qty = Math.max(1, Math.min(mq, qty));
      openConfirm(player, s, amt, rewardId, qty, calcChance(stakeValue, rewardId, qty), back);
    });
}

function openConfirm(player, s, amt, rewardId, qty, chance, back) {
  new ActionFormData()
    .title("§l§6✦ ПОДТВЕРЖДЕНИЕ ✦")
    .body(
      `§8━━━━━━━━━━━━━━━━━━\n` +
      `§c Ставка:   §f${nameOf(s.id)} x${amt}\n` +
      `§a Выигрыш: §f${nameOf(rewardId)} x${qty}\n` +
      `§8━━━━━━━━━━━━━━━━━━\n` +
      ` ${chanceBar(chance)}\n` +
      `§a Шанс успеха:   §f${chance}%\n` +
      `§c Шанс провала: §f${100 - chance}%\n` +
      `§8━━━━━━━━━━━━━━━━━━\n` +
      `§7 При неудаче ставка сгорает.`
    )
    .button("§a§l▶ КРУТИТЬ")
    .button("§e✎ Изменить выигрыш")
    .button("§c✖ Отмена")
    .show(player)
    .then((res) => {
      if (res.canceled || res.selection === 2) return;
      if (res.selection === 1) return openQty(player, s, amt, rewardId, back);
      startSpin(player, s, amt, rewardId, qty, chance);
    });
}

function buildBar(zoneLen, pos) {
  let out = "§8[";
  for (let i = 0; i < BAR_LEN; i++) {
    if (i === pos) out += "§f§l█§r";
    else out += i < zoneLen ? "§a▌" : "§4▌";
  }
  return out + "§8]";
}

function startSpin(player, s, amt, rewardId, qty, chance) {
  const inv = player.getComponent("inventory").container;
  const cur = inv.getItem(s.slot);
  if (!cur || cur.typeId !== s.id || cur.amount < amt) {
    player.sendMessage("§c✖ Ставка изменилась в инвентаре. Откройте апгрейдер заново.");
    return;
  }
  if (cur.amount === amt) inv.setItem(s.slot, undefined);
  else {
    cur.amount -= amt;
    inv.setItem(s.slot, cur);
  }
  busy.add(player.id);
  const zoneLen = Math.max(1, Math.round((BAR_LEN * chance) / 100));
  const win = Math.random() * 100 < chance;
  const finalPos = win
    ? Math.floor(Math.random() * zoneLen)
    : zoneLen + Math.floor(Math.random() * Math.max(1, BAR_LEN - zoneLen));
  const total = BAR_LEN * 2 + finalPos + 1;
  let i = 0;
  const tick = () => {
    if (!player.isValid) {
      busy.delete(player.id);
      return;
    }
    const pos = i % BAR_LEN;
    player.onScreenDisplay.setActionBar(`§6§l✦ АПГРЕЙДЕР §r§7| шанс §a${chance}%\n${buildBar(zoneLen, pos)}`);
    player.playSound("random.click", { volume: 0.6, pitch: 0.8 + (i / total) * 1.2 });
    i++;
    if (i >= total) {
      system.runTimeout(() => finish(player, win, rewardId, qty, chance, zoneLen, finalPos), 10);
      return;
    }
    system.runTimeout(tick, 1 + Math.floor(Math.pow(i / total, 2.2) * 7));
  };
  tick();
}

function finish(player, win, rewardId, qty, chance, zoneLen, finalPos) {
  busy.delete(player.id);
  if (!player.isValid) return;
  player.onScreenDisplay.setActionBar(buildBar(zoneLen, finalPos));
  if (win) {
    giveItems(player, rewardId, qty);
    player.onScreenDisplay.setTitle("§a§l✔ УСПЕХ!", {
      subtitle: `§f${nameOf(rewardId)} x${qty}`,
      fadeInDuration: 5,
      stayDuration: 50,
      fadeOutDuration: 10
    });
    player.sendMessage(`§a✔ Успех! Получено: ${nameOf(rewardId)} x${qty} (шанс ${chance}%)`);
    player.playSound("random.levelup");
  } else {
    player.onScreenDisplay.setTitle("§c§l✖ НЕУДАЧА", {
      subtitle: "§7Ставка сгорела",
      fadeInDuration: 5,
      stayDuration: 40,
      fadeOutDuration: 10
    });
    player.sendMessage(`§c✖ Неудача. Ставка сгорела (шанс был ${chance}%)`);
    player.playSound("random.break");
  }
}
