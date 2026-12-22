import { world, system, ItemStack, ItemTypes, BlockTypes } from "@minecraft/server";
import { ActionFormData, ModalFormData } from "@minecraft/server-ui";
import * as UIALL from "@minecraft/server-ui";
import { ITEM_AUX } from "./item-aux.js";
import { ICONS } from "./icons.js";
import { ITEMS } from "./items.js";

const TIERS = [
  { ru: "Обычные", en: "Common", color: "§8", icon: "▪", max: 25 },
  { ru: "Редкие", en: "Rare", color: "§1", icon: "◆", max: 300 },
  { ru: "Эпические", en: "Epic", color: "§5", icon: "★", max: 2000 },
  { ru: "Легендарные", en: "Legendary", color: "§6", icon: "✦", max: Infinity }
];
const CATS = [
  { key: "food", ru: "Еда", en: "Food", color: "§4" },
  { key: "armor", ru: "Броня", en: "Armor", color: "§3" },
  { key: "weapons", ru: "Оружие", en: "Weapons", color: "§4" },
  { key: "tools", ru: "Инструменты", en: "Tools", color: "§6" },
  { key: "potions", ru: "Зелья", en: "Potions", color: "§5" },
  { key: "materials", ru: "Материалы и руды", en: "Materials & ores", color: "§2" },
  { key: "redstone", ru: "Механизмы", en: "Redstone", color: "§4" },
  { key: "transport", ru: "Транспорт", en: "Transport", color: "§1" },
  { key: "decor", ru: "Декор и растения", en: "Decor & plants", color: "§2" },
  { key: "blocks", ru: "Блоки", en: "Blocks", color: "§0" },
  { key: "eggs", ru: "Яйца призыва", en: "Spawn eggs", color: "§9" },
  { key: "misc", ru: "Прочее", en: "Misc", color: "§8" }
];
const PAGE = 20;
const MAX_CHANCE = 90;
const HOUSE = 0.9;
const MIN_CHANCE = 1;
const BAR_LEN = 24;
const DEFAULT_VALUE = 3;
const LANG_KEY = "upg_lang";
const busy = new Set();

const RU_WORDS = {"ore":"руда","terracotta":"терракота","tiles":"плитки","tile":"плитка","pillar":"колонна","smooth":"гладкий","waxed":"вощёный","exposed":"потемневший","weathered":"выветренный","oxidized":"окисленный","lit":"горящий","rough":"грубый","bars":"решётка","roots":"корни","sprouts":"побеги","nylium":"нилий","hyphae":"гифы","lightning":"молниеотвод","sea":"морской","lamp":"лампа","cobweb":"паутина","chiseled":"резной","bricks":"кирпичи","ground":"земля","button":"кнопка","pressure":"нажимная","plate":"плита","stairs":"ступени","double":"двойная","wet":"мокрая","big":"большой","small":"малый","bud":"бутон","cluster":"кластер","large":"большой","medium":"средний","tall":"высокий","short":"низкий","raw":"сырой","cracked":"потрескавшийся","infested":"заражённый","budding":"растущий","block_of":"блок","acacia": "акациевый", "amethyst": "аметист", "anchor": "якорь", "ancient": "древний", "anvil": "наковальня", "apple": "яблоко", "armor": "броня", "arrow": "стрела", "axe": "топор", "baked": "запечённый", "ball": "шар", "bamboo": "бамбук", "banner": "флаг знамя", "barrel": "бочка", "beacon": "маяк", "bed": "кровать", "beef": "говядина", "beetroot": "свёкла", "bell": "колокол", "berries": "ягоды", "berry": "ягода", "birch": "берёзовый", "black": "чёрный", "blast": "плавильная доменная", "blaze": "ифрит", "block": "блок", "blocks": "блоки", "blue": "синий", "boat": "лодка", "bolt": "болт", "bone": "кость", "book": "книга", "bookshelf": "книжный шкаф", "boots": "ботинки", "bottle": "бутылка", "bow": "лук", "bowl": "миска", "bread": "хлеб", "breath": "дыхание", "breeze": "вихрь", "brewing": "зельеварка", "brick": "кирпич", "bricks": "кирпичи", "brown": "коричневый", "brush": "кисть", "bucket": "ведро", "bulb": "лампа", "bundle": "узел", "button": "кнопка", "cactus": "кактус", "cake": "торт", "calcite": "кальцит", "campfire": "костёр", "candle": "свеча", "carpet": "ковёр", "carrot": "морковь", "cartography": "картографический", "cat": "кошка", "cauldron": "котёл", "chain": "цепь", "chainmail": "кольчужный", "charcoal": "древесный уголь", "charge": "заряд", "cherry": "вишнёвый", "chest": "сундук", "chestplate": "нагрудник", "chicken": "курица", "chirp": "chirp", "chiseled": "резной", "chorus": "хорус", "clay": "глина", "clock": "часы", "coal": "уголь", "coast": "побережье", "cobbled": "булыжный", "cobblestone": "булыжник", "cocoa": "какао", "cod": "треска", "comparator": "компаратор", "compass": "компас", "composter": "компостер", "concrete": "бетон", "conduit": "морской проводник", "cooked": "жареный", "cookie": "печенье", "copper": "медь медный", "coral": "коралл", "core": "ядро", "cow": "корова", "crafter": "крафтер", "crafting": "верстак", "cream": "крем", "creeper": "крипер", "crimson": "багровый", "crossbow": "арбалет", "crying": "плачущий", "crystal": "кристалл", "crystals": "кристаллы", "cut": "резной", "cyan": "бирюзовый", "dark": "тёмный", "daylight": "дневной", "dead": "мёртвый", "debris": "обломки", "decorated": "украшенный", "deepslate": "глубинный сланец", "detector": "датчик", "diamond": "алмаз алмазный", "diorite": "диорит", "dirt": "земля", "disc": "пластинка", "dispenser": "раздатчик", "dolphin": "дельфин", "door": "дверь", "dragon": "дракон", "dried": "сушёный", "dripstone": "капельник", "dropper": "выбрасыватель", "drowned": "утопленник", "dune": "дюна", "dust": "пыль", "dye": "краситель", "echo": "эхо", "egg": "яйцо", "elytra": "элитры", "emerald": "изумруд", "empty": "пустой", "enchanted": "зачарованный", "enchanting": "зачарования", "end": "энда край", "ender": "эндер", "experience": "опыта", "eye": "глаз", "fence": "забор", "fermented": "приготовленный", "fern": "папоротник", "feather": "перо", "fire": "огонь", "firework": "фейерверк", "fish": "рыба", "fishing": "удочка рыбацкая", "flame": "пламя", "fletching": "лучника", "flint": "кремень", "flow": "поток", "flower": "цветок", "flowering": "цветущий", "foot": "лапа", "frame": "рамка", "fruit": "плод", "frog": "лягушка", "furnace": "печь", "gate": "калитка", "ghast": "гаст", "glass": "стекло", "glazed": "глазурованная", "glow": "светящийся", "glowstone": "светокамень светокаменный", "goat": "коза", "gold": "золото золотой", "golden": "золотой", "granite": "гранит", "grass": "трава", "gravel": "гравий", "gray": "серый", "green": "зелёный", "grindstone": "точило", "gunpowder": "порох", "hanging": "подвесная", "hardened": "обожжённая", "hay": "сено", "head": "голова", "heart": "сердце", "heavy": "тяжёлый", "helmet": "шлем", "hide": "шкура", "hoe": "мотыга", "honey": "мёд", "honeycomb": "соты", "hook": "крюк", "hopper": "воронка", "horn": "рог", "horse": "лошадь", "host": "хозяин", "husk": "кадавр", "ice": "лёд", "ingot": "слиток", "ink": "чернила", "iron": "железо железный", "item": "предмет", "jack": "джек", "jukebox": "проигрыватель", "jungle": "тропический", "kelp": "ламинария", "key": "ключ", "ladder": "лестница", "lantern": "фонарь", "lapis": "лазурит", "lazuli": "лазурит", "lead": "поводок", "leather": "кожа кожаный", "leaves": "листва", "lectern": "кафедра", "leggings": "поножи штаны", "lever": "рычаг", "light": "свет", "lily": "кувшинка", "lime": "лаймовый", "lingering": "туманное", "lodestone": "магнетит", "log": "бревно", "loom": "ткацкий станок", "mace": "булава", "magenta": "пурпурный", "magma": "магма", "mall": "mall", "mangrove": "мангровый", "map": "карта", "meal": "мука", "mellohi": "mellohi", "melon": "арбуз дыня", "membrane": "мембрана", "milk": "молоко", "minecart": "вагонетка", "mob": "моб", "moss": "мох", "mossy": "мшистый", "mushroom": "гриб", "music": "музыкальная", "mutton": "баранина", "mycelium": "мицелий", "name": "именная", "nautilus": "наутилус", "nether": "незер", "netherbrick": "незер-кирпич", "netherite": "незерит незеритовый", "netherrack": "незерак", "note": "нотный", "noteblock": "нотный блок", "nugget": "самородок", "oak": "дубовый", "observer": "наблюдатель", "obsidian": "обсидиан", "ominous": "зловещий", "orange": "оранжевый", "otherside": "otherside", "packed": "плотный", "painting": "картина", "pale": "бледный", "paper": "бумага", "pearl": "жемчуг", "pickaxe": "кирка", "pickle": "пикуль", "pie": "пирог", "pig": "свинья", "pigstep": "pigstep", "pink": "розовый", "piston": "поршень", "plate": "плита пластина", "podzol": "подзол", "poisonous": "ядовитый", "polished": "полированный", "popped": "взорванный", "porkchop": "свинина", "pot": "горшок", "potato": "картофель", "potion": "зелье", "powder": "порошок", "powered": "питающий", "precipice": "precipice", "prismarine": "призмарин", "pufferfish": "иглобрюх", "pumpkin": "тыква", "purple": "фиолетовый", "purpur": "пурпур", "quartz": "кварц", "rabbit": "кролик", "rail": "рельс", "rails": "рельсы", "raiser": "подъём", "raw": "сырой", "recovery": "возвращения", "red": "красный", "redstone": "редстоун", "relic": "реликвия", "repeater": "повторитель", "respawn": "возрождения", "rib": "ребро", "rod": "стержень удочка", "rooted": "корневая", "rose": "роза", "rotten": "гнилая", "sac": "мешок", "saddle": "седло", "salmon": "лосось", "sand": "песок", "sandstone": "песчаник", "sapling": "саженец", "scaffolding": "строительные леса", "scrap": "лом", "sculk": "скалк", "scute": "щиток", "sea": "морской", "seeds": "семена", "sensor": "датчик", "sentry": "страж", "shaper": "мастер", "shard": "осколок", "shears": "ножницы", "shell": "панцирь раковина", "shield": "щит", "shovel": "лопата", "shroomlight": "гриболампа", "shulker": "шалкер", "sign": "табличка", "silence": "тишина", "silk": "шёлк", "skull": "череп", "slab": "плита", "slice": "долька", "slime": "слизь слизистый", "smithing": "кузнечный", "smoker": "коптильня", "sniffer": "нюхач", "snout": "рыло", "snow": "снег", "snowball": "снежок", "soul": "души", "soup": "суп", "spawn": "призыва", "spawner": "спавнер", "spider": "паук", "spire": "шпиль", "splash": "взрывное", "sponge": "губка", "spruce": "еловый", "spyglass": "подзорная труба", "stained": "окрашенное", "stairs": "ступени лестница", "stand": "стойка", "star": "звезда", "steel": "сталь", "stem": "стебель", "stew": "рагу тушёнка", "stick": "палка", "sticky": "липкий", "stone": "камень каменный", "stonecutter": "камнерез", "strad": "strad", "string": "нить", "striped": "полосатый", "stripped": "обтёсанный", "sugar": "сахар", "suspicious": "подозрительный", "sweet": "сладкие", "sword": "меч", "table": "стол", "tag": "бирка", "tear": "слеза", "template": "шаблон", "the": "", "tide": "прилив", "tinted": "тонированное", "tipped": "с зельем", "tnt": "динамит", "torch": "факел", "totem": "тотем", "trapdoor": "люк", "trial": "испытание", "trident": "трезубец", "trim": "отделка", "tripwire": "растяжка", "tropical": "тропическая", "tuff": "туф", "turtle": "черепаха", "undyed": "некрашеный", "undying": "бессмертия", "upgrade": "улучшение", "vault": "хранилище", "vex": "досадник", "villager": "житель", "vine": "лоза", "wait": "wait", "wall": "стена", "ward": "страж", "warped": "искажённый", "wart": "бородавка", "water": "вода", "waterlily": "кувшинка", "wayfinder": "путеводитель", "web": "паутина", "wheat": "пшеница", "white": "белый", "wild": "дикий", "wind": "ветер", "witch": "ведьма", "wither": "иссушитель", "wolf": "волк", "wood": "древесина", "wooden": "деревянный", "wool": "шерсть", "yellow": "жёлтый", "sherd": "черепок", "pottery": "гончарный", "pattern": "узор", "banner_pattern": "узор", "spectral": "спектральная", "tipped_arrow": "стрела", "fragment": "фрагмент", "firefly": "светлячок", "bush": "куст", "dandelion": "одуванчик", "poppy": "мак", "orchid": "орхидея", "allium": "лук-порей", "azure": "голубой", "bluet": "лютик", "tulip": "тюльпан", "oxeye": "ромашка", "daisy": "ромашка", "cornflower": "василёк", "lilac": "сирень", "peony": "пион", "sunflower": "подсолнух", "lily_of_the_valley": "ландыш", "torchflower": "факельный цветок", "pitcher": "кувшиновое", "spore": "спорный", "blossom": "цветение", "azalea": "азалия", "glowberries": "светящиеся ягоды", "bee": "пчела", "beehive": "улей", "nest": "гнездо", "lava": "лава", "sheep": "овца", "rabbit_foot": "заячья лапка", "foot_rabbit": "лапка", "disk": "диск", "glider": "планер", "activator": "активатор", "box": "ящик", "creator": "создатель", "fungus": "гриб", "phantom": "фантом", "pointed": "остроконечный", "planks": "доски", "zombie": "зомби", "skeleton": "скелет", "enderman": "эндермен", "piglin": "пиглин", "hoglin": "хоглин", "strider": "лавомерка", "axolotl": "аксолотль", "bat": "летучая мышь", "panda": "панда", "parrot": "попугай", "fox": "лиса", "llama": "лама", "mooshroom": "гриб-корова", "ocelot": "оцелот", "polar": "белый", "bear": "медведь", "squid": "кальмар", "guardian": "страж", "elder": "древний", "evoker": "заклинатель", "vindicator": "поборник", "pillager": "разбойник", "ravager": "разоритель", "warden": "хранитель", "allay": "тихоня", "camel": "верблюд", "armadillo": "броненосец", "bogged": "болотник", "stray": "зимогор", "zoglin": "зоглин", "silverfish": "чешуйница", "endermite": "эндермит", "tadpole": "головастик", "donkey": "осёл", "mule": "мул", "trader": "торговец", "wandering": "странствующий", "cave": "пещерный", "double": "двойной", "pane": "панель", "shelf": "полка", "lamp": "лампа"};

