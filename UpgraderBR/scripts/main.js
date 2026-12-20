import { world, system, ItemStack } from "@minecraft/server";
import { ActionFormData, ModalFormData } from "@minecraft/server-ui";

const ITEMS = [
  ["minecraft:coal", "Уголь", 2, "textures/items/coal"],
  ["minecraft:copper_ingot", "Медный слиток", 3, "textures/items/copper_ingot"],
  ["minecraft:iron_ingot", "Железный слиток", 5, "textures/items/iron_ingot"],
  ["minecraft:redstone", "Редстоун", 3, "textures/items/redstone_dust"],
  ["minecraft:lapis_lazuli", "Лазурит", 4, "textures/items/dye_powder_blue"],
  ["minecraft:quartz", "Кварц", 6, "textures/items/quartz"],
  ["minecraft:amethyst_shard", "Осколок аметиста", 6, "textures/items/amethyst_shard"],
  ["minecraft:gold_ingot", "Золотой слиток", 10, "textures/items/gold_ingot"],
  ["minecraft:emerald", "Изумруд", 20, "textures/items/emerald"],
  ["minecraft:diamond", "Алмаз", 40, "textures/items/diamond"],
  ["minecraft:netherite_scrap", "Незеритовый лом", 40, "textures/items/netherite_scrap"],
  ["minecraft:netherite_ingot", "Незеритовый слиток", 150, "textures/items/netherite_ingot"],
  ["minecraft:glowstone_dust", "Светокаменная пыль", 3, "textures/items/glowstone_dust"],
  ["minecraft:blaze_rod", "Огненный стержень", 8, "textures/items/blaze_rod"],
  ["minecraft:ender_pearl", "Жемчужина Предела", 12, "textures/items/ender_pearl"],
  ["minecraft:slime_ball", "Слизь", 4, "textures/items/slimeball"],
  ["minecraft:gunpowder", "Порох", 4, "textures/items/gunpowder"],
  ["minecraft:ghast_tear", "Слеза гаста", 25, "textures/items/ghast_tear"],
  ["minecraft:nether_star", "Звезда Нижнего мира", 300, "textures/items/nether_star"],
  ["minecraft:totem_of_undying", "Тотем бессмертия", 120, "textures/items/totem"],
  ["minecraft:golden_apple", "Золотое яблоко", 60, "textures/items/apple_golden"],
  ["minecraft:enchanted_golden_apple", "Зачар. золотое яблоко", 400, "textures/items/apple_golden"],
  ["minecraft:elytra", "Элитры", 500, "textures/items/elytra"],
  ["minecraft:trident", "Трезубец", 200, "textures/items/trident"],
  ["minecraft:diamond_sword", "Алмазный меч", 90, "textures/items/diamond_sword"],
  ["minecraft:diamond_pickaxe", "Алмазная кирка", 120, "textures/items/diamond_pickaxe"],
  ["minecraft:diamond_axe", "Алмазный топор", 120, "textures/items/diamond_axe"],
  ["minecraft:diamond_shovel", "Алмазная лопата", 50, "textures/items/diamond_shovel"],
  ["minecraft:diamond_helmet", "Алмазный шлем", 200, "textures/items/diamond_helmet"],
  ["minecraft:diamond_chestplate", "Алмазный нагрудник", 320, "textures/items/diamond_chestplate"],
  ["minecraft:diamond_leggings", "Алмазные поножи", 280, "textures/items/diamond_leggings"],
  ["minecraft:diamond_boots", "Алмазные ботинки", 160, "textures/items/diamond_boots"],
  ["minecraft:iron_sword", "Железный меч", 12, "textures/items/iron_sword"],
  ["minecraft:iron_pickaxe", "Железная кирка", 18, "textures/items/iron_pickaxe"],
  ["minecraft:shulker_shell", "Панцирь шалкера", 60, "textures/items/shulker_shell"],
  ["minecraft:heart_of_the_sea", "Сердце моря", 150, "textures/items/heartofthesea_closed"],
  ["minecraft:experience_bottle", "Пузырёк опыта", 15, "textures/items/experience_bottle"],
  ["minecraft:obsidian", "Обсидиан", 10, "textures/blocks/obsidian"],
  ["minecraft:ancient_debris", "Древние обломки", 90, "textures/blocks/ancient_debris_side"],
  ["minecraft:beacon", "Маяк", 500, "textures/blocks/beacon"]
];

const TIERS = [
  { name: "Обычные", color: "§7", icon: "▪", max: 10 },
  { name: "Редкие", color: "§9", icon: "◆", max: 60 },
  { name: "Эпические", color: "§5", icon: "★", max: 200 },
  { name: "Легендарные", color: "§6", icon: "✦", max: Infinity }
];

const VALUES = {};
const NAMES = {};
for (const [id, name, value] of ITEMS) {
  VALUES[id] = value;
  NAMES[id] = name;
}

function tierOf(value) {
  return TIERS.findIndex((t) => value <= t.max);
}

