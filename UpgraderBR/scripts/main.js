import { world, system, ItemStack } from "@minecraft/server";
import { ActionFormData, ModalFormData } from "@minecraft/server-ui";
import { ITEMS } from "./items.js";
import "./machine.js";

const TIERS = [
  { ru: "Обычные", en: "Common", color: "§7", icon: "▪", max: 10 },
  { ru: "Редкие", en: "Rare", color: "§9", icon: "◆", max: 60 },
  { ru: "Эпические", en: "Epic", color: "§5", icon: "★", max: 200 },
  { ru: "Легендарные", en: "Legendary", color: "§6", icon: "✦", max: Infinity }
];
const PAGE = 20;
const MAX_CHANCE = 90;
const MIN_CHANCE = 1;
const BAR_LEN = 24;
const DEFAULT_VALUE = 2;
const LANG_KEY = "upg_lang";
const busy = new Set();

const S = {
  ru: {
    title: "§l§6✦ АПГРЕЙДЕР ✦",
    stakeItem: "§e▶ Предмет для ставки",
    stakeAmount: "§e▶ Сколько ставить",
    language: "§e▶ Язык / Language",
    slot: "слот",
    price: "цена",
    noItems: "§c✖ В инвентаре нет предметов для ставки.",
    changed: "§c✖ Ставка изменилась в инвентаре. Откройте апгрейдер заново.",
    back: "§8← Назад",
    search: "§b§l🔍 Поиск по названию",
    stake: "Ставка",
    value: "Ценность",
    total: "Всего наград",
    pickTier: "Выберите категорию:",
    items: "предм.",
    chanceFor1: "Шанс указан для 1 штуки награды.",
    prev: "§e◀ Предыдущая страница",
    next: "§e▶ Следующая страница",
    searchTitle: "§l§b🔍 Поиск награды",
    searchField: "Название на английском или ID (например: diamond, music)",
    searchHint: "введите текст",
    notFound: "§c✖ Ничего не найдено по запросу: ",
    preset: "§d▶ Пресет шанса",
    howMany: "§b▶ Сколько выиграть",
    perOne: "1 шт",
    max: "макс.",
    confirm: "§l§6✦ ПОДТВЕРЖДЕНИЕ ✦",
    win: "Выигрыш",
    chanceWin: "Шанс успеха",
    chanceLose: "Шанс провала",
    burn: "При неудаче ставка сгорает.",
    spin: "§a§l▶ КРУТИТЬ",
    edit: "§e✎ Изменить выигрыш",
    cancel: "§c✖ Отмена",
    chance: "шанс",
    success: "§a§l✔ УСПЕХ!",
    fail: "§c§l✖ НЕУДАЧА",
    burned: "§7Ставка сгорела",
    got: "§a✔ Успех! Получено: ",
    lost: "§c✖ Неудача. Ставка сгорела (шанс был ",
    listHeader: "§6§l✦ АПГРЕЙДЕР: что можно ставить",
    noInv: "§c В инвентаре нет предметов.",
    listHint: "Присядьте и нажмите на предмет, чтобы увидеть этот список.",
    rewards: "Награды",
    presets: ["Свой выбор (ползунок)", "Безопасный ~75%", "Средний ~50%", "Рискованный ~25%", "Крупный ~10%", "Максимум (шанс от 1%)"],
    langs: ["Русский", "English"]
  },
  en: {
    title: "§l§6✦ UPGRADER ✦",
    stakeItem: "§e▶ Stake item",
    stakeAmount: "§e▶ Stake amount",
    language: "§e▶ Язык / Language",
    slot: "slot",
    price: "price",
    noItems: "§c✖ No items to stake in your inventory.",
    changed: "§c✖ Your stake changed. Open the upgrader again.",
    back: "§8← Back",
    search: "§b§l🔍 Search by name",
    stake: "Stake",
    value: "Value",
    total: "Total rewards",
    pickTier: "Choose a category:",
    items: "items",
    chanceFor1: "Chance is shown for 1 reward item.",
    prev: "§e◀ Previous page",
    next: "§e▶ Next page",
    searchTitle: "§l§b🔍 Reward search",
    searchField: "English name or ID (for example: diamond, music)",
    searchHint: "type here",
    notFound: "§c✖ Nothing found for: ",
    preset: "§d▶ Chance preset",
    howMany: "§b▶ How many to win",
    perOne: "1 pc",
    max: "max",
    confirm: "§l§6✦ CONFIRM ✦",
    win: "Reward",
    chanceWin: "Success chance",
    chanceLose: "Fail chance",
    burn: "If you fail, the stake is lost.",
    spin: "§a§l▶ SPIN",
    edit: "§e✎ Change reward",
    cancel: "§c✖ Cancel",
    chance: "chance",
    success: "§a§l✔ SUCCESS!",
    fail: "§c§l✖ FAILED",
    burned: "§7Stake lost",
    got: "§a✔ Success! You got: ",
    lost: "§c✖ Failed. Stake lost (chance was ",
    listHeader: "§6§l✦ UPGRADER: items you can stake",
    noInv: "§c Your inventory has no items.",
    listHint: "Sneak and use the item to see this list.",
    rewards: "Rewards",
    presets: ["Custom (slider)", "Safe ~75%", "Medium ~50%", "Risky ~25%", "Big ~10%", "Maximum (from 1%)"],
    langs: ["Русский", "English"]
  }
};
const PRESET_CHANCES = [0, 75, 50, 25, 10, -1];