const SKIP = new Set([
  "minecraft:air", "minecraft:bedrock", "minecraft:barrier", "minecraft:jigsaw", "minecraft:border_block",
  "minecraft:allow", "minecraft:deny", "minecraft:debug_stick", "minecraft:unknown", "minecraft:reinforced_deepslate",
  "minecraft:spawner", "minecraft:trial_spawner", "minecraft:vault", "minecraft:end_portal_frame",
  "minecraft:infested_stone", "minecraft:knowledge_book"
]);
const SKIP_PART = ["command_block", "structure_", "light_block", "element_", "client_request", "camera"];

const MAT_VALUE = { wooden: 2, stone: 2, leather: 3, chainmail: 6, copper: 4, iron: 5, golden: 10, diamond: 40, turtle: 8 };
const ARMOR_COUNT = { helmet: 5, chestplate: 8, leggings: 7, boots: 4 };
const TOOL_COUNT = { sword: 2, pickaxe: 3, axe: 3, shovel: 1, hoe: 2 };
const SPECIAL = {
  bow: 12, crossbow: 25, shield: 15, fishing_rod: 8, shears: 10, flint_and_steel: 8, trident: 160, mace: 260,
  elytra: 260, turtle_helmet: 40, nether_star: 220, beacon: 320, dragon_egg: 600, dragon_head: 350,
  wither_skeleton_skull: 140, totem_of_undying: 130, heart_of_the_sea: 110, enchanted_golden_apple: 220,
  golden_apple: 55, golden_carrot: 22, ancient_debris: 70, shulker_shell: 60, echo_shard: 55, sponge: 20,
  conduit: 140, recovery_compass: 90, netherite_ingot: 190, netherite_scrap: 45, heavy_core: 120,
  breeze_rod: 30, wind_charge: 6, ender_pearl: 18, ender_eye: 28, blaze_rod: 16, ghast_tear: 35,
  phantom_membrane: 18, nautilus_shell: 30, experience_bottle: 25, enchanted_book: 60, name_tag: 20,
  saddle: 30, lead: 6, bundle: 12, spyglass: 14, brush: 8, compass: 12, clock: 14, tnt: 14, obsidian: 12,
  crying_obsidian: 22, sculk_catalyst: 60, sculk_shrieker: 50, shulker_box: 130, undyed_shulker_box: 130,
  bell: 25, lodestone: 80, respawn_anchor: 90, enchanting_table: 55, anvil: 40, grindstone: 8, smithing_table: 10,
  trial_key: 40, ominous_trial_key: 70, ominous_bottle: 45, music_disc_5: 60, disc_fragment_5: 12,
  creeper_head: 90, zombie_head: 70, skeleton_skull: 70, piglin_head: 90, player_head: 90
};
const VALUE_RULES = [
  [/music_disc/, 40],
  [/smithing_template/, 80],
  [/pottery_sherd|banner_pattern/, 25],
  [/spawn_egg/, 50],
  [/netherite/, 190],
  [/diamond_block|emerald_block|gold_block/, 80],
  [/iron_block|copper_block|lapis_block|redstone_block|coal_block/, 25],
  [/diamond/, 40],
  [/emerald/, 20],
  [/amethyst|quartz|lapis|glowstone|prismarine|slime|honey_block|piston|observer|hopper|dropper|dispenser|comparator|repeater/, 8],
  [/gold|golden/, 10],
  [/iron|chainmail|bucket|potion|splash|lingering|cauldron|brewing|lantern|chain$/, 6],
  [/copper|redstone|rail|arrow|candle|banner|lever|button|pressure_plate/, 4],
  [/^(cooked_|baked_)|_stew|_soup|pumpkin_pie|cake|cookie|bread|honey_bottle|dried_kelp/, 5],
  [/beef|porkchop|mutton|chicken|rabbit$|^cod$|salmon|tropical_fish|pufferfish|potato|carrot|beetroot|melon_slice|apple|berries|rotten_flesh|spider_eye/, 2],
  [/stone|dirt|sand|gravel|cobble|plank|log$|wood$|leaves|wool|glass|terracotta|concrete|brick|slab|stairs|wall|fence|door|trapdoor|sapling|seeds|flower|grass|fern|vine|coral|carpet|sign|boat|bed$|dye$|mud|clay|snow|ice|moss|bamboo|kelp|mushroom|bone|string|stick|paper|leather|feather|egg|tuff|deepslate|netherrack|blackstone|basalt|calcite|dripstone|sandstone|granite|diorite|andesite|podzol|mycelium|cactus|pumpkin|melon/, 2],
  [/raw_|ingot|nugget/, 4]
];
const ORIG = {
  stick: 0.5, dirt: 1, cobblestone: 1, coal: 15, charcoal: 15, copper_ingot: 15, iron_ingot: 40, gold_ingot: 60,
  diamond: 400, emerald: 150, redstone: 8, lapis_lazuli: 12, quartz: 25, amethyst_shard: 20, netherite_scrap: 1200,
  netherite_ingot: 5040, iron_nugget: 4.5, gold_nugget: 6.7, nether_star: 4000, dragon_egg: 20000,
  iron_block: 360, gold_block: 540, diamond_block: 3600, emerald_block: 1350, copper_block: 135,
  coal_block: 135, lapis_block: 108, redstone_block: 72, netherite_block: 45360, raw_iron: 40, raw_gold: 60, raw_copper: 15
};
const MATV = { wooden: 1, stone: 1, leather: 10, chainmail: 30, copper: 15, iron: 40, golden: 60, diamond: 400, turtle: 150 };
const STICKS = { sword: 1, pickaxe: 2, axe: 2, shovel: 2, hoe: 2 };
function rescale(id, v) {
  const n = id.replace("minecraft:", "");
  if (ORIG[n] !== undefined) return ORIG[n];
  if (/_planks$/.test(n)) return 1;
  if (/_(log|stem|wood|hyphae)$/.test(n)) return 4;
  if (/^(cooked_|baked_)|bread|cookie|cake|pumpkin_pie|_stew|_soup|honey_bottle|dried_kelp/.test(n)) return v <= 2 ? v : v * 3;
  if (v <= 2) return v;
  if (v <= 6) return v * 8;
  return v * 10;
}
function overrideValue(id) {
  const n = id.replace("minecraft:", "");
  if (ORIG[n] !== undefined) return ORIG[n];
  if (SPECIAL[n] !== undefined) return rescale(id, SPECIAL[n]);
  let m = n.match(/^(wooden|stone|leather|chainmail|copper|iron|golden|diamond|netherite)_(helmet|chestplate|leggings|boots)$/);
  if (m) {
    const c = ARMOR_COUNT[m[2]];
    return m[1] === "netherite" ? c * MATV.diamond + ORIG.netherite_ingot : c * MATV[m[1]];
  }
  m = n.match(/^(wooden|stone|copper|iron|golden|diamond|netherite)_(sword|pickaxe|axe|shovel|hoe)$/);
  if (m) {
    const c = TOOL_COUNT[m[2]];
    const base = m[1] === "netherite" ? c * MATV.diamond + ORIG.netherite_ingot : c * MATV[m[1]];
    return base + STICKS[m[2]] * ORIG.stick;
  }
  return null;
}
function guessValue(id) {
  const o = overrideValue(id);
  if (o !== null) return o;
  const n = id.replace("minecraft:", "");
  for (const [re, v] of VALUE_RULES) {
    if (re.test(n)) return rescale(id, v);
  }
  return rescale(id, DEFAULT_VALUE);
}

