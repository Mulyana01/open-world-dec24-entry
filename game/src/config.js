// Emberfall Vale — world layout data: size, landmarks, roads, river, people,
// quests. Everything spatial lives here so render/world/main agree.
export const WORLD = { w: 3200, h: 2400 };

export const LANDMARKS = [
  { id: 'market',      name: 'Village Market',   x: 1050, y: 1180, icon: '🏪' },
  { id: 'clocktower',  name: 'Clock Tower',      x: 1195, y: 1045, icon: '🕰' },
  { id: 'windmill',    name: 'Windmill',         x: 1780, y: 745,  icon: '🌾' },
  { id: 'observatory', name: 'Observatory',      x: 2760, y: 420,  icon: '🔭' },
  { id: 'waterfall',   name: 'Ember Falls',      x: 560,  y: 315,  icon: '💧' },
  { id: 'lake',        name: 'Mirror Lake',      x: 640,  y: 1500, icon: '🏞' },
  { id: 'bridge',      name: 'Stone Bridge',     x: 1965, y: 1160, icon: '🌉' },
  { id: 'ruins',       name: 'Sunken Ruins',     x: 1520, y: 1780, icon: '🏛' },
  { id: 'harbour',     name: 'Emberfall Harbour',x: 2620, y: 2055, icon: '⚓' },
  { id: 'lighthouse',  name: 'Lighthouse',       x: 2985, y: 1965, icon: '🗼' },
];
export const landmark = (id) => LANDMARKS.find((l) => l.id === id);

// The river runs from Ember Falls in the north-west, past the windmill and
// under the Stone Bridge, down to the sea beside the harbour.
export const RIVER = [
  [560, 385], [745, 525], [1015, 650], [1325, 780], [1615, 930],
  [1875, 1095], [2050, 1330], [2220, 1600], [2395, 1875], [2515, 2145], [2555, 2400],
];
export const RIVER_HALF = 47;
export const LAKE = { x: 640, y: 1560, rx: 400, ry: 272 };
export const POOL = { x: 560, y: 405, rx: 155, ry: 92 };
// Three crossings: the Stone Bridge, a wooden bridge on the windmill road,
// and a low ford-bridge where the south road meets the harbour.
export const BRIDGES = [
  { x1: 1895, y1: 1025, x2: 2035, y2: 1295, half: 46, stone: true },
  { x1: 1592, y1: 882, x2: 1752, y2: 810, half: 42, stone: false },
  { x1: 2372, y1: 2018, x2: 2548, y2: 2046, half: 42, stone: false },
];
export const BRIDGE = BRIDGES[0];
export const shoreY = (x) => 2195 + Math.sin(x * 0.0038) * 26 + Math.sin(x * 0.011) * 8;

// Dirt roads joining every landmark; drawn wide with a pale worn centre.
export const ROADS = [
  // village -> windmill -> bridge -> harbour -> lighthouse (the main road)
  [[1050, 1180], [1330, 1025], [1585, 885], [1765, 805], [1895, 1025], [1965, 1160],
   [2145, 1425], [2375, 1725], [2555, 1980], [2620, 2055], [2815, 2025], [2965, 1985]],
  // village -> Ember Falls
  [[1050, 1180], [905, 905], [765, 645], [625, 445]],
  // village -> Mirror Lake shore -> ruins -> harbour (the south road)
  [[1050, 1245], [1105, 1500], [1300, 1685], [1520, 1765], [1900, 1905], [2275, 2005], [2560, 2050]],
  // windmill -> observatory hill
  [[1780, 760], [2145, 625], [2475, 505], [2715, 455]],
  // village lanes
  [[905, 1085], [1050, 1180], [1195, 1115]],
  [[960, 1330], [1050, 1180], [1130, 1305]],
];

export const HOUSES = [
  { x: 905, y: 1075, w: 118, h: 92, roof: '#b5543c', wall: '#f2e3c2' },
  { x: 1215, y: 1215, w: 112, h: 88, roof: '#7a5aa0', wall: '#efe6d4' },
  { x: 880, y: 1280, w: 118, h: 90, roof: '#3f7d8c', wall: '#f4ead2' },
  { x: 1160, y: 1345, w: 108, h: 86, roof: '#c07a35', wall: '#f0e0c0' },
  { x: 845, y: 1210, w: 104, h: 84, roof: '#8c4a5a', wall: '#f2e6ce' },
  { x: 1290, y: 1085, w: 100, h: 82, roof: '#4d7c4f', wall: '#eee2c8' },
  { x: 1015, y: 985, w: 110, h: 88, roof: '#a03d2d', wall: '#f4e8d0' },
  { x: 1335, y: 1290, w: 116, h: 90, roof: '#54688f', wall: '#ece0c6' },
  { x: 1705, y: 930, w: 118, h: 90, roof: '#b5543c', wall: '#f2e3c2' },   // farmhouse
  { x: 2485, y: 1975, w: 112, h: 88, roof: '#3f7d8c', wall: '#e9dcc0' },  // harbour hut
  { x: 2665, y: 540, w: 104, h: 82, roof: '#54688f', wall: '#e6dcc4' },   // observatory annex
];

