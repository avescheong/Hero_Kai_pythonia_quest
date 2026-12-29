import type { WorldDef } from '../types/game';
import { extendWorldsWithAct2 } from './act2Builder';

export function createWorlds(): WorldDef[] {
  const WORLDS: WorldDef[] = [
    // WORLD 1: SILENT VILLAGE (print())
    {
      id: 0, ch: 1, shortLabel: 'W1: Village', name: 'Silent Village',
      orbCell: [1, 2], orbIcon: '🎵', orbName: 'Voice Notes',
      groundStyle: 'grass', skyTop: '#38bdf8', skyBot: '#fef3c7',
      worldW: 2660, misty: true, hasPup: false, signText: 'VILLAGE →',
      stalls: [
        { x: 28, y: 470, kind: 'stall', sign: 'BAKERY' },
        { x: 1700, y: 430, kind: 'stall', sign: 'WELL SQ.' }
      ],
      trees: [[525, 470], [910, 440], [1565, 470], [1985, 430]],
      npcs: [
        { name: 'Barnaby', x: 126, y: 470, role: 'baker', quietMsg: '...', happyMsg: 'Fresh plant-based buns! 🥐' },
        { name: 'Lily', x: 1768, y: 430, role: 'girl', quietMsg: 'Find 3 Voice Notes!', happyMsg: 'Yay! Our village can sing! 🎵' }
      ],
      shrine: {
        x: 1965, y: 386, badge: '🎵 SPELL 1 • PRINT()', title: 'Wake the Golden Bridge!',
        desc: 'Arrange the code blocks so Kai says "Hello!" and stacks the Golden Bridge!',
        chips: [{ text: 'print(', kind: 'fn' }, { text: '"Hello!"', kind: 'str' }, { text: ')', kind: 'fn' }, { text: '"Zzz"', kind: 'str' }],
        answer: ['print(', '"Hello!"', ')'],
        successToast: '☀️ print("Hello!") — Mist lifted & Golden Bridge stacked!'
      },
      bridgeBlocks: [
        { x: 2085, y: 410, w: 96, h: 28, label: 'print(' },
        { x: 2205, y: 372, w: 96, h: 28, label: '"Hello!"' },
        { x: 2325, y: 334, w: 96, h: 28, label: 'PASS ✓' }
      ],
      flag: { x: 2515, y: 252 },
      platforms: [
        { x: 0, y: 470, w: 620, h: 170, type: 'ground' },
        { x: 190, y: 408, w: 105, h: 26, type: 'brick' },
        { x: 335, y: 350, w: 124, h: 28, type: 'awning' },
        { x: 485, y: 270, w: 135, h: 24, type: 'floating' },
        { x: 690, y: 440, w: 300, h: 190, type: 'ground' },
        { x: 760, y: 345, w: 120, h: 28, type: 'awning' },
        { x: 1045, y: 390, w: 145, h: 24, type: 'floating' },
        { x: 1240, y: 470, w: 410, h: 170, type: 'ground' },
        { x: 1315, y: 398, w: 110, h: 26, type: 'brick' },
        { x: 1460, y: 325, w: 125, h: 28, type: 'awning' },
        { x: 1690, y: 430, w: 360, h: 190, type: 'ground' },
        { x: 2445, y: 334, w: 215, h: 270, type: 'ground' }
      ],
      bopBlocks: [
        { x: 225, y: 292, reward: 'coins', label: '?' },
        { x: 865, y: 326, reward: 'bun', label: 'py' },
        { x: 1355, y: 282, reward: 'coins', label: '?' },
        { x: 1835, y: 316, reward: 'bun', label: 'py' }
      ],
      springs: [],
      chests: [{ x: 540, y: 232 }],
      checkpoints: [{ x: 1275, y: 416 }],
      puffs: [
        { x: 430, y: 420, minX: 310, maxX: 580 },
        { x: 810, y: 390, minX: 705, maxX: 950 },
        { x: 1430, y: 420, minX: 1280, maxX: 1610 },
        { x: 1850, y: 380, minX: 1760, maxX: 1920 }
      ],
      orbs: [{ x: 552, y: 215 }, { x: 1118, y: 342 }, { x: 1522, y: 220 }],
      coins: [[218,374],[252,374],[375,308],[412,308],[730,395],[815,260],[1080,350],[1155,350],[1350,362],[1390,362],[1520,270],[1785,380],[1895,380],[2130,362],[2250,324]],
      stars: [{ x: 400, y: 190 }, { x: 1522, y: 145 }, { x: 2253, y: 275 }]
    },

    // WORLD 2: LOOM FOREST (print(a, b))
    {
      id: 1, ch: 2, shortLabel: 'W2: Loom', name: 'Loom Forest',
      orbCell: [1, 3], orbIcon: '🧵', orbName: 'Silk Spools',
      groundStyle: 'moss', skyTop: '#0d9488', skyBot: '#ccfbf1',
      worldW: 2740, misty: false, hasPup: true, signText: 'LOOM →',
      stalls: [{ x: 28, y: 470, kind: 'stall', sign: 'LOOMA' }],
      trees: [[445, 470], [1285, 450], [1780, 460]],
      npcs: [
        { name: 'Grandma Looma', x: 132, y: 470, role: 'looma', quietMsg: 'Weave words with a comma!', happyMsg: 'A warm rainbow tapestry! 🌈' }
      ],
      shrine: {
        x: 2010, y: 366, badge: '🧵 SPELL 2 • PRINT(A, B)', title: 'Weave the Rainbow Ribbon Bridge!',
        desc: 'Join "Hello" and "Pythonia!" with a green comma (,) to weave the ribbon bridge!',
        chips: [{ text: 'print(', kind: 'fn' }, { text: '"Hello"', kind: 'str' }, { text: ',', kind: 'op' }, { text: '"Pythonia!"', kind: 'str' }, { text: ')', kind: 'fn' }],
        answer: ['print(', '"Hello"', ',', '"Pythonia!"', ')'],
        successToast: '🌈 print("Hello", "Pythonia!") — Rainbow Ribbon Bridge woven!'
      },
      bridgeBlocks: [
        { x: 2135, y: 392, w: 102, h: 26, ribbon: true, label: '"Hello"' },
        { x: 2260, y: 356, w: 102, h: 26, ribbon: true, label: ', weave' },
        { x: 2385, y: 320, w: 102, h: 26, ribbon: true, label: '"Pythonia!"' }
      ],
      flag: { x: 2585, y: 240 },
      platforms: [
        { x: 0, y: 470, w: 510, h: 170, type: 'ground' },
        { x: 210, y: 405, w: 105, h: 26, type: 'brick' },
        { x: 350, y: 350, w: 122, h: 26, type: 'ribbon' },
        { x: 565, y: 410, w: 145, h: 26, type: 'ribbon' },
        { x: 775, y: 345, w: 145, h: 26, type: 'ribbon' },
        { x: 985, y: 450, w: 375, h: 180, type: 'ground' },
        { x: 1105, y: 355, w: 135, h: 26, type: 'ribbon' },
        { x: 1425, y: 392, w: 145, h: 26, type: 'ribbon' },
        { x: 1630, y: 460, w: 200, h: 170, type: 'ground' },
        { x: 1875, y: 410, w: 235, h: 210, type: 'ground' },
        { x: 2515, y: 320, w: 225, h: 280, type: 'ground' }
      ],
      bopBlocks: [
        { x: 245, y: 289, reward: 'coins', label: '?' },
        { x: 1118, y: 336, reward: 'bun', label: 'py' },
        { x: 1705, y: 346, reward: 'coins', label: '?' }
      ],
      springs: [{ x: 1300, y: 410 }],
      chests: [{ x: 1665, y: 422 }],
      checkpoints: [{ x: 1030, y: 396 }],
      puffs: [
        { x: 350, y: 420, minX: 250, maxX: 470 },
        { x: 1170, y: 400, minX: 1030, maxX: 1265 },
        { x: 1700, y: 410, minX: 1645, maxX: 1795 },
        { x: 1930, y: 360, minX: 1885, maxX: 1985 }
      ],
      orbs: [{ x: 635, y: 270 }, { x: 1172, y: 240 }, { x: 1498, y: 270 }],
      coins: [[240,372],[275,372],[408,290],[610,335],[665,335],[845,270],[1080,410],[1215,410],[1470,320],[1530,320],[1730,412],[1930,360],[2180,342],[2305,306]],
      stars: [{ x: 845, y: 175 }, { x: 1172, y: 165 }, { x: 2310, y: 250 }]
    },

    // WORLD 3: IRON OUTPOST FORGE (variables =)
    {
      id: 2, ch: 3, shortLabel: 'W3: Forge', name: 'Iron Outpost Forge',
      orbCell: [1, 2], orbIcon: '⚙️', orbName: 'Forge Runes',
      groundStyle: 'grass', skyTop: '#0284c7', skyBot: '#fde68a',
      worldW: 2820, misty: false, hasPup: true, signText: 'FORGE →',
      stalls: [
        { x: 26, y: 470, kind: 'forge', sign: 'FORGE' },
        { x: 1210, y: 450, kind: 'forge', sign: 'ANVIL' }
      ],
      trees: [[485, 470], [1970, 420]],
      npcs: [
        { name: 'Blacksmith', x: 138, y: 470, role: 'blacksmith', quietMsg: 'Store values in a variable!', happyMsg: 'Fine variable craftsmanship! ⚙️' }
      ],
      shrine: {
        x: 2050, y: 376, badge: '⚙️ SPELL 3 • VARIABLES (=)', title: 'Forge a Variable Bridge!',
        desc: 'Store "gold" inside the variable metal using = to forge the bridge!',
        chips: [{ text: 'metal', kind: 'var' }, { text: '=', kind: 'op' }, { text: '"gold"', kind: 'str' }, { text: '123', kind: 'fn' }],
        answer: ['metal', '=', '"gold"'],
        successToast: '⚙️ metal = "gold" — Golden Forge Bridge forged!'
      },
      bridgeBlocks: [
        { x: 2180, y: 396, w: 98, h: 28, label: 'metal' },
        { x: 2305, y: 360, w: 98, h: 28, label: '= "gold"' },
        { x: 2430, y: 324, w: 98, h: 28, label: 'FORGED ✓' }
      ],
      flag: { x: 2645, y: 244 },
      platforms: [
        { x: 0, y: 470, w: 540, h: 170, type: 'ground' },
        { x: 195, y: 406, w: 108, h: 26, type: 'brick' },
        { x: 355, y: 345, w: 118, h: 26, type: 'wood' },
        { x: 590, y: 375, w: 116, h: 24, type: 'moving', ax: 590, bx: 790, ay: 375, by: 375, spd: 1.5 },
        { x: 960, y: 450, w: 390, h: 180, type: 'ground' },
        { x: 1060, y: 345, w: 120, h: 24, type: 'floating' },
        { x: 1410, y: 390, w: 116, h: 24, type: 'moving', ax: 1410, bx: 1580, ay: 390, by: 325, spd: 1.7 },
        { x: 1730, y: 420, w: 410, h: 200, type: 'ground' },
        { x: 1810, y: 335, w: 112, h: 26, type: 'brick' },
        { x: 2565, y: 324, w: 255, h: 280, type: 'ground' }
      ],
      bopBlocks: [
        { x: 230, y: 290, reward: 'coins', label: '?' },
        { x: 1100, y: 230, reward: 'bun', label: 'py' },
        { x: 1848, y: 222, reward: 'coins', label: '?' }
      ],
      springs: [{ x: 455, y: 430 }, { x: 1295, y: 410 }],
      updrafts: [{ x: 895, y: 220, w: 68, h: 250, color: 'rgba(226,232,240,0.32)', label: '▲ STEAM' }, { x: 1705, y: 210, w: 68, h: 250, color: 'rgba(226,232,240,0.32)', label: '▲ STEAM' }],
      chests: [{ x: 1098, y: 307 }, { x: 1945, y: 382 }],
      checkpoints: [{ x: 1005, y: 396 }],
      puffs: [
        { x: 340, y: 420, minX: 250, maxX: 430 },
        { x: 1140, y: 400, minX: 1040, maxX: 1265 },
        { x: 1860, y: 370, minX: 1755, maxX: 1995 }
      ],
      orbs: [{ x: 745, y: 285 }, { x: 1120, y: 175 }, { x: 1560, y: 240 }],
      coins: [[228,370],[268,370],[400,305],[665,325],[735,325],[1045,405],[1240,405],[1485,310],[1845,295],[1885,295],[2225,350],[2350,314]],
      stars: [{ x: 455, y: 205 }, { x: 1320, y: 190 }, { x: 2475, y: 265 }]
    },

    // WORLD 4: WHISPERING FOREST GROVE (input() — Name Your Pup!)
    {
      id: 3, ch: 4, shortLabel: 'W4: Grove', name: 'Whispering Grove',
      orbCell: [1, 3], orbIcon: '🌿', orbName: 'Whisper Leaves',
      groundStyle: 'moss', skyTop: '#047857', skyBot: '#fef9c3',
      worldW: 2840, misty: false, hasPup: true, signText: 'GROVE →',
      stalls: [{ x: 1120, y: 450, kind: 'crystal', sign: 'GLADE' }],
      trees: [[35, 470], [495, 470], [1035, 450], [1890, 420]],
      npcs: [
        { name: 'Forest Spirit', x: 140, y: 470, role: 'spirit', quietMsg: 'Use input() to name your pup!', happyMsg: 'What a kind name for your friend! ✨' }
      ],
      shrine: {
        x: 2065, y: 376, badge: '🌿 SPELL 4 • INPUT()', title: 'Name Your Golden Pup!',
        desc: 'Type a friendly name above, then build pup = input() to call your pup across the glade!',
        isPetNaming: true,
        chips: [{ text: 'pup', kind: 'var' }, { text: '=', kind: 'op' }, { text: 'input()', kind: 'fn' }, { text: '0', kind: 'str' }],
        answer: ['pup', '=', 'input()'],
        successToast: '🐶 pup = input() — Your pup loves their new name!'
      },
      bridgeBlocks: [
        { x: 2195, y: 396, w: 98, h: 26, ribbon: true, label: 'pup =' },
        { x: 2320, y: 360, w: 98, h: 26, ribbon: true, label: 'input()' },
        { x: 2445, y: 324, w: 98, h: 26, ribbon: true, label: 'FRIEND ✓' }
      ],
      flag: { x: 2665, y: 244 },
      platforms: [
        { x: 0, y: 470, w: 540, h: 170, type: 'ground' },
        { x: 200, y: 405, w: 108, h: 26, type: 'wood' },
        { x: 350, y: 342, w: 124, h: 26, type: 'ribbon' },
        { x: 560, y: 385, w: 120, h: 24, type: 'moving', ax: 560, bx: 750, ay: 385, by: 315, spd: 1.6 },
        { x: 935, y: 450, w: 420, h: 180, type: 'ground' },
        { x: 1030, y: 340, w: 130, h: 24, type: 'floating' },
        { x: 1415, y: 385, w: 128, h: 26, type: 'ribbon' },
        { x: 1595, y: 335, w: 116, h: 24, type: 'moving', ax: 1595, bx: 1715, ay: 335, by: 335, spd: 1.8 },
        { x: 1835, y: 420, w: 320, h: 200, type: 'ground' },
        { x: 2585, y: 324, w: 255, h: 280, type: 'ground' }
      ],
      bopBlocks: [
        { x: 235, y: 289, reward: 'coins', label: '?' },
        { x: 1220, y: 336, reward: 'bun', label: 'py' },
        { x: 1935, y: 306, reward: 'coins', label: '?' }
      ],
      springs: [{ x: 470, y: 430 }, { x: 1300, y: 410 }],
      plates: [{ x: 265, y: 460, bridge: { x: 560, y: 330, w: 140, h: 24, type: 'wood', label: 'PUP BRIDGE' } }],
      chests: [{ x: 1075, y: 302 }],
      checkpoints: [{ x: 980, y: 396 }],
      puffs: [
        { x: 350, y: 420, minX: 240, maxX: 445 },
        { x: 1140, y: 400, minX: 1035, maxX: 1270 },
        { x: 1920, y: 370, minX: 1855, maxX: 2020 }
      ],
      orbs: [{ x: 705, y: 245 }, { x: 1478, y: 285 }, { x: 1685, y: 240 }],
      coins: [[235,368],[275,368],[410,285],[640,305],[1065,405],[1245,405],[1460,335],[1505,335],[1655,285],[1940,375],[2240,348],[2365,312]],
      stars: [{ x: 470, y: 200 }, { x: 1300, y: 180 }, { x: 2490, y: 265 }]
    },

    // WORLD 5: GLASS CRYSTAL VALLEY (int / float / bool — Prism True/False Phase Blocks!)
    {
      id: 4, ch: 5, shortLabel: 'W5: Crystal', name: 'Glass Crystal Valley',
      twistHint: 'Bop Prism Switches to flip Blue (True) & Amber (False) ledges!',
      orbCell: [1, 2], orbIcon: '💎', orbName: 'Data Crystals',
      groundStyle: 'grass', skyTop: '#38bdf8', skyBot: '#e0f2fe',
      worldW: 2740, misty: false, hasPup: true, signText: 'PRISM →',
      stalls: [{ x: 35, y: 470, kind: 'crystal', sign: 'PRISM' }, { x: 1620, y: 440, kind: 'crystal', sign: 'SHARD' }],
      trees: [[540, 470], [1160, 460], [1920, 450]],
      npcs: [{ name: 'Crystal Keeper', x: 132, y: 470, role: 'crystal', quietMsg: 'Hit Prism Switches: True / False!', happyMsg: 'Every crystal data type shines! 💎' }],
      shrine: {
        x: 2050, y: 406, badge: '💎 SPELL 5 • BOOL & INT', title: 'Align the Prism Bridge!',
        desc: 'Set the crystal power to True so the Prism Bridge glows solid!',
        chips: [{ text: 'prism =', kind: 'var' }, { text: 'True', kind: 'op' }, { text: 'False', kind: 'str' }, { text: '0', kind: 'str' }],
        answer: ['prism =', 'True'],
        successToast: '💎 prism = True — Crystal Prism Bridge locked!'
      },
      bridgeBlocks: [
        { x: 2170, y: 416, w: 98, h: 28, label: 'int' },
        { x: 2284, y: 382, w: 102, h: 28, label: 'float' },
        { x: 2402, y: 348, w: 100, h: 28, label: 'True!' }
      ],
      flag: { x: 2560, y: 274 },
      platforms: [
        { x: 0, y: 470, w: 460, h: 120, type: 'ground' },
        { x: 510, y: 410, w: 120, h: 26, type: 'phase', phase: 'blue' },
        { x: 670, y: 345, w: 120, h: 26, type: 'phase', phase: 'amber' },
        { x: 830, y: 455, w: 280, h: 135, type: 'ground' },
        { x: 1145, y: 385, w: 120, h: 26, type: 'phase', phase: 'blue' },
        { x: 1305, y: 315, w: 120, h: 26, type: 'phase', phase: 'amber' },
        { x: 1465, y: 440, w: 320, h: 150, type: 'ground' },
        { x: 1820, y: 380, w: 120, h: 26, type: 'phase', phase: 'blue' },
        { x: 1965, y: 450, w: 195, h: 140, type: 'ground' },
        { x: 2520, y: 348, w: 220, h: 240, type: 'ground' }
      ],
      prismSwitches: [{ x: 410, y: 380 }, { x: 625, y: 315 }, { x: 1040, y: 370 }, { x: 1260, y: 285 }, { x: 1715, y: 355 }],
      bopBlocks: [{ x: 290, y: 340, reward: 'coins', label: '?' }, { x: 960, y: 320, reward: 'bun', label: 'py' }],
      springs: [{ x: 875, y: 415 }, { x: 1510, y: 400 }],
      chests: [{ x: 1335, y: 273 }],
      checkpoints: [{ x: 995, y: 399 }],
      puffs: [{ x: 900, y: 405, minX: 845, maxX: 1085 }, { x: 1560, y: 390, minX: 1485, maxX: 1750 }],
      orbs: [{ x: 570, y: 365 }, { x: 1205, y: 335 }, { x: 1880, y: 330 }],
      coins: [[220,420],[260,420],[550,365],[730,298],[910,360],[1190,340],[1365,268],[1590,390],[1860,335],[2230,360]],
      stars: [{ x: 730, y: 260 }, { x: 1365, y: 225 }, { x: 2580, y: 240 }]
    },

    // WORLD 6: GOLDEN BAKERY MARKET (+ - * / Math — Conveyor Ovens & Bouncy Dough Trampolines!)
    {
      id: 5, ch: 6, shortLabel: 'W6: Bakery', name: 'Golden Bakery Market',
      twistHint: 'Ride warm Conveyor Ovens & launch off Giant Bouncy Dough!',
      orbCell: [1, 2], orbIcon: '🥐', orbName: 'Recipe Scrolls',
      groundStyle: 'grass', skyTop: '#38bdf8', skyBot: '#fef3c7',
      worldW: 2760, misty: false, hasPup: true, signText: 'OVEN →',
      stalls: [{ x: 32, y: 470, kind: 'stall', sign: 'PASTRY' }, { x: 1450, y: 445, kind: 'stall', sign: 'DOUGH' }],
      trees: [[460, 470], [1080, 455], [1890, 445]],
      npcs: [{ name: 'Plant-Based Baker', x: 136, y: 470, role: 'pastry', quietMsg: 'Ride the conveyors & bounce the dough!', happyMsg: '3 + 2 = 5 warm buns for everyone! 🥐' }],
      shrine: {
        x: 2070, y: 401, badge: '🥐 SPELL 6 • PYTHON MATH', title: 'Balance the Bakery Recipe!',
        desc: 'Combine the math chips to bake 5 golden buns!',
        chips: [{ text: 'buns =', kind: 'var' }, { text: '3', kind: 'str' }, { text: '+', kind: 'op' }, { text: '2', kind: 'str' }, { text: '-', kind: 'op' }],
        answer: ['buns =', '3', '+', '2'],
        successToast: '🥐 buns = 3 + 2 (5!) — Golden Pastry Bridge baked!'
      },
      bridgeBlocks: [
        { x: 2190, y: 412, w: 94, h: 28, label: '3 + 2' },
        { x: 2300, y: 378, w: 94, h: 28, label: '== 5' },
        { x: 2410, y: 344, w: 96, h: 28, label: 'YUM! 🥐' }
      ],
      flag: { x: 2575, y: 270 },
      platforms: [
        { x: 0, y: 470, w: 410, h: 120, type: 'ground' },
        { x: 445, y: 425, w: 185, h: 26, type: 'conveyor', dir: 1, speed: 120 },
        { x: 675, y: 445, w: 115, h: 28, type: 'dough' },
        { x: 845, y: 310, w: 165, h: 26, type: 'conveyor', dir: 1, speed: 135 },
        { x: 1055, y: 455, w: 280, h: 135, type: 'ground' },
        { x: 1375, y: 430, w: 115, h: 28, type: 'dough' },
        { x: 1545, y: 300, w: 180, h: 26, type: 'conveyor', dir: -1, speed: 95 },
        { x: 1765, y: 390, w: 115, h: 28, type: 'dough' },
        { x: 1945, y: 445, w: 225, h: 145, type: 'ground' },
        { x: 2535, y: 344, w: 225, h: 246, type: 'ground' }
      ],
      bopBlocks: [{ x: 285, y: 345, reward: 'coins', label: '?' }, { x: 1185, y: 330, reward: 'bun', label: 'py' }],
      springs: [],
      chests: [{ x: 905, y: 268 }, { x: 1615, y: 258 }],
      checkpoints: [{ x: 1125, y: 401 }],
      puffs: [{ x: 1150, y: 405, minX: 1075, maxX: 1300 }, { x: 1995, y: 395, minX: 1960, maxX: 2110 }],
      orbs: [{ x: 730, y: 265 }, { x: 1430, y: 245 }, { x: 1820, y: 215 }],
      coins: [[220,420],[490,380],[560,380],[730,335],[900,260],[1140,405],[1240,405],[1430,315],[1620,250],[1820,275]],
      stars: [{ x: 730, y: 190 }, { x: 1430, y: 175 }, { x: 2595, y: 235 }]
    },

    // WORLD 7: TWIN-BRIDGE CROSSROADS (if / else — Split-Route High Sky-Bridge vs Low River-Bridge!)
    {
      id: 6, ch: 7, shortLabel: 'W7: Bridges', name: 'Twin-Bridge Crossroads',
      twistHint: 'Pick High Sky-Bridge (fast!) or Low River-Bridge (cozy!) with Prism levers!',
      orbCell: [1, 2], orbIcon: '🌉', orbName: 'Bridge Emblems',
      groundStyle: 'grass', skyTop: '#38bdf8', skyBot: '#fde68a',
      worldW: 2800, misty: false, hasPup: true, signText: 'HIGH / LOW',
      stalls: [{ x: 30, y: 470, kind: 'stall', sign: 'TOLL' }],
      trees: [[420, 470], [1160, 470], [1960, 455]],
      npcs: [{ name: 'Bridge Guardian', x: 130, y: 470, role: 'guardian', quietMsg: 'if high: Stars! else: Coins!', happyMsg: 'Both bridges lead home safely! 🌉' }],
      shrine: {
        x: 2110, y: 411, badge: '🌉 SPELL 7 • IF / ELSE', title: 'Open the Twin-Bridge Gate!',
        desc: 'Complete the if condition so the Twin-Bridge opens for travelers!',
        chips: [{ text: 'if', kind: 'fn' }, { text: 'kind:', kind: 'var' }, { text: 'open()', kind: 'op' }, { text: 'stop()', kind: 'str' }],
        answer: ['if', 'kind:', 'open()'],
        successToast: '🌉 if kind: open() — Twin-Bridge Golden Gate unlocked!'
      },
      bridgeBlocks: [
        { x: 2230, y: 418, w: 94, h: 28, label: 'if kind:' },
        { x: 2340, y: 384, w: 96, h: 28, label: 'open()' },
        { x: 2452, y: 350, w: 94, h: 28, label: 'else: 🌈' }
      ],
      flag: { x: 2610, y: 276 },
      platforms: [
        { x: 0, y: 470, w: 460, h: 120, type: 'ground' },
        { x: 520, y: 260, w: 220, h: 26, type: 'brick' },
        { x: 800, y: 220, w: 220, h: 26, type: 'phase', phase: 'blue' },
        { x: 1090, y: 240, w: 240, h: 26, type: 'brick' },
        { x: 1410, y: 220, w: 230, h: 26, type: 'conveyor', dir: 1, speed: 125 },
        { x: 1715, y: 250, w: 200, h: 26, type: 'brick' },
        { x: 520, y: 455, w: 290, h: 28, type: 'wood' },
        { x: 870, y: 465, w: 320, h: 125, type: 'ground' },
        { x: 1245, y: 445, w: 270, h: 28, type: 'wood' },
        { x: 1575, y: 455, w: 260, h: 28, type: 'phase', phase: 'amber' },
        { x: 1930, y: 455, w: 275, h: 135, type: 'ground' },
        { x: 2570, y: 350, w: 230, h: 240, type: 'ground' }
      ],
      prismSwitches: [{ x: 690, y: 210 }, { x: 1495, y: 405 }],
      springs: [{ x: 405, y: 430 }, { x: 1110, y: 425 }],
      bopBlocks: [{ x: 960, y: 345, reward: 'bun', label: 'py' }, { x: 1790, y: 150, reward: 'coins', label: '?' }],
      chests: [{ x: 1180, y: 198 }, { x: 1020, y: 423 }],
      checkpoints: [{ x: 930, y: 411 }],
      puffs: [{ x: 980, y: 415, minX: 890, maxX: 1150 }, { x: 1990, y: 405, minX: 1950, maxX: 2145 }],
      orbs: [{ x: 910, y: 170 }, { x: 1380, y: 395 }, { x: 1815, y: 200 }],
      coins: [[580,410],[640,410],[700,410],[580,215],[650,215],[1290,400],[1350,400],[1480,175],[1550,175],[1690,410]],
      stars: [{ x: 910, y: 130 }, { x: 1520, y: 140 }, { x: 2630, y: 240 }]
    },

    // WORLD 8: LANTERN SIGNAL TOWER (elif & == — Vertical Sky-Lantern Updraft Ascent!)
    {
      id: 7, ch: 8, shortLabel: 'W8: Tower', name: 'Lantern Signal Tower',
      twistHint: 'Ride glowing Wind Lantern Updrafts sky-high!',
      orbCell: [1, 3], orbIcon: '🏮', orbName: 'Sky Lanterns',
      groundStyle: 'moss', skyTop: '#38bdf8', skyBot: '#fdba74',
      worldW: 2660, misty: false, hasPup: true, signText: 'FLY UP ↑',
      stalls: [{ x: 35, y: 470, kind: 'stall', sign: 'LANTERN' }],
      trees: [[430, 470], [1160, 465], [1860, 455]],
      npcs: [{ name: 'Lantern Keeper', x: 130, y: 470, role: 'lantern', quietMsg: 'Ride the glowing Wind Lanterns!', happyMsg: 'Every elif lantern lit the sky! 🏮' }],
      shrine: {
        x: 1980, y: 411, badge: '🏮 SPELL 8 • ELIF', title: 'Light the Signal Lanterns!',
        desc: 'Pick the elif branch so the golden signal lantern rises!',
        chips: [{ text: 'elif', kind: 'fn' }, { text: 'sky ==', kind: 'var' }, { text: '"gold":', kind: 'str' }, { text: '"dark":', kind: 'str' }],
        answer: ['elif', 'sky ==', '"gold":'],
        successToast: '🏮 elif sky == "gold": — Signal Lantern Bridge lit!'
      },
      bridgeBlocks: [
        { x: 2100, y: 416, w: 94, h: 28, label: 'elif' },
        { x: 2210, y: 382, w: 98, h: 28, label: 'sky==' },
        { x: 2324, y: 348, w: 96, h: 28, label: '"gold"🏮' }
      ],
      flag: { x: 2495, y: 274 },
      platforms: [
        { x: 0, y: 470, w: 460, h: 120, type: 'ground' },
        { x: 560, y: 320, w: 150, h: 26, type: 'floating' },
        { x: 760, y: 210, w: 165, h: 26, type: 'floating' },
        { x: 1020, y: 465, w: 280, h: 125, type: 'ground' },
        { x: 1380, y: 315, w: 155, h: 26, type: 'floating' },
        { x: 1590, y: 205, w: 165, h: 26, type: 'floating' },
        { x: 1840, y: 455, w: 245, h: 135, type: 'ground' },
        { x: 2455, y: 348, w: 205, h: 242, type: 'ground' }
      ],
      updrafts: [
        { x: 465, y: 170, w: 82, h: 320, color: 'rgba(251,191,36,0.28)', label: '▲ GOLD WIND' },
        { x: 935, y: 150, w: 78, h: 320, color: 'rgba(56,189,248,0.28)', label: '▲ TEAL WIND' },
        { x: 1300, y: 160, w: 80, h: 320, color: 'rgba(251,113,133,0.28)', label: '▲ CORAL WIND' },
        { x: 1760, y: 160, w: 76, h: 310, color: 'rgba(251,191,36,0.28)', label: '▲ LIFT' }
      ],
      bopBlocks: [{ x: 270, y: 345, reward: 'coins', label: '?' }, { x: 1140, y: 345, reward: 'bun', label: 'py' }],
      springs: [],
      chests: [{ x: 820, y: 168 }, { x: 1650, y: 163 }],
      checkpoints: [{ x: 1080, y: 411 }],
      puffs: [{ x: 1110, y: 415, minX: 1040, maxX: 1265 }],
      orbs: [{ x: 635, y: 270 }, { x: 845, y: 155 }, { x: 1670, y: 155 }],
      coins: [[505,360],[505,280],[620,275],[970,320],[970,240],[1340,320],[1340,240],[1455,270],[1800,300]],
      stars: [{ x: 505, y: 185 }, { x: 1340, y: 175 }, { x: 2515, y: 240 }]
    },

    // WORLD 9: CLOCKWORK WINDMILLS (for loops — Spinning 3-Beat Windmill Orbit Platforms!)
    {
      id: 8, ch: 9, shortLabel: 'W9: Windmills', name: 'Clockwork Windmills',
      twistHint: 'Ride spinning Windmill Sails in a 3-beat loop!',
      orbCell: [1, 3], orbIcon: '⚙️', orbName: 'Brass Gears',
      groundStyle: 'grass', skyTop: '#38bdf8', skyBot: '#d9f99d',
      worldW: 2740, misty: false, hasPup: true, signText: 'SPIN →',
      stalls: [{ x: 35, y: 470, kind: 'forge', sign: 'MILL' }],
      trees: [[420, 470], [1160, 460], [1920, 450]],
      npcs: [{ name: 'Windmill Artisan', x: 134, y: 470, role: 'artisan', quietMsg: 'Ride the spinning windmill sails!', happyMsg: 'for i in range(3): smooth spinning! ⚙️' }],
      shrine: {
        x: 2045, y: 406, badge: '⚙️ SPELL 9 • FOR LOOPS', title: 'Spin the 3-Beat Bridge!',
        desc: 'Use a for loop to build 3 golden windmill planks at once!',
        chips: [{ text: 'for i in', kind: 'fn' }, { text: 'range(3):', kind: 'op' }, { text: 'build()', kind: 'var' }, { text: 'range(0):', kind: 'str' }],
        answer: ['for i in', 'range(3):', 'build()'],
        successToast: '⚙️ for i in range(3): build() — 3 Clockwork Planks spun!'
      },
      bridgeBlocks: [
        { x: 2165, y: 414, w: 94, h: 28, label: 'i = 0' },
        { x: 2275, y: 380, w: 94, h: 28, label: 'i = 1' },
        { x: 2385, y: 346, w: 96, h: 28, label: 'i = 2 ⚙️' }
      ],
      flag: { x: 2560, y: 272 },
      platforms: [
        { x: 0, y: 470, w: 430, h: 120, type: 'ground' },
        { x: 640, y: 340, w: 104, h: 24, type: 'orbit', cx: 640, cy: 345, rx: 135, ry: 95, ang: 0, spd: 1.05 },
        { x: 640, y: 340, w: 104, h: 24, type: 'orbit', cx: 640, cy: 345, rx: 135, ry: 95, ang: 2.09, spd: 1.05 },
        { x: 640, y: 340, w: 104, h: 24, type: 'orbit', cx: 640, cy: 345, rx: 135, ry: 95, ang: 4.18, spd: 1.05 },
        { x: 960, y: 460, w: 300, h: 130, type: 'ground' },
        { x: 1520, y: 330, w: 104, h: 24, type: 'orbit', cx: 1520, cy: 335, rx: 145, ry: 98, ang: 0, spd: -1.1 },
        { x: 1520, y: 330, w: 104, h: 24, type: 'orbit', cx: 1520, cy: 335, rx: 145, ry: 98, ang: 2.09, spd: -1.1 },
        { x: 1520, y: 330, w: 104, h: 24, type: 'orbit', cx: 1520, cy: 335, rx: 145, ry: 98, ang: 4.18, spd: -1.1 },
        { x: 1865, y: 450, w: 280, h: 140, type: 'ground' },
        { x: 2520, y: 346, w: 220, h: 244, type: 'ground' }
      ],
      bopBlocks: [{ x: 285, y: 345, reward: 'coins', label: '?' }, { x: 1110, y: 340, reward: 'bun', label: 'py' }],
      springs: [{ x: 380, y: 430 }, { x: 1200, y: 420 }],
      chests: [{ x: 1040, y: 418 }],
      checkpoints: [{ x: 1005, y: 406 }],
      puffs: [{ x: 1080, y: 410, minX: 985, maxX: 1210 }, { x: 1920, y: 400, minX: 1885, maxX: 2040 }],
      orbs: [{ x: 690, y: 215 }, { x: 1110, y: 270 }, { x: 1570, y: 205 }],
      coins: [[220,420],[550,300],[690,280],[810,340],[1030,410],[1430,290],[1570,270],[1690,330],[1940,400]],
      stars: [{ x: 690, y: 165 }, { x: 1570, y: 155 }, { x: 2580, y: 235 }]
    },

    // WORLD 10: STARLIGHT SUPPLY DEPOT (while & lists — Sky-Rail Conveyor Express!)
    {
      id: 9, ch: 10, shortLabel: 'W10: Depot', name: 'Starlight Supply Depot',
      twistHint: 'Zoom across Sky-Rail Conveyors & collect the Kindness List!',
      orbCell: [1, 2], orbIcon: '🌟', orbName: 'Supply Packs',
      groundStyle: 'citadel', skyTop: '#312e81', skyBot: '#f59e0b',
      worldW: 2820, misty: false, hasPup: true, signText: 'EXPRESS →',
      stalls: [{ x: 35, y: 470, kind: 'crystal', sign: 'DEPOT' }],
      trees: [[420, 470], [1220, 455], [1980, 450]],
      npcs: [{ name: 'Caravan Guide', x: 132, y: 470, role: 'caravan', quietMsg: 'Ride the Sky-Rail Express to the Citadel!', happyMsg: 'Supplies packed in a Python list! 🌟' }],
      shrine: {
        x: 2125, y: 406, badge: '🌟 SPELL 10 • LISTS', title: 'Pack the Kindness List!',
        desc: 'Put kindness items into a Python list [ ] to launch the Star Bridge!',
        chips: [{ text: 'bag =', kind: 'var' }, { text: '["bun",', kind: 'str' }, { text: '"song"]', kind: 'str' }, { text: 'empty', kind: 'op' }],
        answer: ['bag =', '["bun",', '"song"]'],
        successToast: '🌟 bag = ["bun", "song"] — Starlight Sky-Bridge ready!'
      },
      bridgeBlocks: [
        { x: 2245, y: 414, w: 94, h: 28, label: '["bun",' },
        { x: 2355, y: 380, w: 98, h: 28, label: '"song"]' },
        { x: 2469, y: 346, w: 96, h: 28, label: 'GO! 🌟' }
      ],
      flag: { x: 2635, y: 272 },
      platforms: [
        { x: 0, y: 470, w: 410, h: 120, type: 'ground' },
        { x: 445, y: 420, w: 220, h: 26, type: 'conveyor', dir: 1, speed: 155 },
        { x: 715, y: 350, w: 220, h: 26, type: 'conveyor', dir: 1, speed: 165 },
        { x: 985, y: 455, w: 295, h: 135, type: 'ground' },
        { x: 1320, y: 410, w: 195, h: 26, type: 'conveyor', dir: 1, speed: 155 },
        { x: 1560, y: 335, w: 120, h: 28, type: 'dough' },
        { x: 1735, y: 265, w: 210, h: 26, type: 'conveyor', dir: 1, speed: 145 },
        { x: 1995, y: 450, w: 230, h: 140, type: 'ground' },
        { x: 2595, y: 346, w: 225, h: 244, type: 'ground' }
      ],
      updrafts: [{ x: 925, y: 190, w: 60, h: 270, color: 'rgba(192,132,252,0.28)', label: '▲ STAR LIFT' }],
      bopBlocks: [{ x: 265, y: 345, reward: 'coins', label: '?' }, { x: 1120, y: 335, reward: 'bun', label: 'py' }],
      springs: [{ x: 1220, y: 415 }],
      chests: [{ x: 1815, y: 223 }],
      checkpoints: [{ x: 1050, y: 401 }],
      puffs: [{ x: 1090, y: 405, minX: 1010, maxX: 1245 }, { x: 2045, y: 400, minX: 2010, maxX: 2165 }],
      orbs: [{ x: 555, y: 365 }, { x: 825, y: 295 }, { x: 1840, y: 210 }],
      coins: [[490,375],[560,375],[620,375],[760,305],[830,305],[1375,365],[1445,365],[1620,230],[1790,220]],
      stars: [{ x: 825, y: 230 }, { x: 1620, y: 165 }, { x: 2655, y: 235 }]
    },

    // WORLD 11: CITADEL OF THE BUG KING (FINALE — Spell 11: def kindness()!)
    {
      id: 10, ch: 11, shortLabel: 'W11: Bug King', name: 'Citadel of the Bug King',
      twistHint: 'Ring all 3 Harmony Bells & cast if heart == "kind": to free Baby Mantis!',
      orbCell: [1, 2], orbIcon: '💎', orbName: 'Harmony Gems',
      groundStyle: 'citadel', skyTop: '#312e81', skyBot: '#fda4af',
      worldW: 2860, misty: true, hasPup: true, signText: 'CITADEL →',
      stalls: [
        { x: 936, y: 450, kind: 'crystal', sign: 'RUNE' },
        { x: 1860, y: 420, kind: 'crystal', sign: 'CORE' }
      ],
      trees: [[420, 470], [1260, 450]],
      npcs: [
        { name: 'The Bug King', x: 2560, y: 324, role: 'bugking', quietMsg: 'BZZT! My code is tangled!', happyMsg: 'Thank you, Kai! Peace is restored! ✨' },
        { name: 'Baby Praying Mantis', x: 2685, y: 324, role: 'mantis', quietMsg: 'Cast the 11th Spell!', happyMsg: 'Free at last! Kindness wins! 🌿' }
      ],
      shrine: {
        x: 2045, y: 376, badge: '💎 SPELL 11 • KINDNESS MASTER SPELL', title: 'Calm the Bug King & Free Mantis!',
        desc: 'Use your taught if + print() spell to turn the Bug King\'s static into golden sunrise!',
        chips: [{ text: 'if', kind: 'fn' }, { text: 'heart ==', kind: 'var' }, { text: '"kind":', kind: 'str' }, { text: 'print("Peace!")', kind: 'op' }, { text: 'crash()', kind: 'str' }],
        answer: ['if', 'heart ==', '"kind":', 'print("Peace!")'],
        successToast: '🌅 if heart == "kind": print("Peace!") — Golden harmony restores Pythonia!'
      },
      bridgeBlocks: [
        { x: 2175, y: 396, w: 98, h: 28, label: 'if' },
        { x: 2300, y: 360, w: 106, h: 28, label: 'kindness()' },
        { x: 2425, y: 324, w: 98, h: 28, label: 'PEACE ✓' }
      ],
      flag: { x: 2745, y: 244 },
      platforms: [
        { x: 0, y: 470, w: 500, h: 170, type: 'ground' },
        { x: 185, y: 406, w: 108, h: 26, type: 'brick' },
        { x: 335, y: 344, w: 120, h: 26, type: 'ribbon' },
        { x: 550, y: 380, w: 120, h: 24, type: 'moving', ax: 550, bx: 755, ay: 380, by: 320, spd: 1.8 },
        { x: 925, y: 450, w: 390, h: 180, type: 'ground' },
        { x: 1045, y: 338, w: 135, h: 24, type: 'floating' },
        { x: 1385, y: 375, w: 120, h: 24, type: 'moving', ax: 1385, bx: 1580, ay: 375, by: 375, spd: 1.9 },
        { x: 1765, y: 420, w: 365, h: 200, type: 'ground' },
        { x: 1850, y: 332, w: 112, h: 26, type: 'brick' },
        { x: 2530, y: 324, w: 330, h: 280, type: 'ground' }
      ],
      bopBlocks: [
        { x: 220, y: 290, reward: 'coins', label: '?' },
        { x: 1100, y: 224, reward: 'bun', label: 'py' },
        { x: 1885, y: 218, reward: 'bun', label: 'py' }
      ],
      springs: [{ x: 445, y: 430 }, { x: 1265, y: 410 }],
      bells: [{ x: 590, y: 280 }, { x: 1120, y: 250 }, { x: 1680, y: 270 }],
      chests: [{ x: 1085, y: 300 }, { x: 1960, y: 382 }],
      checkpoints: [{ x: 965, y: 396 }],
      puffs: [
        { x: 340, y: 420, minX: 240, maxX: 420 },
        { x: 1120, y: 400, minX: 1010, maxX: 1240 },
        { x: 1840, y: 370, minX: 1785, maxX: 2005 }
      ],
      orbs: [{ x: 715, y: 245 }, { x: 1110, y: 170 }, { x: 1525, y: 285 }],
      coins: [[220,370],[260,370],[395,288],[645,300],[1030,405],[1215,405],[1465,325],[1525,325],[1885,290],[2220,348],[2345,312]],
      stars: [{ x: 445, y: 195 }, { x: 1265, y: 180 }, { x: 2475, y: 260 }]
    }
  ];
  extendWorldsWithAct2(WORLDS);
  return WORLDS;
}