const S = {
  ru: {
    title: "§l§6✦ АПГРЕЙДЕР ✦",
    stakeItem: "§6▶ Предмет для ставки",
    stakeAmount: "§6▶ Сколько ставить",
    language: "§6▶ Язык / Language",
    slot: "слот",
    price: "цена",
    noItems: "§c✖ В инвентаре нет предметов для ставки.",
    changed: "§c✖ Ставка изменилась в инвентаре. Откройте апгрейдер заново.",
    back: "§8← Назад",
    search: "§3§l» Поиск по названию",
    stake: "Ставка",
    value: "Ценность",
    total: "Всего наград",
    howPick: "Как вам удобнее выбирать награду?",
    byRarity: "§6§l★ По редкости\n§r§8Обычные, редкие, эпические, легендарные",
    byCategory: "§2§l▣ По категориям\n§r§8Еда, броня, оружие, инструменты и другое",
    items: "предм.",
    chanceFor1: "Шанс указан для 1 штуки награды.",
    prev: "§6◀ Предыдущая страница",
    next: "§6▶ Следующая страница",
    searchTitle: "§l§3» Поиск награды",
    searchField: "Название на русском или английском (например: алмаз, меч, diamond)",
    searchHint: "введите текст",
    notFound: "§c✖ Ничего не найдено по запросу: ",
    preset: "§5▶ Пресет шанса",
    howMany: "§3▶ Сколько выиграть",
    perOne: "1 шт",
    max: "макс.",
    confirm: "§l§6✦ ПОДТВЕРЖДЕНИЕ ✦",
    win: "Выигрыш",
    chanceWin: "Шанс успеха",
    chanceLose: "Шанс провала",
    burn: "При неудаче ставка сгорает.",
    spin: "§2§l▶ КРУТИТЬ",
    edit: "§6✎ Изменить выигрыш",
    cancel: "§4✖ Отмена",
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
    langs: ["Русский", "English"],
    settings: "§5⚙ Анимация и звук",
    settingsTitle: "§l§5⚙ Анимация",
    animLabel: "§6▶ Вид анимации",
    animStyles: ["Классика (полоса)", "Рулетка предметов (стоп на награде = успех)", "Слот-машина (3 одинаковых = успех)", "Взлом замка (все пины = успех)", "Колесо удачи (стрелка в зелёной зоне = успех)"],
    speedLabel: "§6▶ Скорость",
    speeds: ["Быстро", "Обычно", "Медленно"],
    soundLabel: "§6▶ Звук",
    casinoBtn: "§4§l● Казино (красное/чёрное/зелёное)\n§r§8Умножьте свой предмет в несколько раз",
    casinoTitle: "§l§4● КАЗИНО ●",
    casColor: "§6▶ На какой цвет ставите",
    casColors: ["Красное", "Чёрное", "Зелёное"],
    casMult: "§6▶ Во сколько раз приумножить",
    casOn: "Ставка на цвет",
    casPays: "Выплата",
    casChance: "Шанс выигрыша",
    casNote: "Чем больше множитель, тем меньше шанс. При проигрыше ставка сгорает.",
    casNoMult: "Для такого количества предметов множители недоступны. Уменьшите ставку.",
    bigLabel: "§6▶ Где показывать анимацию",
    bigOpts: ["Над хотбаром (обычно)", "Крупно на экране"],
    blurLabel: "§6▶ Размытие экрана на время анимации",
    hubWelcome: "§6§l✦ Главное меню ✦",
    hubItems: "Предметов в инвентаре",
    hubUpgrade: "§2§l▶ Апгрейд предметов\n§r§8Меняйте предметы на награды",
    hubCasino: "§4§l● Казино\n§r§8Красное, чёрное, зелёное: умножьте предмет",
    hubSettings: "§5§l⚙ Настройки\n§r§8Анимация, колесо, звук, язык",
    hubHelp: "§3§l? Как это работает\n§r§8Короткая инструкция",
    helpTitle: "§l§3? Как это работает",
    helpBody: "§6§lАпгрейд\n§7Ставите предмет и выбираете награду. Чем дороже награда, тем ниже шанс. Шанс написан на каждой кнопке.\n\n§6§lКазино\n§7Выбираете цвет и во сколько раз умножить свой предмет. Чем больше множитель, тем меньше шанс.\n\n§6§lСписок предметов\n§7Присядьте и нажмите на апгрейдер: в чат придёт список ваших предметов и их цен.\n\n§6§lНастройки\n§7Вид анимации, скорость, звук, язык и колесо удачи.\n\n§8Если ставка проиграла, предмет сгорает.",
    previewLabel: "§3▶ Показать пример сейчас",
    wheelOpen: "§6▶ Настроить колесо удачи",
    wheelTitle: "§l§5⚙ Колесо удачи",
    wSize: "§6▶ Размер колеса",
    wSizes: ["Маленькое", "Среднее", "Большое"],
    wColor: "§6▶ Цвета",
    wColors: ["Классика (зелёный/красный)", "Океан (бирюзовый/золотой)", "Золото (золотой/серый)", "Неон (салатовый/розовый)"],
    wPtr: "§6▶ Цвет стрелки",
    wPtrs: ["Белая", "Жёлтая", "Голубая"],
    wLaps: "§6▶ Количество кругов",
    wLapsOpts: ["1 круг", "2 круга", "3 круга"],
    wNums: "§6▶ Показывать шансы в колесе",
    wFlash: "§6▶ Мигание результата",
    demo: "§d✦ Это пример. Предметы не тратятся."
  },
  en: {
    title: "§l§6✦ UPGRADER ✦",
    stakeItem: "§6▶ Stake item",
    stakeAmount: "§6▶ Stake amount",
    language: "§6▶ Язык / Language",
    slot: "slot",
    price: "price",
    noItems: "§c✖ No items to stake in your inventory.",
    changed: "§c✖ Your stake changed. Open the upgrader again.",
    back: "§8← Back",
    search: "§3§l» Search by name",
    stake: "Stake",
    value: "Value",
    total: "Total rewards",
    howPick: "How do you want to pick the reward?",
    byRarity: "§6§l★ By rarity\n§r§8Common, rare, epic, legendary",
    byCategory: "§2§l▣ By category\n§r§8Food, armor, weapons, tools and more",
    items: "items",
    chanceFor1: "Chance is shown for 1 reward item.",
    prev: "§6◀ Previous page",
    next: "§6▶ Next page",
    searchTitle: "§l§3» Reward search",
    searchField: "Name in Russian or English (for example: алмаз, sword, diamond)",
    searchHint: "type here",
    notFound: "§c✖ Nothing found for: ",
    preset: "§5▶ Chance preset",
    howMany: "§3▶ How many to win",
    perOne: "1 pc",
    max: "max",
    confirm: "§l§6✦ CONFIRM ✦",
    win: "Reward",
    chanceWin: "Success chance",
    chanceLose: "Fail chance",
    burn: "If you fail, the stake is lost.",
    spin: "§2§l▶ SPIN",
    edit: "§6✎ Change reward",
    cancel: "§4✖ Cancel",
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
    langs: ["Русский", "English"],
    settings: "§5⚙ Animation & sound",
    settingsTitle: "§l§5⚙ Animation",
    animLabel: "§6▶ Animation style",
    animStyles: ["Classic (bar)", "Item roulette (stop on reward = success)", "Slot machine (3 equal = success)", "Lock picking (all pins = success)", "Wheel of fortune (arrow in green zone = success)"],
    speedLabel: "§6▶ Speed",
    speeds: ["Fast", "Normal", "Slow"],
    soundLabel: "§6▶ Sound",
    casinoBtn: "§4§l● Casino (red/black/green)\n§r§8Multiply your item several times",
    casinoTitle: "§l§4● CASINO ●",
    casColor: "§6▶ Color to bet on",
    casColors: ["Red", "Black", "Green"],
    casMult: "§6▶ Multiply by",
    casOn: "Bet on",
    casPays: "Payout",
    casChance: "Win chance",
    casNote: "The higher the multiplier, the lower the chance. If you lose, the stake is gone.",
    casNoMult: "No multipliers available for this amount. Lower your stake.",
    bigLabel: "§6▶ Where to show the animation",
    bigOpts: ["Above hotbar (normal)", "Big on screen"],
    blurLabel: "§6▶ Blur the screen during the animation",
    hubWelcome: "§6§l✦ Main menu ✦",
    hubItems: "Items in inventory",
    hubUpgrade: "§2§l▶ Item upgrade\n§r§8Trade items for rewards",
    hubCasino: "§4§l● Casino\n§r§8Red, black, green: multiply your item",
    hubSettings: "§5§l⚙ Settings\n§r§8Animation, wheel, sound, language",
    hubHelp: "§3§l? How it works\n§r§8Quick guide",
    helpTitle: "§l§3? How it works",
    helpBody: "§6§lUpgrade\n§7Stake an item and pick a reward. The pricier the reward, the lower the chance. The chance is shown on every button.\n\n§6§lCasino\n§7Pick a color and how many times to multiply your item. The higher the multiplier, the lower the chance.\n\n§6§lItem list\n§7Sneak and use the upgrader: your items and their prices appear in chat.\n\n§6§lSettings\n§7Animation style, speed, sound, language and the wheel of fortune.\n\n§8If you lose, the stake is gone.",
    previewLabel: "§3▶ Show a preview now",
    wheelOpen: "§6▶ Wheel of fortune settings",
    wheelTitle: "§l§5⚙ Wheel of fortune",
    wSize: "§6▶ Wheel size",
    wSizes: ["Small", "Medium", "Large"],
    wColor: "§6▶ Colors",
    wColors: ["Classic (green/red)", "Ocean (cyan/gold)", "Gold (gold/gray)", "Neon (lime/pink)"],
    wPtr: "§6▶ Arrow color",
    wPtrs: ["White", "Yellow", "Aqua"],
    wLaps: "§6▶ Number of laps",
    wLapsOpts: ["1 lap", "2 laps", "3 laps"],
    wNums: "§6▶ Show chances in the wheel",
    wFlash: "§6▶ Flash the result",
    demo: "§d✦ This is a preview. Nothing is spent."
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
  const o = overrideValue(id);
  VALUES[id] = o !== null ? o : rescale(id, value);
  NAMES[id] = name;
}

function enName(id) {
  return id
    .replace("minecraft:", "")
    .split("_")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}
function prepId(id) {
  return id.replace("minecraft:", "").replace("light_blue", "светло-голубой").replace("light_gray", "светло-серый");
}
function ruGen(id) {
  return prepId(id)
    .split("_")
    .map((w) => (RU_WORDS[w] !== undefined ? RU_WORDS[w] : w))
    .join(" ");
}
function norm(s) {
  return String(s).toLowerCase().replace(/ё/g, "е");
}
function searchText(it) {
  const id = it[0];
  return norm(`${id.replace("minecraft:", "")} ${enName(id)} ${it[1]} ${ruGen(id)}`);
}
function matches(it, q) {
  const text = searchText(it);
  const tokens = norm(q).split(/\s+/).filter((t) => t.length > 0);
  return tokens.every((t) => {
    const stem = t.length > 5 ? t.slice(0, t.length - 2) : t;
    return text.includes(stem);
  });
}

const CAT_CACHE = {};
function catOf(id) {
  if (CAT_CACHE[id]) return CAT_CACHE[id];
  const n = id.replace("minecraft:", "");
  let c = "misc";
  if (/_(helmet|chestplate|leggings|boots)$|^elytra$|^shield$|horse_armor$|wolf_armor$/.test(n)) c = "armor";
  else if (/_sword$|^bow$|^crossbow$|^trident$|^mace$|^arrow$|^spectral_arrow$|tipped_arrow|^wind_charge$/.test(n)) c = "weapons";
  else if (/^(apple|golden_apple|enchanted_golden_apple|bread|cookie|cake|pumpkin_pie|baked_potato|poisonous_potato|potato|carrot|golden_carrot|beetroot|beetroot_soup|melon_slice|glistering_melon_slice|sweet_berries|glow_berries|chorus_fruit|dried_kelp|honey_bottle|milk_bucket|mushroom_stew|rabbit_stew|suspicious_stew|rotten_flesh|spider_eye|beef|porkchop|mutton|chicken|rabbit|cod|salmon|tropical_fish|pufferfish)$|^cooked_/.test(n)) c = "food";
  else if (/_(pickaxe|axe|shovel|hoe)$|_bucket$|^bucket$|^(shears|flint_and_steel|fishing_rod|brush|spyglass|compass|recovery_compass|clock|lead|name_tag|carrot_on_a_stick|warped_fungus_on_a_stick|empty_map|filled_map|map|goat_horn|bundle)$|_bundle$/.test(n)) c = "tools";
  else if (/potion|^experience_bottle$|^dragon_breath$|^glass_bottle$|^ominous_bottle$/.test(n)) c = "potions";
  else if (/spawn_egg/.test(n)) c = "eggs";
  else if (/minecart|_boat$|_raft$|chest_boat|^saddle$|_rail$|^rail$/.test(n)) c = "transport";
  else if (/_ingot$|_nugget$|^raw_|_dye$|^dye$|smithing_template|pottery_sherd|banner_pattern|_dust$|_seeds$|^(diamond|emerald|coal|charcoal|lapis_lazuli|quartz|amethyst_shard|netherite_scrap|clay_ball|brick|netherbrick|flint|stick|string|feather|leather|rabbit_hide|rabbit_foot|bone|bone_meal|slime_ball|honeycomb|blaze_rod|blaze_powder|ghast_tear|ender_pearl|ender_eye|phantom_membrane|nautilus_shell|prismarine_shard|prismarine_crystals|gunpowder|sugar|paper|book|enchanted_book|ink_sac|glow_ink_sac|scute|armadillo_scute|echo_shard|heart_of_the_sea|nether_star|shulker_shell|breeze_rod|heavy_core|wheat|egg|turtle_scute|magma_cream|fermented_spider_eye|totem_of_undying|resin_brick|ancient_debris)$/.test(n)) c = "materials";
  else if (/redstone|piston|repeater|comparator|observer|hopper|dropper|dispenser|^lever$|_button$|pressure_plate|tripwire|^target$|daylight_detector|sculk_sensor|calibrated|^tnt$|lightning_rod|^crafter$|noteblock|^jukebox$|_lamp$|^bell$|^lectern$/.test(n)) c = "redstone";
  else if (/sapling|flower|leaves|^vine|fern|grass|bush|mushroom|coral|moss|azalea|lily|tulip|dandelion|poppy|orchid|allium|bluet|daisy|cornflower|lilac|peony|^rose|sunflower|bamboo|kelp|sea_pickle|cactus|_carpet$|_candle$|^candle$|banner|_bed$|painting|flower_pot|_sign$|_hanging_sign$|_head$|_skull$|lantern|^torch$|_torch$|campfire|glass|_pane$|item_frame|armor_stand|^chain$|ladder|scaffolding|torchflower|pitcher|spore_blossom|firefly/.test(n)) c = "decor";
  else {
    let isBlock = false;
    try {
      isBlock = !!BlockTypes.get(id);
    } catch (e) {}
    if (isBlock) c = "blocks";
  }
  CAT_CACHE[id] = c;
  return c;
}

let REWARDS = null;
function getRewards() {
  if (REWARDS) return REWARDS;
  REWARDS = [];
  const seen = new Set();
  for (const it of ITEMS) {
    try {
      new ItemStack(it[0], 1);
      REWARDS.push([it[0], it[1], VALUES[it[0]], it[3]]);
      seen.add(it[0]);
    } catch (e) {}
  }
  let all = [];
  try {
    all = ItemTypes.getAll();
  } catch (e) {}
  for (const t of all) {
    const id = t.id;
    if (!id.startsWith("minecraft:") || seen.has(id) || SKIP.has(id)) continue;
    if (SKIP_PART.some((p) => id.includes(p))) continue;
    try {
      new ItemStack(id, 1);
    } catch (e) {
      continue;
    }
    const v = guessValue(id);
    VALUES[id] = v;
    NAMES[id] = enName(id);
    REWARDS.push([id, enName(id), v, ""]);
    seen.add(id);
  }
  REWARDS.sort((a, b) => a[2] - b[2] || a[0].localeCompare(b[0]));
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
function ruDisp(id) {
  const s = id
    .replace("minecraft:", "")
    .split("_")
    .map((w) => {
      const v = RU_WORDS[w];
      if (v === undefined) return w;
      const parts = v.split(" ");
      return parts[parts.length - 1];
    })
    .join(" ")
    .trim();
  return s.charAt(0).toUpperCase() + s.slice(1);
}
const GENDER = {
  beef: "f", porkchop: "f", chicken: "f", mutton: "f", cod: "f", salmon: "m", rabbit: "m", potato: "m", shovel: "f", pickaxe: "f", hoe: "f", mace: "f", bed: "f", stick: "f", book: "f", door: "f", trapdoor: "f", plate: "f",
  slab: "f", ladder: "f", carrot: "f", bottle: "f", arrow: "f", string: "f", bone: "f", dust: "f", wool: "f",
  lantern: "m", torch: "m", fence: "m", gate: "f", sign: "f", boat: "f", rail: "m", potion: "n", map: "f", compass: "m",
  apple: "n", cookie: "n", bucket: "n", log: "n", egg: "n", feather: "n", berries: "p", leaves: "p", planks: "p",
  leggings: "p", boots: "p", seeds: "p", stairs: "p", bricks: "p", shears: "p", glass: "n", wood: "n", iron: "n", gold: "n",
  copper: "f", coal: "m", soup: "m", stew: "n", cake: "m", pie: "m", torchflower: "m", lamp: "f", pane: "f", ore: "f",
  concrete: "m", terracotta: "f", sapling: "m", mushroom: "m", wart: "f", door2: "f", cauldron: "m", crystal: "m",
  bundle: "m", disc: "f", ball: "m", rod: "m", shard: "m", scrap: "m", nugget: "m", ingot: "m"
};
function agree(adj, g) {
  const m = adj.match(/^(.*?)(ый|ой|ий)$/);
  if (!m || g === "m" || !g) return adj;
  const base = m[1];
  const soft = m[2] === "ий";
  if (g === "f") return base + (soft ? "яя" : "ая");
  if (g === "n") return base + (soft ? "ее" : "ое");
  if (g === "p") return base + (soft ? "ие" : "ые");
  return adj;
}
function ruDisplay(id) {
  const n = id.replace("minecraft:", "");
  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
  if (n.endsWith("_spawn_egg")) return "Яйцо призыва: " + ruDisplay(n.slice(0, -10));
  if (n.startsWith("music_disc_")) return "Пластинка: " + n.slice(11).replace(/_/g, " ");
  const keys = prepId(id).split("_");
  const words = keys.map((w) => {
    const v = RU_WORDS[w];
    if (v === undefined) return w;
    const t = v.split(" ");
    if (t.length > 1 && /(ый|ой|ий)$/.test(t[t.length - 1]) && !/(ый|ой|ий)$/.test(t[0])) return t[t.length - 1];
    return v;
  });
  const lastKey = keys[keys.length - 1];
  const g = GENDER[lastKey];
  for (let i = 0; i < words.length - 1; i++) words[i] = agree(words[i], g);
  return cap(words.filter((w) => w.length > 0).join(" "));
}
function nameStr(p, id) {
  if (getLang(p) === "en") return enName(id);
  const n = NAMES[id];
  return n && /[А-Яа-яЁё]/.test(n) ? n : ruDisplay(id);
}
function nm(p, id) {
  if (getLang(p) === "ru") {
    const k = locKey(id);
    if (k) return { translate: k };
    return { text: nameStr(p, id) };
  }
  return { text: enName(id) };
}
function T(...parts) {
  return { rawtext: parts.map((x) => (typeof x === "string" ? { text: x } : x)) };
}
const ICON_MAP = {
  redstone: "redstone_dust", compass: "compass_item", clock: "clock_item", bucket: "bucket_empty",
  golden_apple: "apple_golden", golden_carrot: "carrot_golden", baked_potato: "potato_baked",
  poisonous_potato: "potato_poisonous", melon_slice: "melon", bow: "bow_standby", fishing_rod: "fishing_rod_uncast",
  slime_ball: "slimeball", lapis_lazuli: "dye_powder_blue", totem_of_undying: "totem", nautilus_shell: "nautilus",
  glass_bottle: "potion_bottle_empty", wheat_seeds: "seeds_wheat"
};
const ICON_IDS = new Set([
  "diamond", "emerald", "coal", "charcoal", "stick", "bread", "feather", "string", "bone", "flint", "gunpowder",
  "sugar", "paper", "brick", "ender_pearl", "blaze_rod", "blaze_powder", "ghast_tear", "nether_star", "iron_ingot",
  "gold_ingot", "copper_ingot", "netherite_ingot", "iron_nugget", "gold_nugget", "quartz", "carrot", "potato",
  "cookie", "pumpkin_pie", "saddle", "name_tag", "shears", "flint_and_steel", "arrow", "snowball", "egg", "wheat",
  "bowl", "mushroom_stew", "rotten_flesh", "spider_eye", "ender_eye", "experience_bottle", "elytra", "trident",
  "heart_of_the_sea", "leather", "clay_ball", "apple", ...Object.keys(ICON_MAP)
]);
function iconOf(it) {
  const n = it[0].replace("minecraft:", "");
  const m = n.match(/^(wooden|stone|leather|chainmail|copper|iron|golden|diamond|netherite)_(sword|pickaxe|axe|shovel|hoe|helmet|chestplate|leggings|boots)$/);
  if (m) {
    const mat = m[1] === "wooden" ? "wood" : m[1] === "golden" ? "gold" : m[1];
    return "textures/items/" + mat + "_" + m[2];
  }
  if (ICON_IDS.has(n)) return "textures/items/" + (ICON_MAP[n] || n);
  return undefined;
}

function valueOf(id) {
  if (VALUES[id] === undefined) VALUES[id] = guessValue(id);
  return VALUES[id];
}
function tierOf(v) {
  return TIERS.findIndex((t) => v <= t.max);
}
function stakeTotal(id, amt) {
  return valueOf(id) * Math.max(1, amt);
}
function calcChance(stakeValue, rewardId, qty) {
  const c = Math.round(((HOUSE * stakeValue) / (valueOf(rewardId) * qty)) * 100);
  return Math.max(MIN_CHANCE, Math.min(MAX_CHANCE, c));
}
function maxQtyFor(stakeValue, rewardId) {
  const q = Math.floor((HOUSE * stakeValue * 100) / (valueOf(rewardId) * MIN_CHANCE));
  return Math.max(1, Math.min(64, q));
}
function qtyForChance(stakeValue, rewardId, target) {
  const q = Math.floor((HOUSE * stakeValue * 100) / (valueOf(rewardId) * target));
  return Math.max(1, Math.min(maxQtyFor(stakeValue, rewardId), q));
}
function chanceBar(c, dark) {
  const filled = Math.round(c / 10);
  const color = dark ? (c >= 50 ? "§2" : c >= 20 ? "§6" : "§4") : c >= 50 ? "§2" : c >= 20 ? "§6" : "§4";
  const empty = dark ? "§7" : "§8";
  return `${color}${"█".repeat(filled)}${empty}${"█".repeat(10 - filled)}`;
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
    try {
      player.sendMessage("§7[Upgrader] использование предмета замечено");
      if (player.isSneaking) sendStakeList(player);
      else openMain(player);
    } catch (e) {
      player.sendMessage("§c[Upgrader] Ошибка: " + String(e) + (e && e.stack ? "\n" + String(e.stack).slice(0, 300) : ""));
    }
  });
});