export const NPCS = [
  { id: 'mira', name: 'Mira', role: 'Market Keeper', x: 958, y: 1172, color: '#2e8b7a', hair: '#4a2c17', hat: 'scarf', wander: 26,
    lines: ['Morning, Wren! The vale feels wide awake today.',
            'Fresh emberberries, warm bread, and gossip — all half price.',
            'Follow the golden dashes and you will never be lost.'] },
  { id: 'bram', name: 'Bram', role: 'Windmill Keeper', x: 1725, y: 845, color: '#b5772e', hair: '#d8d3c8', hat: 'cap', wander: 30,
    lines: ['Mind the sails, they turn even when the wind naps.',
            'Best flour in the vale, ground slow and proud.',
            'The cart road east crosses the Stone Bridge.'] },
  { id: 'fen', name: 'Old Fen', role: 'Lighthouse Keeper', x: 2925, y: 2025, color: '#54688f', hair: '#e8e4da', hat: 'cap', wander: 24,
    lines: ['A lit lamp keeps every boat brave.',
            'I have counted ten thousand waves. Give or take.',
            'Sail south and the whole sea is yours.'] },
  { id: 'sella', name: 'Sella', role: 'Star Watcher', x: 2705, y: 505, color: '#7a5aa0', hair: '#2c2135', hat: 'hood', wander: 22,
    lines: ['From this hill the whole vale fits in one glance.',
            'Ember crystals hum when the light goes amber.',
            'Press M sometime — my map is rather good.'] },
  { id: 'pip', name: 'Pip', role: 'Harbour Hand', x: 2575, y: 2015, color: '#c2543c', hair: '#33241a', hat: 'cap', wander: 34,
    lines: ['The little sailboat is yours whenever you need her.',
            'Press F by the boat and mind the gulls.',
            'Lighthouse point has the best sunset. Trust me.'] },
  { id: 'juno', name: 'Juno', role: 'Village Kid', x: 1145, y: 1255, color: '#d9a441', hair: '#5a3a1e', hat: 'none', wander: 70,
    lines: ['I hid a shiny stone by the ruins. Or did I?',
            'Race you to the clock tower! …later. I am busy.',
            'The waterfall makes rainbows if you squint.'] },
  { id: 'ada', name: 'Ada', role: 'Farmer', x: 1515, y: 715, color: '#6d9c4f', hair: '#7a4a22', hat: 'straw', wander: 55,
    lines: ['Wheat is taller than Juno this year.',
            'Cart is faster than boots on the main road.',
            'Rain tomorrow, says my knee.'] },
  { id: 'theo', name: 'Theo', role: 'Ruins Scholar', x: 1465, y: 1715, color: '#8c6d4f', hair: '#3a3a3a', hat: 'hood', wander: 28,
    lines: ['These columns are older than the village. Older than me, even.',
            'Ember crystals gather where old magic pooled.',
            'Six crystals, Wren. The vale will glow again.'] },
];

// Six ember crystals scattered across the vale (quest 3).
export const CRYSTALS = [
  { x: 715, y: 480 },   // below Ember Falls
  { x: 1525, y: 1655 }, // north of the Sunken Ruins
  { x: 1125, y: 1495 }, // Mirror Lake east shore
  { x: 2545, y: 565 },  // observatory path
  { x: 2055, y: 1515 }, // river east bank forest
  { x: 2855, y: 2155 }, // harbour beach
];

// The five-quest chain. `target` names a landmark or a person; main.js
// resolves the live position (crystals resolve to the nearest uncollected).
export const QUESTS = [
  { title: 'A Parcel for the Windmill', short: 'Deliver the parcel',
    text: 'Carry Mira\u2019s parcel east to Bram at the Windmill. Ride the horse cart (F) to go faster.',
    target: { npc: 'bram' }, action: 'Press E to deliver the parcel' },
  { title: 'Light the Lighthouse', short: 'Light the lighthouse',
    text: 'Cross the Stone Bridge and follow the coast road to the Lighthouse. Light its lamp for the evening boats.',
    target: { landmark: 'lighthouse' }, action: 'Press E to light the lamp' },
  { title: 'Six Ember Crystals', short: 'Gather ember crystals',
    text: 'Gather 6 ember crystals scattered across the vale — falls, ruins, lake shore, hill path, riverbank and beach.',
    target: { crystals: true }, action: null },
  { title: 'The Star Watcher', short: 'Meet Sella',
    text: 'Climb the north-east hill and show the crystals to Sella at the Observatory.',
    target: { npc: 'sella' }, action: 'Press E to show the crystals' },
  { title: 'Home to the Market', short: 'Return to Mira',
    text: 'Bring the good news home: return to Mira at the Village Market.',
    target: { npc: 'mira' }, action: 'Press E to finish the day' },
];

export const CART_HOME = { x: 1005, y: 1362, angle: -0.3 };
export const BOAT_HOME = { x: 2715, y: 2255, angle: -Math.PI / 2 };
export const PLAYER_HOME = { x: 1050, y: 1290 };
