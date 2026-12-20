import { world, system, ItemStack } from "@minecraft/server";
import { ActionFormData, ModalFormData } from "@minecraft/server-ui";

const VALUES = {
  "minecraft:coal": 2,
  "minecraft:iron_ingot": 5,
  "minecraft:gold_ingot": 10,
  "minecraft:emerald": 20,
  "minecraft:diamond": 40,
  "minecraft:netherite_ingot": 150
};

const REWARDS = [
  { id: "minecraft:coal", name: "Уголь" },
  { id: "minecraft:iron_ingot", name: "Железный слиток" },
  { id: "minecraft:gold_ingot", name: "Золотой слиток" },
  { id: "minecraft:emerald", name: "Изумруд" },
  { id: "minecraft:diamond", name: "Алмаз" },
  { id: "minecraft:netherite_ingot", name: "Незеритовый слиток" }
];

const PRESETS = [
  { name: "Ручной (кол-во вручную)", chance: 0 },
  { name: "Пресет ~10%", chance: 10 },
  { name: "Пресет ~25%", chance: 25 },
  { name: "Пресет ~50%", chance: 50 },
  { name: "Пресет ~75%", chance: 75 }
];

const MAX_CHANCE = 90;
const MIN_CHANCE = 1;
const BAR_LEN = 20;

const busy = new Set();

function niceName(id) {
  return id.replace("minecraft:", "").replace(/_/g, " ");
}

function calcChance(stakeValue, rewardId, qty) {
  const c = (stakeValue / (VALUES[rewardId] * qty)) * 100;
  return Math.max(MIN_CHANCE, Math.min(MAX_CHANCE, Math.round(c)));
}

function presetQty(stakeValue, rewardId, targetChance) {
  const q = Math.floor((stakeValue * 100) / (VALUES[rewardId] * targetChance));
  return Math.max(1, Math.min(64, q));
}

world.afterEvents.itemUse.subscribe((ev) => {
  if (ev.itemStack.typeId !== "upgrader:upgrader") return;
  const player = ev.source;
  if (busy.has(player.id)) return;
  system.run(() => openMain(player));
});

function openMain(player) {
  const inv = player.getComponent("inventory").container;
  const slots = [];
  for (let i = 0; i < inv.size; i++) {
    const it = inv.getItem(i);
    if (it && VALUES[it.typeId] !== undefined) slots.push({ slot: i, id: it.typeId, amount: it.amount });
  }
  if (slots.length === 0) {
    player.sendMessage("§cВ инвентаре нет предметов для ставки (уголь, железо, золото, изумруд, алмаз, незерит).");
    return;
  }

  const maxStake = Math.max(...slots.map((s) => s.amount));
  const form = new ModalFormData()
    .title("§l§6АПГРЕЙДЕР")
    .dropdown(
      "§eПредмет для ставки",
      slots.map((s) => `${niceName(s.id)} x${s.amount} (слот ${s.slot + 1})`),
      0
    )
    .slider("Сколько ставить", 1, Math.max(2, maxStake), 1, 1)
    .dropdown("§bЖелаемая награда", REWARDS.map((r) => r.name), 3)
    .dropdown("§dПресет шанса", PRESETS.map((p) => p.name), 0)
    .slider("Кол-во награды (для ручного режима)", 1, 64, 1, 1);

  form.show(player).then((res) => {
    if (res.canceled || !res.formValues) return;
    const [slotIdx, stakeAmtRaw, rewardIdx, presetIdx, manualQty] = res.formValues;
    const s = slots[slotIdx];
    const stakeAmt = Math.max(1, Math.min(s.amount, stakeAmtRaw));
    const reward = REWARDS[rewardIdx];
    const stakeValue = VALUES[s.id] * stakeAmt;
    const preset = PRESETS[presetIdx];
    const qty = preset.chance > 0 ? presetQty(stakeValue, reward.id, preset.chance) : manualQty;
    const chance = calcChance(stakeValue, reward.id, qty);
    openConfirm(player, s, stakeAmt, reward, qty, chance);
  });
}

function openConfirm(player, s, stakeAmt, reward, qty, chance) {
  const form = new ActionFormData()
    .title("§l§6Подтверждение")
    .body(
      `§eСтавка: §f${niceName(s.id)} x${stakeAmt}\n` +
      `§bНаграда: §f${reward.name} x${qty}\n` +
      `§aШанс успеха: §f${chance}%\n\n` +
      `§cПри неудаче ставка сгорает.`
    )
    .button("§a▶ Крутить")
    .button("§7Назад к настройкам")
    .button("§cОтмена");
  form.show(player).then((res) => {
    if (res.canceled || res.selection === 2) return;
    if (res.selection === 1) return openMain(player);
    startSpin(player, s, stakeAmt, reward, qty, chance);
  });
}

function buildBar(zoneLen, pos) {
  let out = "";
  for (let i = 0; i < BAR_LEN; i++) {
    if (i === pos) out += "§f█";
    else out += i < zoneLen ? "§a▌" : "§c▌";
  }
  return out;
}

function startSpin(player, s, stakeAmt, reward, qty, chance) {
  const inv = player.getComponent("inventory").container;
  const cur = inv.getItem(s.slot);
  if (!cur || cur.typeId !== s.id || cur.amount < stakeAmt) {
    player.sendMessage("§cСтавка изменилась в инвентаре. Откройте апгрейдер заново.");
    return;
  }
  if (cur.amount === stakeAmt) inv.setItem(s.slot, undefined);
  else {
    cur.amount -= stakeAmt;
    inv.setItem(s.slot, cur);
  }

  busy.add(player.id);
  const zoneLen = Math.max(1, Math.round((BAR_LEN * chance) / 100));
  const win = Math.random() * 100 < chance;
  const finalPos = win
    ? Math.floor(Math.random() * zoneLen)
    : zoneLen + Math.floor(Math.random() * Math.max(1, BAR_LEN - zoneLen));

  const totalSteps = 30 + finalPos;
  let step = 0;
  const id = system.runInterval(() => {
    const pos = step < totalSteps ? step % BAR_LEN : finalPos;
    player.onScreenDisplay.setActionBar(`§6Шанс ${chance}%\n${buildBar(zoneLen, pos)}`);
    player.playSound("random.click", { volume: 0.5 });
    step++;
    if (step > totalSteps) {
      system.clearRun(id);
      finish(player, win, reward, qty, chance, zoneLen, finalPos);
    }
  }, 2);
}

function finish(player, win, reward, qty, chance, zoneLen, finalPos) {
  busy.delete(player.id);
  player.onScreenDisplay.setActionBar(`${win ? "§a§lУСПЕХ!" : "§c§lНЕУДАЧА"}\n${buildBar(zoneLen, finalPos)}`);
  if (win) {
    const inv = player.getComponent("inventory").container;
    const leftover = inv.addItem(new ItemStack(reward.id, qty));
    if (leftover) player.dimension.spawnItem(leftover, player.location);
    player.sendMessage(`§aУспех! Получено: ${reward.name} x${qty} (шанс ${chance}%)`);
    player.playSound("random.levelup");
  } else {
    player.sendMessage(`§cНеудача. Ставка сгорела (шанс был ${chance}%)`);
    player.playSound("random.break");
  }
}