const MODE = new Map();
function openMain(player) {
  const L = tr(player);
  getRewards();
  new ActionFormData()
    .title(L.title)
    .body(
      `§8━━━━━━━━━━━━━━━━━━\n ${L.hubWelcome}\n§8━━━━━━━━━━━━━━━━━━\n§7 ${L.rewards}: §f${getRewards().length}\n§7 ${L.hubItems}: §f${stakeSlots(player).length}\n§8━━━━━━━━━━━━━━━━━━`
    )
    .button(L.hubUpgrade, "textures/items/diamond")
    .button(L.hubCasino, "textures/items/redstone_dust")
    .button(L.hubSettings, "textures/items/compass_item")
    .button(L.hubHelp, "textures/items/paper")
    .show(player)
    .then((res) => {
      if (res.canceled) return;
      if (res.selection === 0) {
        MODE.set(player.id, "up");
        return openGui(player);
      }
      if (res.selection === 1) {
        MODE.set(player.id, "casino");
        return openStake(player);
      }
      if (res.selection === 2) return openSettings(player, () => openMain(player));
      if (res.selection === 3) return openHelp(player);
    });
}

function openHelp(player) {
  const L = tr(player);
  new ActionFormData()
    .title(L.helpTitle)
    .body(L.helpBody)
    .button(L.back)
    .show(player)
    .then((res) => {
      if (res.canceled) return;
      openMain(player);
    });
}