function getLang(p) {
  const v = p.getDynamicProperty(LANG_KEY);
  return v === "en" ? "en" : "ru";
}
function setLang(p, v) {
  p.setDynamicProperty(LANG_KEY, v);
}
function tr(p) {
  return S[getLang(p)];
}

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

const LOC = {};
function locKey(id) {
  if (LOC[id] !== undefined) return LOC[id];
  let k = null;
  try {
    k = new ItemStack(id, 1).localizationKey;
    if (k && !k.endsWith(".name")) k += ".name";
  } catch (e) {}
  LOC[id] = k;
  return k;
}
function enName(id) {
  return id
    .replace("minecraft:", "")
    .split("_")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}
function nameStr(p, id) {
  if (getLang(p) === "en") return enName(id);
  const n = NAMES[id];
  return n && /[А-Яа-яЁё]/.test(n) ? n : enName(id);
}
function nm(p, id) {
  if (getLang(p) === "ru") {
    const k = locKey(id);
    if (k) return { translate: k };
  }
  return { text: enName(id) };
}
function T(...parts) {
  return { rawtext: parts.map((x) => (typeof x === "string" ? { text: x } : x)) };
}
function iconOf(it) {
  if (it[3]) return it[3];
  return "textures/items/" + it[0].replace("minecraft:", "");
}

function valueOf(id) {
  return VALUES[id] ?? DEFAULT_VALUE;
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
  const L = tr(player);
  const slots = stakeSlots(player);
  player.sendMessage("§8━━━━━━━━━━━━━━━━━━");
  player.sendMessage(L.listHeader);
  if (slots.length === 0) player.sendMessage(L.noInv);
  for (const s of slots) {
    player.sendMessage(T("§7• §f", nm(player, s.id), ` x${s.amount} §8(${L.price}: ${valueOf(s.id)})`));
  }
  player.sendMessage(`§7 ${L.rewards}: ${getRewards().length}`);
  player.sendMessage(`§7 ${L.listHint}`);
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
  const L = tr(player);
  const slots = stakeSlots(player);
  if (slots.length === 0) {
    player.sendMessage(L.noItems);
    return;
  }
  const maxStake = Math.max(...slots.map((s) => s.amount));
  new ModalFormData()
    .title(L.title)
    .dropdown(
      L.stakeItem,
      slots.map((s) => `${nameStr(player, s.id)} x${s.amount} §8(${L.slot} ${s.slot + 1}, ${L.price} ${valueOf(s.id)})`),
      0
    )
    .slider(L.stakeAmount, 1, Math.max(2, maxStake), 1, 1)
    .dropdown(L.language, L.langs, getLang(player) === "en" ? 1 : 0)
    .show(player)
    .then((res) => {
      if (res.canceled || !res.formValues) return;
      setLang(player, res.formValues[2] === 1 ? "en" : "ru");
      const s = slots[res.formValues[0]];
      const amt = Math.max(1, Math.min(s.amount, res.formValues[1]));
      openTier(player, s, amt);
    });
}