function itemsOfTier(ti) {
  return ITEMS.filter((it) => tierOf(it[2]) === ti).sort((a, b) => a[2] - b[2]);
}

const PRESETS = [
  { name: "Свой выбор (ползунок)", chance: 0 },
  { name: "Безопасный ~75%", chance: 75 },
  { name: "Средний ~50%", chance: 50 },
  { name: "Рискованный ~25%", chance: 25 },
  { name: "Крупный ~10%", chance: 10 },
  { name: "Максимум (шанс от 1%)", chance: -1 }
];

const MAX_CHANCE = 90;
const MIN_CHANCE = 1;
const BAR_LEN = 24;
const busy = new Set();

function nameOf(id) {
  return NAMES[id] ?? id.replace("minecraft:", "");
}

function calcChance(stakeValue, rewardId, qty) {
  const c = Math.round((stakeValue / (VALUES[rewardId] * qty)) * 100);
  return Math.max(MIN_CHANCE, Math.min(MAX_CHANCE, c));
}

function maxQtyFor(stakeValue, rewardId) {
  const q = Math.floor((stakeValue * 100) / (VALUES[rewardId] * MIN_CHANCE));
  return Math.max(1, Math.min(64, q));
}

function qtyForChance(stakeValue, rewardId, target) {
  const q = Math.floor((stakeValue * 100) / (VALUES[rewardId] * target));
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

world.afterEvents.itemUse.subscribe((ev) => {
  if (ev.itemStack.typeId !== "upgrader:upgrader") return;
  const player = ev.source;
  if (busy.has(player.id)) return;
  system.run(() => openStake(player));
});

function openStake(player) {
  const inv = player.getComponent("inventory").container;
  const slots = [];
  for (let i = 0; i < inv.size; i++) {
    const it = inv.getItem(i);
    if (it && VALUES[it.typeId] !== undefined && it.maxAmount > 1) {
      slots.push({ slot: i, id: it.typeId, amount: it.amount });
    }
  }
  if (slots.length === 0) {
    player.sendMessage("§c✖ В инвентаре нет подходящих предметов для ставки.");
    return;
  }
  const maxStake = Math.max(...slots.map((s) => s.amount));
  new ModalFormData()
    .title("§l§6✦ АПГРЕЙДЕР ✦")
    .dropdown(
      "§e▶ Предмет для ставки",
      slots.map((s) => `${nameOf(s.id)} x${s.amount} §8(слот ${s.slot + 1}, цена ${VALUES[s.id]})`),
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
  const stakeValue = VALUES[s.id] * amt;
  const form = new ActionFormData()
    .title("§l§6✦ АПГРЕЙДЕР ✦")
    .body(
      `§8━━━━━━━━━━━━━━━━━━\n` +
      `§e Ставка: §f${nameOf(s.id)} x${amt}\n` +
      `§e Ценность: §f${stakeValue}\n` +
      `§8━━━━━━━━━━━━━━━━━━\n` +
      `§7 Выберите категорию награды:`
    )
    .button("§8← Назад");
  TIERS.forEach((t, ti) => {
    const list = itemsOfTier(ti);
    const chances = list.map((it) => calcChance(stakeValue, it[0], 1));
    const hi = Math.max(...chances);
    const lo = Math.min(...chances);
    form.button(`${t.color}§l${t.icon} ${t.name}\n§r§7${list.length} предм. • шанс ${lo}–${hi}%`);
  });
  form.show(player).then((res) => {
    if (res.canceled) return;
    if (res.selection === 0) return openStake(player);
    openRewardList(player, s, amt, res.selection - 1);
  });
}

function openRewardList(player, s, amt, ti) {
  const stakeValue = VALUES[s.id] * amt;
  const t = TIERS[ti];
  const list = itemsOfTier(ti);
  const form = new ActionFormData()
    .title(`${t.color}§l${t.icon} ${t.name}`)
    .body(`§e Ставка: §f${nameOf(s.id)} x${amt} §7(цена ${stakeValue})\n§7 Шанс указан для 1 штуки награды.`)
    .button("§8← К категориям");
  for (const [id, name, , icon] of list) {
    const c = calcChance(stakeValue, id, 1);
    form.button(`${t.color}§l${name}\n§r${chanceBar(c)} §f${c}%`, icon);
  }
  form.show(player).then((res) => {
    if (res.canceled) return;
    if (res.selection === 0) return openTier(player, s, amt);
    openQty(player, s, amt, list[res.selection - 1][0]);
  });
}

function openQty(player, s, amt, rewardId) {
  const stakeValue = VALUES[s.id] * amt;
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
      openConfirm(player, s, amt, rewardId, qty, calcChance(stakeValue, rewardId, qty));
    });
}

function openConfirm(player, s, amt, rewardId, qty, chance) {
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
      if (res.selection === 1) return openQty(player, s, amt, rewardId);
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
    try {
      player.dimension.spawnParticle("minecraft:totem_particle", player.location);
    } catch (e) {}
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