function afterAmount(player, s, amt) {
  if (MODE.get(player.id) === "casino") return openCasino(player, s, amt);
  return openTier(player, s, amt);
}

function openStake(player, def) {
  const L = tr(player);
  getRewards();
  const slots = stakeSlots(player);
  if (slots.length === 0) {
    player.sendMessage(L.noItems);
    return;
  }
  const startIdx = def && def.idx < slots.length ? def.idx : 0;
  const lang0 = getLang(player);
  const build = (raw) => {
    const form = new ModalFormData().title(L.title + " §8v18");
    const opts = slots.map((s) => {
      const tail = ` x${s.amount} §8(${L.slot} ${s.slot + 1}, ${L.price} ${valueOf(s.id)})`;
      return nameStr(player, s.id) + tail;
    });
    form.dropdown(L.stakeItem, opts, startIdx);
    form.dropdown(L.language, L.langs, lang0 === "en" ? 1 : 0);
    return form;
  };
  let form;
  try {
    form = build(true);
  } catch (e) {
    form = build(false);
  }
  form.show(player).then((res) => {
    if (res.canceled || !res.formValues) return;
    const idx = res.formValues[0];
    const newLang = res.formValues[1] === 1 ? "en" : "ru";
    if (newLang !== lang0) {
      setLang(player, newLang);
      return openStake(player, { idx });
    }
    openAmount(player, slots[idx]);
  });
}

function openAmount(player, s) {
  const L = tr(player);
  if (s.amount <= 1) return afterAmount(player, s, 1);
  new ModalFormData()
    .title(L.title)
    .slider(`${L.stakeAmount} §8(${nameStr(player, s.id)}, ${L.max} ${s.amount})`, 1, s.amount, 1, 1)
    .show(player)
    .then((res) => {
      if (res.canceled || !res.formValues) return;
      const amt = Math.max(1, Math.min(s.amount, res.formValues[0]));
      afterAmount(player, s, amt);
    });
}

function openTier(player, s, amt) {
  const L = tr(player);
  const stakeValue = stakeTotal(s.id, amt);
  const all = getRewards();
  new ActionFormData()
    .title(L.title)
    .body(
      T(
        `§8━━━━━━━━━━━━━━━━━━\n§e ${L.stake}: §f`,
        nm(player, s.id),
        ` x${amt}\n§e ${L.value}: §f${stakeValue}\n§8━━━━━━━━━━━━━━━━━━\n§7 ${L.total}: §f${all.length}\n§7 ${L.howPick}`
      )
    )
    .button(L.back)
    .button(L.search)
    .button(L.byRarity)
    .button(L.byCategory)
    .button(L.casinoBtn)
    .show(player)
    .then((res) => {
      if (res.canceled) return;
      if (res.selection === 0) return openStake(player);
      if (res.selection === 1) return openSearch(player, s, amt);
      if (res.selection === 2) return openRarity(player, s, amt);
      if (res.selection === 3) return openCategories(player, s, amt);
      if (res.selection === 4) return openCasino(player, s, amt);
    });
}

function openRarity(player, s, amt) {
  const L = tr(player);
  const lang = getLang(player);
  const all = getRewards();
  const form = new ActionFormData().title(L.title).body(`§7 ${L.howPick}`).button(L.back);
  TIERS.forEach((t, ti) => {
    const list = all.filter((it) => tierOf(it[2]) === ti);
    form.button(`${t.color}§l${t.icon} ${t[lang]}\n§r§8${list.length} ${L.items}`);
  });
  form.show(player).then((res) => {
    if (res.canceled) return;
    if (res.selection === 0) return openTier(player, s, amt);
    const ti = res.selection - 1;
    const list = all.filter((it) => tierOf(it[2]) === ti);
    const t = TIERS[ti];
    showList(player, s, amt, list, `${t.color}§l${t.icon} ${t[lang]}`, 0, () => openRarity(player, s, amt));
  });
}

function openCategories(player, s, amt) {
  const L = tr(player);
  const lang = getLang(player);
  const all = getRewards();
  const cats = CATS.map((c) => ({ c, list: all.filter((it) => catOf(it[0]) === c.key) })).filter((x) => x.list.length > 0);
  const form = new ActionFormData().title(L.title).body(`§7 ${L.howPick}`).button(L.back);
  for (const x of cats) form.button(`${x.c.color}§l${x.c[lang]}\n§r§8${x.list.length} ${L.items}`);
  form.show(player).then((res) => {
    if (res.canceled) return;
    if (res.selection === 0) return openTier(player, s, amt);
    const x = cats[res.selection - 1];
    if (!x) return;
    showList(player, s, amt, x.list, `${x.c.color}§l${x.c[lang]}`, 0, () => openCategories(player, s, amt));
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
      const q = String(res.formValues[0] ?? "").trim();
      if (!q) return openTier(player, s, amt);
      const list = getRewards().filter((it) => matches(it, q));
      if (list.length === 0) {
        player.sendMessage(`${L.notFound}${q}`);
        return openTier(player, s, amt);
      }
      showList(player, s, amt, list, `§3§l» ${q}`, 0, () => openTier(player, s, amt));
    });
}