function openTier(player, s, amt) {
  const L = tr(player);
  const lang = getLang(player);
  const stakeValue = valueOf(s.id) * amt;
  const all = getRewards();
  const form = new ActionFormData()
    .title(L.title)
    .body(
      T(
        `§8━━━━━━━━━━━━━━━━━━\n§e ${L.stake}: §f`,
        nm(player, s.id),
        ` x${amt}\n§e ${L.value}: §f${stakeValue}\n§8━━━━━━━━━━━━━━━━━━\n§7 ${L.total}: §f${all.length}\n§7 ${L.pickTier}`
      )
    )
    .button(L.back)
    .button(L.search);
  TIERS.forEach((t, ti) => {
    const list = all.filter((it) => tierOf(it[2]) === ti);
    form.button(`${t.color}§l${t.icon} ${t[lang]}\n§r§7${list.length} ${L.items}`);
  });
  form.show(player).then((res) => {
    if (res.canceled) return;
    if (res.selection === 0) return openStake(player);
    if (res.selection === 1) return openSearch(player, s, amt);
    const ti = res.selection - 2;
    const list = all.filter((it) => tierOf(it[2]) === ti);
    const t = TIERS[ti];
    showList(player, s, amt, list, `${t.color}§l${t.icon} ${t[lang]}`, 0, () => openTier(player, s, amt));
  });
}

function openSearch(player, s, amt) {
  const L = tr(player);
  new ModalFormData()
    .title(L.searchTitle)
    .textField(L.searchField, L.searchHint, "")
    .show(player)
    .then((res) => {
      if (res.canceled || !res.formValues) return;
      const q = String(res.formValues[0] ?? "").trim().toLowerCase();
      if (!q) return openTier(player, s, amt);
      const list = getRewards().filter(
        (it) => it[0].includes(q) || it[1].toLowerCase().includes(q) || enName(it[0]).toLowerCase().includes(q)
      );
      if (list.length === 0) {
        player.sendMessage(`${L.notFound}${q}`);
        return openTier(player, s, amt);
      }
      showList(player, s, amt, list, `§b§l🔍 ${q}`, 0, () => openTier(player, s, amt));
    });
}

function showList(player, s, amt, list, title, page, back) {
  const L = tr(player);
  const stakeValue = valueOf(s.id) * amt;
  const pages = Math.max(1, Math.ceil(list.length / PAGE));
  page = Math.max(0, Math.min(pages - 1, page));
  const slice = list.slice(page * PAGE, page * PAGE + PAGE);
  const form = new ActionFormData()
    .title(`${title} §r§8${page + 1}/${pages}`)
    .body(T(`§e ${L.stake}: §f`, nm(player, s.id), ` x${amt} §7(${L.price} ${stakeValue})\n§7 ${L.chanceFor1}`));
  const actions = [];
  form.button(L.back);
  actions.push(back);
  for (const it of slice) {
    const id = it[0];
    const value = it[2];
    const c = calcChance(stakeValue, id, 1);
    const color = TIERS[tierOf(value)].color;
    const text = T(`${color}§l`, nm(player, id), `\n§r${chanceBar(c)} §f${c}% §8(${L.price} ${value})`);
    form.button(text, iconOf(it));
    actions.push(() => openQty(player, s, amt, id, () => showList(player, s, amt, list, title, page, back)));
  }
  if (page > 0) {
    form.button(L.prev);
    actions.push(() => showList(player, s, amt, list, title, page - 1, back));
  }
  if (page < pages - 1) {
    form.button(L.next);
    actions.push(() => showList(player, s, amt, list, title, page + 1, back));
  }
  form.show(player).then((res) => {
    if (res.canceled) return;
    const fn = actions[res.selection];
    if (fn) fn();
  });
}

