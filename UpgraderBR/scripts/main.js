import { world, system, ItemStack } from "@minecraft/server";
import { ActionFormData } from "@minecraft/server-ui";

const VALUES = {
  "minecraft:coal": 2,
  "minecraft:iron_ingot": 5,
  "minecraft:gold_ingot": 10,
  "minecraft:emerald": 20,
  "minecraft:diamond": 40,
  "minecraft:netherite_ingot": 150
};

const REWARDS = [
  { id: "minecraft:iron_ingot", name: "Железный слиток" },
  { id: "minecraft:gold_ingot", name: "Золотой слиток" },
  { id: "minecraft:emerald", name: "Изумруд" },
  { id: "minecraft:diamond", name: "Алмаз" },
  { id: "minecraft:netherite_ingot", name: "Незеритовый слиток" }
];

const MAX_CHANCE = 90;
const MIN_CHANCE = 1;

world.afterEvents.itemUse.subscribe((ev) => {
  if (ev.itemStack.typeId !== "upgrader:upgrader") return;
  const player = ev.source;
  system.run(() => openStakeMenu(player));
});

function openStakeMenu(player) {
  const inv = player.getComponent("inventory").container;
  const slots = [];
  for (let i = 0; i < inv.size; i++) {
    const it = inv.getItem(i);
    if (it && VALUES[it.typeId] !== undefined) slots.push({ slot: i, item: it });
  }
  if (slots.length === 0) {
    player.sendMessage("§cНет подходящих предметов для ставки.");
    return;
  }
  const form = new ActionFormData().title("Апгрейдер: выберите ставку");
  for (const s of slots) {
    form.button(`${s.item.typeId.replace("minecraft:", "")} x${s.item.amount}`);
  }
  form.show(player).then((res) => {
    if (res.canceled) return;
    openRewardMenu(player, slots[res.selection].slot);
  });
}

function calcChance(stakeItem, reward) {
  const stakeValue = VALUES[stakeItem.typeId] * stakeItem.amount;
  const rewardValue = VALUES[reward.id];
  const chance = (stakeValue / rewardValue) * 100;
  return Math.max(MIN_CHANCE, Math.min(MAX_CHANCE, Math.round(chance)));
}

function openRewardMenu(player, slot) {
  const inv = player.getComponent("inventory").container;
  const stake = inv.getItem(slot);
  if (!stake) return;
  const form = new ActionFormData().title("Выберите награду");
  for (const r of REWARDS) {
    form.button(`${r.name} — шанс ${calcChance(stake, r)}%`);
  }
  form.show(player).then((res) => {
    if (res.canceled) return;
    spin(player, slot, REWARDS[res.selection]);
  });
}

function spin(player, slot, reward) {
  const inv = player.getComponent("inventory").container;
  const stake = inv.getItem(slot);
  if (!stake) {
    player.sendMessage("§cСтавка пропала из слота.");
    return;
  }
  const chance = calcChance(stake, reward);
  inv.setItem(slot, undefined);
  player.onScreenDisplay.setActionBar("§eКрутим колесо...");
  player.playSound("random.click");

  system.runTimeout(() => {
    const roll = Math.random() * 100;
    if (roll < chance) {
      const leftover = inv.addItem(new ItemStack(reward.id, 1));
      if (leftover) player.dimension.spawnItem(leftover, player.location);
      player.sendMessage(`§aУспех! Выпало: ${reward.name} (шанс ${chance}%)`);
      player.playSound("random.levelup");
    } else {
      player.sendMessage(`§cНеудача. Ставка сгорела (шанс был ${chance}%)`);
      player.playSound("random.break");
    }
  }, 40);
}