function showList(player, s, amt, list, title, page, back) {
  const L = tr(player);
  const stakeValue = stakeTotal(s.id, amt);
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
    const text = T(`${color}§l`, nm(player, id), `\n§r${chanceBar(c, true)} §0${c}% §8(${L.price} ${value})`);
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
  const stakeValue = stakeTotal(s.id, amt);
  const c1 = calcChance(stakeValue, rewardId, 1);
  const mq = maxQtyFor(stakeValue, rewardId);
  const form = new ModalFormData().title(`§l§6✦ ${nameStr(player, rewardId)}`).dropdown(L.preset, L.presets, 0);
  if (mq >= 2) form.slider(`${L.howMany} §8(${L.perOne}: ${c1}%, ${L.max} ${mq})`, 1, mq, 1, 1);
  form.show(player).then((res) => {
    if (res.canceled || !res.formValues) return;
    const pc = PRESET_CHANCES[res.formValues[0]];
    let qty;
    if (pc === 0) qty = mq >= 2 ? res.formValues[1] : 1;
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
    .button(L.settings)
    .button(L.cancel)
    .show(player)
    .then((res) => {
      if (res.canceled || res.selection === 3) return;
      if (res.selection === 1) return openQty(player, s, amt, rewardId, back);
      if (res.selection === 2) return openSettings(player, () => openConfirm(player, s, amt, rewardId, qty, chance, back));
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

const SPEED_MUL = [0.6, 1, 1.6];
const SYMS = ["§c♥", "§e★", "§b◆", "§a✦", "§d▲"];
function rnd(n) {
  return Math.floor(Math.random() * n);
}
function getAnim(p) {
  const v = p.getDynamicProperty("upg_anim");
  return typeof v === "number" ? Math.max(0, Math.min(4, v)) : 0;
}
function getSpeed(p) {
  const v = p.getDynamicProperty("upg_speed");
  return typeof v === "number" ? Math.max(0, Math.min(2, v)) : 1;
}
function getSound(p) {
  return p.getDynamicProperty("upg_sound") !== 0;
}

function framesClassic(chance, win) {
  const zoneLen = Math.max(1, Math.round((BAR_LEN * chance) / 100));
  const finalPos = win ? rnd(zoneLen) : zoneLen + rnd(Math.max(1, BAR_LEN - zoneLen));
  const total = BAR_LEN * 2 + finalPos + 1;
  const frames = [];
  const delays = [];
  for (let i = 0; i < total; i++) {
    frames.push(buildBar(zoneLen, i % BAR_LEN));
    delays.push(1 + Math.floor(Math.pow((i + 1) / total, 2.2) * 7));
  }
  return { frames, delays, final: buildBar(zoneLen, finalPos) };
}

function framesRoulette(player, rewardId, win) {
  const pool = getRewards();
  const total = 30;
  const nameOf = (id) => nameStr(player, id).slice(0, 16);
  const seq = [];
  for (let i = 0; i < total + 4; i++) seq.push(pool[rnd(pool.length)][0]);
  let finalId = rewardId;
  if (!win && pool.length > 1) {
    do {
      finalId = pool[rnd(pool.length)][0];
    } while (finalId === rewardId);
  }
  seq[total + 1] = finalId;
  const line = (c, color) => {
    const g = (k) => nameOf(seq[c + 2 + k]);
    return `§8${g(-2)}  §7${g(-1)}  §f§l» ${color}${g(0)} §f§l«  §r§7${g(1)}  §8${g(2)}`;
  };
  const frames = [];
  const delays = [];
  for (let i = 0; i < total; i++) {
    frames.push(line(i, "§e"));
    delays.push(1 + Math.floor(Math.pow((i + 1) / total, 2.4) * 8));
  }
  const final = line(total - 1, win ? "§a§l" : "§c§l");
  frames[total - 1] = final;
  return { frames, delays, final };
}

function framesSlot(win) {
  const total = 32;
  const stops = [14, 23, 31];
  const f = [rnd(SYMS.length), rnd(SYMS.length), rnd(SYMS.length)];
  if (win) {
    f[1] = f[0];
    f[2] = f[0];
  } else if (f[0] === f[1] && f[1] === f[2]) {
    f[2] = (f[2] + 1 + rnd(SYMS.length - 1)) % SYMS.length;
  }
  const show = (a, b, c) => `§8[ §l${a} §r§8| §l${b} §r§8| §l${c} §r§8]`;
  const frames = [];
  const delays = [];
  for (let i = 0; i < total; i++) {
    const r = (n) => (i < stops[n] ? SYMS[rnd(SYMS.length)] : SYMS[f[n]]);
    frames.push(show(r(0), r(1), r(2)));
    delays.push(1 + Math.floor(Math.pow((i + 1) / total, 2) * 5));
  }
  return { frames, delays, final: show(SYMS[f[0]], SYMS[f[1]], SYMS[f[2]]) };
}

function framesLock(win) {
  const pins = 6;
  const failPin = win ? -1 : rnd(pins);
  const spin = ["◐", "◓", "◑", "◒"];
  const render = (open, cur, ch, failIdx) => {
    const parts = [];
    for (let j = 0; j < pins; j++) {
      if (j === failIdx) parts.push("§c§l✖");
      else if (j < open) parts.push("§a§l✔");
      else if (j === cur) parts.push("§e" + ch);
      else parts.push("§8▫");
    }
    return `§8[ ${parts.join(" ")} §8]`;
  };
  const frames = [];
  const delays = [];
  let final = "";
  for (let p = 0; p < pins; p++) {
    for (let k = 0; k < 4; k++) {
      frames.push(render(p, p, spin[k], -1));
      delays.push(3 + p);
    }
    if (p === failPin) {
      final = render(p, -1, "", p);
      frames.push(final);
      delays.push(6);
      return { frames, delays, final };
    }
    frames.push(render(p + 1, -1, "", -1));
    delays.push(4);
  }
  final = render(pins, -1, "", -1);
  return { frames, delays, final };
}

const WHEEL_SIZES = [3, 4, 5];
const WHEEL_COLORS = [
  ["§a", "§c"],
  ["§b", "§6"],
  ["§e", "§8"],
  ["§a", "§d"]
];
const WHEEL_PTR = ["§f", "§e", "§b"];
function wheelOpt(p, key, def, max) {
  const v = p.getDynamicProperty(key);
  return typeof v === "number" ? Math.max(0, Math.min(max, v)) : def;
}
function wheelRadius(player) {
  const base = WHEEL_SIZES[wheelOpt(player, "upg_w_size", 1, 2)];
  return getBig(player) ? Math.max(2, base - 1) : base;
}
function discFrame(r, colorAt, rho, arrow) {
  const size = 2 * r + 1;
  const BACK = "§0█";
  const hubR = r >= 3 ? 1.0 : 0.5;
  let top = "";
  for (let x = 0; x < size; x++) top += x === r ? arrow : BACK;
  const rows = [top];
  for (let y = 0; y < size; y++) {
    let line = "";
    for (let x = 0; x < size; x++) {
      const dx = x - r;
      const dy = y - r;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist > r + 0.35) line += BACK;
      else if (dist <= hubR) line += "§6█";
      else {
        const a = (Math.atan2(dx, -dy) / (2 * Math.PI) + 1) % 1;
        line += colorAt((a + rho) % 1) + "█";
      }
    }
    rows.push(line);
  }
  return rows.join("\n");
}
function spinFrames(player, r, colorAt, rf) {
  const ptr = WHEEL_PTR[wheelOpt(player, "upg_w_ptr", 0, 2)];
  const laps = wheelOpt(player, "upg_w_laps", 1, 2) + 1;
  const flash = wheelOpt(player, "upg_w_flash", 1, 1) === 1;
  const arrow = ptr + "§l▼";
  const F = 36 + laps * 12;
  const frames = [];
  const delays = [];
  for (let i = 0; i < F; i++) {
    const x = i / (F - 1);
    const prog = 1 - (1 - x) * (1 - x);
    frames.push(discFrame(r, colorAt, prog * (laps + rf), arrow));
    delays.push(2);
  }
  const final = discFrame(r, colorAt, rf, arrow);
  if (flash) {
    const off = discFrame(r, colorAt, rf, "§0█");
    for (let k = 0; k < 5; k++) {
      frames.push(k % 2 === 0 ? off : final);
      delays.push(4);
    }
  }
  return { frames, delays, final };
}
function framesWheel(player, chance, win) {
  const pal = WHEEL_COLORS[wheelOpt(player, "upg_w_color", 0, 3)];
  const f = chance / 100;
  const rf = win ? f * (0.1 + 0.8 * Math.random()) : f + (1 - f) * (0.1 + 0.8 * Math.random());
  return spinFrames(player, wheelRadius(player), (a) => (a < f ? pal[0] : pal[1]), rf);
}

function getBig(p) {
  return p.getDynamicProperty("upg_big") === 1;
}
function getBlur(p) {
  return p.getDynamicProperty("upg_blur") === 1;
}

function playAnim(player, o, onEnd) {
  const L = tr(player);
  const style = o.style !== undefined ? o.style : getAnim(player);
  const mul = SPEED_MUL[getSpeed(player)];
  const sound = getSound(player);
  const big = getBig(player);
  const blur = getBlur(player);
  let data;
  if (o.data) data = o.data;
  else if (style === 1) data = framesRoulette(player, o.rewardId, o.win);
  else if (style === 2) data = framesSlot(o.win);
  else if (style === 3) data = framesLock(o.win);
  else if (style === 4) data = framesWheel(player, o.chance, o.win);
  else data = framesClassic(o.chance, o.win);
  const head = o.head || `${L.title} §r§7| ${L.chance} §a${o.chance}%`;
  const totalTicks = Math.round(data.delays.reduce((x, y) => x + y, 0) * mul) + 60;
  if (blur) {
    try {
      player.addEffect("nausea", totalTicks, { amplifier: 0, showParticles: false });
    } catch (e) {}
  }
  const clearBlur = () => {
    if (!blur) return;
    try {
      player.removeEffect("nausea");
    } catch (e) {}
  };
  const show = (frame, stay) => {
    if (big) {
      player.onScreenDisplay.setTitle(frame, { subtitle: head, fadeInDuration: 0, stayDuration: stay, fadeOutDuration: 0 });
    } else {
      player.onScreenDisplay.setActionBar(`${head}\n${frame}`);
    }
  };
  let i = 0;
  const step = () => {
    if (!player.isValid) {
      busy.delete(player.id);
      return;
    }
    show(data.frames[i], 40);
    if (sound) player.playSound("random.click", { volume: 0.6, pitch: 0.8 + (i / data.frames.length) * 1.2 });
    const wait = Math.max(1, Math.round(data.delays[i] * mul));
    i++;
    if (i >= data.frames.length) {
      system.runTimeout(() => {
        clearBlur();
        if (player.isValid) show(data.final, 25);
        onEnd();
      }, 10);
      return;
    }
    system.runTimeout(step, wait);
  };
  step();
}

function runPreview(player, again, style) {
  const L = tr(player);
  const pool = getRewards();
  const demoId = pool[rnd(pool.length)][0];
  player.sendMessage(L.demo);
  busy.add(player.id);
  playAnim(player, { rewardId: demoId, win: Math.random() < 0.5, chance: 50, style }, () => {
    busy.delete(player.id);
    if (player.isValid) {
      player.onScreenDisplay.setTitle(L.success, { subtitle: L.demo, fadeInDuration: 5, stayDuration: 30, fadeOutDuration: 10 });
      if (getSound(player)) player.playSound("random.levelup");
    }
    system.runTimeout(() => {
      if (player.isValid) again();
    }, 50);
  });
}

function openSettings(player, back) {
  const L = tr(player);
  const lang0 = getLang(player);
  new ModalFormData()
    .title(L.settingsTitle)
    .dropdown(L.language, L.langs, lang0 === "en" ? 1 : 0)
    .dropdown(L.animLabel, L.animStyles, getAnim(player))
    .dropdown(L.speedLabel, L.speeds, getSpeed(player))
    .toggle(L.soundLabel, getSound(player))
    .dropdown(L.bigLabel, L.bigOpts, getBig(player) ? 1 : 0)
    .toggle(L.blurLabel, getBlur(player))
    .toggle(L.wheelOpen, false)
    .toggle(L.previewLabel, false)
    .show(player)
    .then((res) => {
      if (res.canceled || !res.formValues) return back();
      const v = res.formValues;
      player.setDynamicProperty("upg_anim", v[1]);
      player.setDynamicProperty("upg_speed", v[2]);
      player.setDynamicProperty("upg_sound", v[3] ? 1 : 0);
      player.setDynamicProperty("upg_big", v[4] === 1 ? 1 : 0);
      player.setDynamicProperty("upg_blur", v[5] ? 1 : 0);
      const newLang = v[0] === 1 ? "en" : "ru";
      if (newLang !== lang0) {
        setLang(player, newLang);
        return openSettings(player, back);
      }
      if (v[6]) return openWheelSettings(player, () => openSettings(player, back));
      if (!v[7]) return back();
      runPreview(player, () => openSettings(player, back));
    });
}

function openWheelSettings(player, back) {
  const L = tr(player);
  new ModalFormData()
    .title(L.wheelTitle)
    .dropdown(L.wSize, L.wSizes, wheelOpt(player, "upg_w_size", 1, 2))
    .dropdown(L.wColor, L.wColors, wheelOpt(player, "upg_w_color", 0, 3))
    .dropdown(L.wPtr, L.wPtrs, wheelOpt(player, "upg_w_ptr", 0, 2))
    .dropdown(L.wLaps, L.wLapsOpts, wheelOpt(player, "upg_w_laps", 1, 2))
    .toggle(L.wNums, wheelOpt(player, "upg_w_nums", 1, 1) === 1)
    .toggle(L.wFlash, wheelOpt(player, "upg_w_flash", 1, 1) === 1)
    .toggle(L.previewLabel, false)
    .show(player)
    .then((res) => {
      if (res.canceled || !res.formValues) return back();
      const v = res.formValues;
      player.setDynamicProperty("upg_w_size", v[0]);
      player.setDynamicProperty("upg_w_color", v[1]);
      player.setDynamicProperty("upg_w_ptr", v[2]);
      player.setDynamicProperty("upg_w_laps", v[3]);
      player.setDynamicProperty("upg_w_nums", v[4] ? 1 : 0);
      player.setDynamicProperty("upg_w_flash", v[5] ? 1 : 0);
      if (!v[6]) return back();
      runPreview(player, () => openWheelSettings(player, back), 4);
    });
}

const CASINO_MULTS = [2, 3, 5, 10, 25, 50];
const CASINO_EDGE = 0.97;
const CASINO_KEYS = ["R", "B", "G"];
function casinoN(player) {
  return getBig(player) ? 24 : 36;
}
function casinoMults(player, amt) {
  const N = casinoN(player);
  const list = CASINO_MULTS.filter((m) => amt * m <= 1280 && Math.floor((CASINO_EDGE / m) * N) >= 1);
  return list.length > 0 ? list : [2];
}
function casinoPockets(N, chosen, mult) {
  const k = Math.max(1, Math.min(N - 2, Math.floor((CASINO_EDGE / mult) * N)));
  const cnt = { R: 0, B: 0, G: 0 };
  if (chosen === "G") {
    cnt.G = k;
    cnt.R = Math.ceil((N - k) / 2);
    cnt.B = N - k - cnt.R;
  } else {
    cnt[chosen] = k;
    cnt.G = 1;
    cnt[chosen === "R" ? "B" : "R"] = N - k - 1;
  }
  const arr = [];
  for (const key of CASINO_KEYS) for (let i = 0; i < cnt[key]; i++) arr.push(key);
  for (let i = arr.length - 1; i > 0; i--) {
    const j = rnd(i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return { pockets: arr, k };
}
function framesCasino(player, pockets, winIdx) {
  const N = pockets.length;
  const COL = { R: "§c", B: "§8", G: "§a" };
  const rf = (winIdx + 0.5) / N;
  return spinFrames(player, wheelRadius(player), (a) => COL[pockets[Math.floor(a * N) % N]], rf);
}

function openCasino(player, s, amt, def) {
  const L = tr(player);
  const mults = casinoMults(player, amt);
  const N = casinoN(player);
  const opts = mults.map((m) => {
    const k = Math.max(1, Math.min(N - 2, Math.floor((CASINO_EDGE / m) * N)));
    return `x${m}  (${L.chance} ${Math.round((k / N) * 100)}%, ${L.casPays} ${amt * m})`;
  });
  new ModalFormData()
    .title(L.casinoTitle)
    .dropdown(L.casColor, L.casColors, def ? def.color : 0)
    .dropdown(L.casMult, opts, def ? Math.min(def.mi, opts.length - 1) : 0)
    .show(player)
    .then((res) => {
      if (res.canceled || !res.formValues) return openTier(player, s, amt);
      const color = res.formValues[0];
      const mi = res.formValues[1];
      openCasinoConfirm(player, s, amt, color, mi, mults[mi]);
    });
}

function openCasinoConfirm(player, s, amt, color, mi, mult) {
  const L = tr(player);
  const N = casinoN(player);
  const chosen = CASINO_KEYS[color];
  const { k } = casinoPockets(N, chosen, mult);
  const pct = Math.round((k / N) * 100);
  const col = ["§c", "§7", "§a"][color];
  new ActionFormData()
    .title(L.casinoTitle)
    .body(
      T(
        "§8━━━━━━━━━━━━━━━━━━\n",
        `§c ${L.stake}: §f`,
        nm(player, s.id),
        ` x${amt}\n`,
        `${col} ${L.casOn}: §f${L.casColors[color]}\n`,
        `§a ${L.casPays}: §f`,
        nm(player, s.id),
        ` x${amt * mult} §7(x${mult})\n`,
        "§8━━━━━━━━━━━━━━━━━━\n",
        `§a ${L.casChance}: §f${pct}%\n`,
        `§c ${L.chanceLose}: §f${100 - pct}%\n`,
        "§8━━━━━━━━━━━━━━━━━━\n",
        `§7 ${L.casNote}`
      )
    )
    .button(L.spin)
    .button(L.edit)
    .button(L.settings)
    .button(L.cancel)
    .show(player)
    .then((res) => {
      if (res.canceled || res.selection === 3) return;
      if (res.selection === 1) return openCasino(player, s, amt, { color, mi });
      if (res.selection === 2) return openSettings(player, () => openCasinoConfirm(player, s, amt, color, mi, mult));
      startCasino(player, s, amt, color, mult);
    });
}

function startCasino(player, s, amt, color, mult) {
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
  const N = casinoN(player);
  const chosen = CASINO_KEYS[color];
  const { pockets, k } = casinoPockets(N, chosen, mult);
  const pct = Math.round((k / N) * 100);
  const win = Math.random() < k / N;
  const idxs = [];
  for (let i = 0; i < N; i++) if ((pockets[i] === chosen) === win) idxs.push(i);
  const winIdx = idxs[rnd(idxs.length)];
  const data = framesCasino(player, pockets, winIdx);
  const head = `${L.casinoTitle} §r§7| ${L.casColors[color]} x${mult} | ${pct}%`;
  playAnim(player, { data, head, win, chance: pct }, () => finish(player, win, s.id, amt * mult, pct));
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
  const win = Math.random() * 100 < chance;
  playAnim(player, { rewardId, win, chance }, () => finish(player, win, rewardId, qty, chance));
}

function finish(player, win, rewardId, qty, chance) {
  busy.delete(player.id);
  if (!player.isValid) return;
  const L = tr(player);
  const sound = getSound(player);
  if (win) {
    giveItems(player, rewardId, qty);
    player.onScreenDisplay.setTitle(L.success, {
      subtitle: T("§f", nm(player, rewardId), ` x${qty}`),
      fadeInDuration: 5,
      stayDuration: 50,
      fadeOutDuration: 10
    });
    player.sendMessage(T(L.got, nm(player, rewardId), ` x${qty} (${L.chance} ${chance}%)`));
    if (sound) player.playSound("random.levelup");
  } else {
    player.onScreenDisplay.setTitle(L.fail, {
      subtitle: L.burned,
      fadeInDuration: 5,
      stayDuration: 40,
      fadeOutDuration: 10
    });
    player.sendMessage(`${L.lost}${chance}%)`);
    if (sound) player.playSound("random.break");
  }
}



const guiBusy = new Set();
const PENDING = "upg_pending";
const SPIN_SECONDS = 3.5;
const SPIN_OPEN_GRACE_MS = 450;
const SPIN_END_HOLD_MS = 250;
const waitTicks = (t) => new Promise((r) => system.runTimeout(r, t));
const invOf = (p) => p.getComponent("inventory")?.container;
const say = (p, t) => {
  try {
    p.sendMessage("§6[Upgrader] §r" + t);
  } catch (e) {}
};
const brief = (t) => (t.length > 26 ? t.slice(0, 25) + "…" : t);
const pct = (n) => (n * 100).toFixed(2) + "%";
const valueText = (v) => (v >= 1000000 ? (v / 1000000).toFixed(1) + "м" : String(Math.round(v * 100) / 100));
const EMPTY = "textures/upgrader_ui/empty";

function guiIcon(id) {
  if (ITEM_AUX[id] !== undefined) return "textures/upgrader_aux/" + ITEM_AUX[id];
  if (id === "upgrader:upgrader") return "textures/items/upgrader";
  return ICONS[id] || "textures/upgrader_ui/unknown";
}
function wearOf(item) {
  try {
    const d = item.getComponent("minecraft:durability");
    if (d && d.maxDurability > 0) return Math.max(0.05, 1 - d.damage / d.maxDurability);
  } catch (e) {}
  return 1;
}
function stakeValueOf(st) {
  return st.source ? valueOf(st.source.item.typeId) * st.amount * wearOf(st.source.item) : 0;
}
function oddsOf(st) {
  if (!st.source || !st.target) return undefined;
  const t = valueOf(st.target.id) * st.count;
  if (t <= 0) return 0.9;
  return Math.max(0.01, Math.min(0.9, stakeValueOf(st) / t));
}
function catalog() {
  return getRewards();
}

function hasRoom(c, slot, remainder, rewardId, count) {
  const maxAmount = new ItemStack(rewardId, 1).maxAmount;
  let room = 0;
  for (let i = 0; i < c.size; i++) {
    const s = i === slot ? remainder : c.getItem(i);
    if (!s) room += maxAmount;
    else if (s.typeId === rewardId) room += s.maxAmount - s.amount;
    if (room >= count) return true;
  }
  return false;
}

function commitSpin(p, st) {
  if (p.getDynamicProperty(PENDING)) {
    say(p, "Предыдущая попытка ещё не завершена.");
    return undefined;
  }
  const c = invOf(p);
  const { source, amount, target, count } = st;
  const cur = c?.getItem(source.slot);
  if (!cur || cur.typeId !== source.item.typeId || cur.amount < amount) {
    say(p, "Предмет в выбранном слоте изменился. Ставка не списана.");
    return undefined;
  }
  const remainder = cur.amount > amount ? cur.clone() : undefined;
  if (remainder) remainder.amount -= amount;
  if (!hasRoom(c, source.slot, remainder, target.id, count)) {
    say(p, "Освободите место в инвентаре для возможного выигрыша. Ставка не списана.");
    return undefined;
  }
  const odds = oddsOf(st);
  const won = Math.random() < odds;
  const boundary = Math.max(1, Math.min(35, Math.ceil(odds * 36)));
  const landing = won ? rnd(boundary) : boundary + rnd(36 - boundary);
  const pending = { won, targetId: target.id, count, odds, landing, sourceName: nameStr(p, cur.typeId), amount };
  p.setDynamicProperty(PENDING, JSON.stringify(pending));
  c.setItem(source.slot, remainder);
  return pending;
}

function finishPending(p) {
  const raw = p.getDynamicProperty(PENDING);
  if (typeof raw !== "string") return undefined;
  const a = JSON.parse(raw);
  p.setDynamicProperty(PENDING, undefined);
  if (a.won) giveItems(p, a.targetId, a.count);
  say(
    p,
    a.won
      ? `§aУСПЕХ! §r${nameStr(p, a.targetId)} ×${a.count}. Шанс ${pct(a.odds)}.`
      : `§cНЕУДАЧА. §rСтавка ${a.sourceName} ×${a.amount} потеряна. Шанс ${pct(a.odds)}.`
  );
  try {
    p.playSound(a.won ? "random.levelup" : "random.break");
  } catch (e) {}
  return a;
}

async function station(p, st, phase, attempt) {
  phase = phase || "main";
  const { source, target, amount, count } = st;
  const odds = oddsOf(st);
  const buttons = [
    "СТАВКА\n" + (source ? "Цена:" + valueText(stakeValueOf(st)) : "Выбрать"),
    "РЕЗУЛЬТАТ\n" + (target ? "Цена:" + valueText(valueOf(target.id) * count) : "Выбрать"),
    "× " + amount + " шт.",
    "× " + count + " шт.",
    phase === "result" ? "НОВЫЙ АПГРЕЙД" : "УЛУЧШИТЬ",
    "EXIT:×",
    "P2:x2", "P4:x4", "P8:x8", "P30:30%", "P50:50%", "P70:70%"
  ];
  const c = invOf(p);
  const invIcons = [];
  for (let i = 0; i < 36; i++) {
    const slot = i < 27 ? i + 9 : i - 27;
    const it = c?.getItem(slot);
    buttons.push("INV" + i + ":" + (it && it.amount > 1 ? it.amount : ""));
    invIcons.push(it ? guiIcon(it.typeId) : EMPTY);
  }
  const status = phase === "spin" ? "вращение..." : phase === "result" ? (attempt?.won ? "УСПЕХ!" : "НЕУДАЧА") : "шанс";
  buttons.push("PTR:" + status);
  const title = phase === "spin" ? "§0UG6S§r" : phase === "result" ? "§0UG6R§r" : "§0UG6M§r";
  const f = new ActionFormData().title(title).body(odds === undefined ? "—" : (odds * 100).toFixed(2));
  const icons = [
    source ? guiIcon(source.item.typeId) : "textures/upgrader_ui/plus",
    target ? guiIcon(target.id) : "textures/upgrader_ui/plus",
    undefined,
    undefined,
    "textures/upgrader_ui/wheel_" + Math.round((odds || 0) * 100),
    undefined,
    ...Array(6).fill(undefined),
    ...invIcons,
    "textures/upgrader_ui/" + (phase === "spin" ? "spin_" : "pointer_") + (attempt?.landing || 0)
  ];
  for (let i = 0; i < buttons.length; i++) f.button(buttons[i], icons[i] || EMPTY);
  const r = await f.show(p);
  if (r.canceled) return r.cancelationReason === "UserBusy" ? "busy" : undefined;
  return r.selection;
}

async function chooseInput(p) {
  const c = invOf(p);
  if (!c) return undefined;
  const items = [];
  for (let i = 0; i < 36; i++) {
    const slot = i < 27 ? i + 9 : i - 27;
    const it = c.getItem(slot);
    items.push(it && it.typeId !== "upgrader:upgrader" ? { slot, item: it.clone() } : undefined);
  }
  if (!items.some(Boolean)) {
    say(p, "В инвентаре нет подходящих предметов.");
    return undefined;
  }
  while (true) {
    const f = new ActionFormData().title("§0UG11I§r").body("Нажмите на предмет, затем введите количество");
    for (const e of items) f.button(e ? String(e.item.amount) : "", e ? guiIcon(e.item.typeId) : EMPTY);
    f.button("Назад", "textures/upgrader_ui/cancel");
    const r = await f.show(p);
    if (r.canceled || r.selection === 36) return undefined;
    if (items[r.selection]) return items[r.selection];
  }
}

async function chooseCount(p, title, max, current, itemName) {
  if (max <= 1) return 1;
  while (true) {
    const f = new ModalFormData().title("§0UG8Q§r" + title);
    const label = (itemName ? brief(itemName) + "\n" : "") + `Количество: 1—${max} · Сейчас: ${current}`;
    try {
      f.textField(label, "Введите число", { defaultValue: "" });
    } catch (e) {
      f.textField(label, "Введите число", "");
    }
    if (typeof f.submitButton === "function") f.submitButton("Выбрать");
    const r = await f.show(p);
    if (r.canceled) return undefined;
    const raw = String(r.formValues?.[0] || "").trim();
    const n = Number(raw);
    if (/^\d+$/.test(raw) && n >= 1 && n <= max) return n;
    say(p, `Нужно целое число от 1 до ${max}.`);
  }
}

async function chooseTarget(p, sourceId) {
  const PAGE_SIZE = 112;
  const unit = valueOf(sourceId);
  let page = 0;
  let query = "";
  let upOnly = true;
  while (true) {
    let list = catalog().filter((it) => !upOnly || (it[0] !== sourceId && it[2] > unit));
    if (query) list = list.filter((it) => matches(it, query));
    const pages = Math.max(1, Math.ceil(list.length / PAGE_SIZE));
    page = Math.min(page, pages - 1);
    const visible = list.slice(page * PAGE_SIZE, page * PAGE_SIZE + PAGE_SIZE);
    const searchLabel = query ? "Поиск: " + (query.length > 55 ? query.slice(0, 52) + "…" : query) : "Поиск предмета...";
    const buttons = [
      searchLabel,
      upOnly ? "Дороже ставки · показать все" : "Все предметы · только дороже",
      "Очистить поиск", "←", "→", "Назад"
    ];
    const icons = [
      "textures/upgrader_ui/search", "textures/upgrader_ui/filter", "textures/upgrader_ui/reset",
      "textures/upgrader_ui/previous", "textures/upgrader_ui/next", "textures/upgrader_ui/cancel"
    ];
    for (let i = 0; i < PAGE_SIZE; i++) {
      const it = visible[i];
      buttons.push(it ? `${nameStr(p, it[0])}\nСтоимость: ${valueText(it[2])}` : "");
      icons.push(it ? guiIcon(it[0]) : EMPTY);
    }
    const f = new ActionFormData().title("§0UG9C§r").body(`${list.length} предметов · ${page + 1}/${pages}`);
    for (let i = 0; i < buttons.length; i++) f.button(buttons[i], icons[i]);
    const r = await f.show(p);
    if (r.canceled || r.selection === 5) return undefined;
    const sel = r.selection;
    if (sel === 0) {
      const m = new ModalFormData().title("§0UG8Q§rПоиск предмета");
      try {
        m.textField("Русское название или ID", "Например: алмаз, элитры", { defaultValue: query });
      } catch (e) {
        m.textField("Русское название или ID", "Например: алмаз, элитры", query);
      }
      if (typeof m.submitButton === "function") m.submitButton("Найти");
      const mr = await m.show(p);
      if (!mr.canceled) {
        query = String(mr.formValues?.[0] || "").trim().slice(0, 100);
        upOnly = false;
        page = 0;
      }
      continue;
    }
    if (sel === 1) { upOnly = !upOnly; page = 0; continue; }
    if (sel === 2) { query = ""; page = 0; continue; }
    if (sel === 3) { page = Math.max(0, page - 1); continue; }
    if (sel === 4) { page = Math.min(pages - 1, page + 1); continue; }
    const chosen = visible[sel - 6];
    if (chosen) return { id: chosen[0], value: chosen[2] };
  }
}

function pickPreset(sourceId, desired) {
  const unit = valueOf(sourceId);
  let best;
  let bestErr = Infinity;
  for (const it of catalog()) {
    if (it[0] === sourceId || it[2] <= unit) continue;
    const cnt = Math.min(64, Math.max(1, Math.round(desired / it[2])));
    const err = Math.abs(it[2] * cnt - desired);
    if (err < bestErr) {
      best = { target: { id: it[0], value: it[2] }, count: cnt };
      bestErr = err;
    }
  }
  return best;
}

async function openGui(p) {
  if (guiBusy.has(p.id)) return;
  guiBusy.add(p.id);
  const st = { source: undefined, target: undefined, amount: 1, count: 1 };
  try {
    getRewards();
    if (p.getDynamicProperty(PENDING)) finishPending(p);
    let busyRetries = 0;
    while (true) {
      const action = await station(p, st);
      if (action === "busy") {
        if (++busyRetries > 20) return;
        await waitTicks(5);
        continue;
      }
      busyRetries = 0;
      if (action === undefined || action === 5) return;
      if (action === 0) {
        const chosen = await chooseInput(p);
        if (chosen) {
          st.source = chosen;
          st.amount = chosen.item.amount;
          const q = await chooseCount(p, "Количество ставки", chosen.item.amount, st.amount, nameStr(p, chosen.item.typeId));
          if (q) st.amount = q;
        }
        continue;
      }
      if (action === 1) {
        if (!st.source) { say(p, "Сначала выберите предмет ставки слева."); continue; }
        const chosen = await chooseTarget(p, st.source.item.typeId);
        if (chosen) {
          const q = await chooseCount(p, "Количество получения", 64, 1, nameStr(p, chosen.id));
          if (q !== undefined) { st.target = chosen; st.count = q; }
        }
        continue;
      }
      if (action === 2) {
        if (!st.source) { say(p, "Сначала выберите предмет ставки."); continue; }
        const q = await chooseCount(p, "Количество ставки", st.source.item.amount, st.amount, nameStr(p, st.source.item.typeId));
        if (q) st.amount = q;
        continue;
      }
      if (action === 3) {
        if (!st.target) { say(p, "Сначала выберите результат справа."); continue; }
        const q = await chooseCount(p, "Количество получения", 64, st.count, nameStr(p, st.target.id));
        if (q !== undefined) st.count = q;
        continue;
      }
      if (action >= 6 && action <= 11) {
        if (!st.source) { say(p, "Сначала выберите ставку."); continue; }
        const v = [2, 4, 8, 0.3, 0.5, 0.7][action - 6];
        const input = stakeValueOf(st);
        const wanted = action <= 8 ? input * v : input / v;
        const pick = pickPreset(st.source.item.typeId, wanted);
        if (pick) { st.target = pick.target; st.count = pick.count; }
        else say(p, "Подходящего результата в каталоге нет.");
        continue;
      }
      if (action >= 12 && action <= 47) {
        const i = action - 12;
        const slot = i < 27 ? i + 9 : i - 27;
        const it = invOf(p)?.getItem(slot);
        if (!it || it.typeId === "upgrader:upgrader") continue;
        st.source = { slot, item: it.clone() };
        st.amount = it.amount;
        continue;
      }
      if (action === 4) {
        if (!st.source || !st.target) { say(p, "Выберите оба предмета перед улучшением."); continue; }
        const pending = commitSpin(p, st);
        if (!pending) continue;
        await waitTicks(5);
        let spinOpen = true;
        const showSpin = async () => {
          for (let k = 0; k < 4; k++) {
            const r = await station(p, st, "spin", pending);
            if (r !== "busy") return;
            await waitTicks(5);
          }
        };
        const startedAt = Date.now();
        const spinForm = showSpin()
          .catch((e) => console.warn("[Upgrader spin] " + e))
          .finally(() => { spinOpen = false; });
        const deadline = startedAt + SPIN_OPEN_GRACE_MS + SPIN_SECONDS * 1000 + SPIN_END_HOLD_MS;
        await waitTicks(Math.ceil((deadline - startedAt) / 50));
        while (Date.now() < deadline) await waitTicks(1);
        if (spinOpen) {
          try { uiManager.closeAllForms(p); } catch (e) {}
        }
        await spinForm;
        const settled = finishPending(p);
        let resultAction;
        if (settled) {
          await waitTicks(5);
          for (let k = 0; k < 4; k++) {
            resultAction = await station(p, st, "result", settled);
            if (resultAction !== "busy") break;
            await waitTicks(5);
          }
        }
        if (resultAction === 4) {
          st.source = undefined;
          st.amount = 1;
          await waitTicks(3);
          continue;
        }
        return;
      }
    }
  } catch (e) {
    console.warn("[Upgrader] " + e);
    say(p, "§cОшибка: " + String(e) + (e && e.stack ? "\n" + String(e.stack).slice(0, 300) : ""));
  } finally {
    guiBusy.delete(p.id);
  }
}

world.afterEvents.playerSpawn.subscribe((e) => {
  system.runTimeout(() => {
    try { e.player.sendMessage("§a[Upgrader] скрипт GUI 1.0.9 загружен"); } catch (err) {}
  }, 60);
  system.runTimeout(() => {
    try { finishPending(e.player); } catch (err) { console.warn("[Upgrader recovery] " + err); }
  }, 5);
});
world.afterEvents.playerLeave.subscribe((e) => guiBusy.delete(e.playerId));
system.run(() => {
  for (const p of world.getAllPlayers()) {
    try { finishPending(p); } catch (err) {}
  }
});


const UPG_ID = "upgrader:upgrader";
const missing = new Map();
function ensureUpgrader(player, force) {
  try {
    if (!player.isValid) return;
    const hp = player.getComponent("health");
    if (hp && hp.currentValue <= 0) return;
    const inv = player.getComponent("inventory").container;
    let found = 0;
    for (let i = 0; i < inv.size; i++) {
      const it = inv.getItem(i);
      if (it && it.typeId === UPG_ID) {
        found += it.amount;
        if (found > 1 || it.amount > 1) {
          if (it.amount > 1) {
            it.amount = 1;
            inv.setItem(i, it);
            found = found - (found - 1);
          } else {
            inv.setItem(i, undefined);
            found--;
          }
        }
      }
    }
    try {
      const off = player.getComponent("equippable")?.getEquipment("Offhand");
      if (off && off.typeId === UPG_ID) found += 1;
    } catch (e) {}
    if (found > 0) {
      missing.set(player.id, 0);
      return;
    }
    const cnt = (missing.get(player.id) ?? 0) + 1;
    missing.set(player.id, cnt);
    if (!force && cnt < 3) return;
    missing.set(player.id, 0);
    const stack = new ItemStack(UPG_ID, 1);
    const first = inv.getItem(0);
    if (!first) {
      inv.setItem(0, stack);
      return;
    }
    for (let i = 1; i < inv.size; i++) {
      if (!inv.getItem(i)) {
        inv.setItem(i, first);
        inv.setItem(0, stack);
        return;
      }
    }
    inv.setItem(0, stack);
    player.dimension.spawnItem(first, player.location);
  } catch (e) {}
}

world.afterEvents.playerSpawn.subscribe((ev) => {
  system.runTimeout(() => ensureUpgrader(ev.player, true), 20);
});

system.runInterval(() => {
  for (const p of world.getAllPlayers()) ensureUpgrader(p, false);
}, 40);

world.afterEvents.entitySpawn.subscribe((ev) => {
  try {
    const e = ev.entity;
    if (e.typeId !== "minecraft:item") return;
    const st = e.getComponent("item")?.itemStack;
    if (st && st.typeId === UPG_ID) e.remove();
  } catch (err) {}
});