function openQty(player, s, amt, rewardId, back) {
  const L = tr(player);
  const stakeValue = valueOf(s.id) * amt;
  const c1 = calcChance(stakeValue, rewardId, 1);
  const mq = maxQtyFor(stakeValue, rewardId);
  new ModalFormData()
    .title(`§l§6✦ ${nameStr(player, rewardId)}`)
    .dropdown(L.preset, L.presets, 0)
    .slider(`${L.howMany} §7(${L.perOne}: ${c1}%, ${L.max} ${mq})`, 1, 64, 1, 1)
    .show(player)
    .then((res) => {
      if (res.canceled || !res.formValues) return;
      const pc = PRESET_CHANCES[res.formValues[0]];
      let qty;
      if (pc === 0) qty = res.formValues[1];
      else if (pc === -1) qty = mq;
      else qty = qtyForChance(stakeValue, rewardId, pc);
      qty = Math.max(1, Math.min(mq, qty));
      openConfirm(player, s, amt, rewardId, qty, calcChance(stakeValue, rewardId, qty), back);
    });
}

function openConfirm(player, s, amt, rewardId, qty, chance, back) {
  const L = tr(player);
  new ActionFormData()
    .title(L.confirm)
    .body(
      T(
        "§8━━━━━━━━━━━━━━━━━━\n",
        `§c ${L.stake}: §f`,
        nm(player, s.id),
        ` x${amt}\n`,
        `§a ${L.win}: §f`,
        nm(player, rewardId),
        ` x${qty}\n`,
        "§8━━━━━━━━━━━━━━━━━━\n",
        ` ${chanceBar(chance)}\n`,
        `§a ${L.chanceWin}: §f${chance}%\n`,
        `§c ${L.chanceLose}: §f${100 - chance}%\n`,
        "§8━━━━━━━━━━━━━━━━━━\n",
        `§7 ${L.burn}`
      )
    )
    .button(L.spin)
    .button(L.edit)
    .button(L.cancel)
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
  const L = tr(player);
  const inv = player.getComponent("inventory").container;
  const cur = inv.getItem(s.slot);
  if (!cur || cur.typeId !== s.id || cur.amount < amt) {
    player.sendMessage(L.changed);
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
    player.onScreenDisplay.setActionBar(`${L.title} §r§7| ${L.chance} §a${chance}%\n${buildBar(zoneLen, pos)}`);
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
  const L = tr(player);
  player.onScreenDisplay.setActionBar(buildBar(zoneLen, finalPos));
  if (win) {
    giveItems(player, rewardId, qty);
    player.onScreenDisplay.setTitle(L.success, {
      subtitle: T("§f", nm(player, rewardId), ` x${qty}`),
      fadeInDuration: 5,
      stayDuration: 50,
      fadeOutDuration: 10
    });
    player.sendMessage(T(L.got, nm(player, rewardId), ` x${qty} (${L.chance} ${chance}%)`));
    player.playSound("random.levelup");
  } else {
    player.onScreenDisplay.setTitle(L.fail, {
      subtitle: L.burned,
      fadeInDuration: 5,
      stayDuration: 40,
      fadeOutDuration: 10
    });
    player.sendMessage(`${L.lost}${chance}%)`);
    player.playSound("random.break");
  }
}
