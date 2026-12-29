import type {
  CampaignEntry,
  DifficultyMode,
  ShrineConfig,
  SyllabusMode,
  WorldDef,
  WorldMission,
  WorldPetEvent
} from '../types/game';

export const CAMPAIGN_11 = [
    { ch: 1,  worldIdx: 0,  title: 'Silent Village',        spell: 'print()',           npc: 'Barnaby & Lily' },
    { ch: 2,  worldIdx: 1,  title: 'Loom Forest',           spell: 'print(a, b)',       npc: 'Grandma Looma' },
    { ch: 3,  worldIdx: 2,  title: 'Iron Outpost Forge',    spell: 'variables (=)',     npc: 'Blacksmith' },
    { ch: 4,  worldIdx: 3,  title: 'Whispering Grove',      spell: 'input()',           npc: 'Forest Spirit & Pup' },
    { ch: 5,  worldIdx: 4,  title: 'Glass Crystal Valley',  spell: 'int / float / bool',npc: 'Crystal Keeper' },
    { ch: 6,  worldIdx: 5,  title: 'Golden Bakery Market',  spell: '+  -  *  / math',   npc: 'Plant-Based Baker' },
    { ch: 7,  worldIdx: 6,  title: 'Twin-Bridge Crossroads',spell: 'if / else',         npc: 'Bridge Guardian' },
    { ch: 8,  worldIdx: 7,  title: 'Lantern Signal Tower',  spell: 'elif & ==',         npc: 'Lantern Keeper' },
    { ch: 9,  worldIdx: 8,  title: 'Clockwork Windmills',   spell: 'for loops',         npc: 'Windmill Artisan' },
    { ch: 10, worldIdx: 9,  title: 'Starlight Depot',       spell: 'while & lists',     npc: 'Caravan Guide' },
    { ch: 11, worldIdx: 10, title: 'Bug King Citadel',      spell: 'if + print()',    npc: 'Bug King & Mantis' }
  ];

export const FOUNDATIONS_SHRINES = {
    8: {
      badge: '⚙️ SPELL 9 • COMPARE (>)', title: 'Spin the 3-Beat Bridge!',
      desc: 'Use if + > (greater than) so the windmill spins when wind is stronger than 3!',
      chips: [{ text: 'if', kind: 'fn' }, { text: 'wind > 3:', kind: 'var' }, { text: 'print("Spin!")', kind: 'op' }, { text: 'wind < 0:', kind: 'str' }],
      answer: ['if', 'wind > 3:', 'print("Spin!")'],
      successToast: '⚙️ if wind > 3: print("Spin!") — Clockwork Windmill Planks spun!'
    },
    9: {
      badge: '🌟 SPELL 10 • MATH & VARS', title: 'Load the Starlight Express!',
      desc: 'Add 4 + 6 inside the variable stars to power the Starlight Sky-Bridge!',
      chips: [{ text: 'stars =', kind: 'var' }, { text: '4', kind: 'str' }, { text: '+', kind: 'op' }, { text: '6', kind: 'str' }, { text: '-', kind: 'op' }],
      answer: ['stars =', '4', '+', '6'],
      successToast: '🌟 stars = 4 + 6 (10!) — Starlight Sky-Bridge ready!'
    }
  };
  const BUG_CHIPS = ['==', 'prnt(', 'print[', ';;', 'fals', 'elff'];

export const WORLD_MISSIONS = [
    { npc: 'Barnaby the Baker', icon: '🫐', short: 'Berries', title: 'Barnaby\'s Lost Meadow Berries', story: 'Oh! My 3 sweet Meadow Berry baskets bounced onto the high ledges while the village was quiet. Can you gather them for our plant-based feast?', rewardPower: 'magnet' },
    { npc: 'Grandma Looma',     icon: '🧵', short: 'Silk',    title: 'Grandma Looma\'s Golden Silk',   story: 'Three spools of sunshine silk drifted into the tree canopy! Bring them back so we can weave warm scarves for the forest critters.', rewardPower: 'feather' },
    { npc: 'Master Blacksmith', icon: '🪨', short: 'Ore',     title: 'Kindness Bell Chime-Stones',    story: 'I\'m forging wind chimes instead of weapons! Please gather 3 glowing Chime-Stones along the steam vents.', rewardPower: 'shield' },
    { npc: 'Forest Spirit',     icon: '🌸', short: 'Dew',     title: 'Dewdrop Blossoms for the Grove', story: 'Three Dewdrop Blossoms are waiting across the grove bridges. Gather them to wake the singing butterflies!', rewardPower: 'feather' },
    { npc: 'Crystal Keeper',    icon: '💎', short: 'Prisms',  title: 'Rainbow Prism Shards',          story: 'Three tiny Prism Shards slipped off the waterfall bridge. Collect them to make the whole Crystal Valley sparkle!', rewardPower: 'magnet' },
    { npc: 'Pastry Baker',      icon: '🥐', short: 'Buns',    title: 'Warm Golden Bun Baskets',       story: 'My delivery conveyor bounced 3 warm plant-based Bun Baskets into the sky! Catch them before they cool down!', rewardPower: 'shield' },
    { npc: 'Bridge Guardian',   icon: '🏮', short: 'Beacons', title: 'Traveler Path Beacons',         story: 'Three guiding beacons dimmed on the High & Low routes. Light them up so every traveler finds their way safely!', rewardPower: 'feather' },
    { npc: 'Lantern Keeper',    icon: '✨', short: 'Sparks',  title: 'Sky-Lantern Wish Sparks',       story: 'The wind carried 3 Wish Sparks above the pagodas! Ride the glowing updrafts to gather them for tonight\'s festival.', rewardPower: 'magnet' },
    { npc: 'Windmill Artisan',  icon: '🔔', short: 'Chimes',  title: 'Clockwork Brass Wind Chimes',   story: 'Three musical chimes flew off my spinning blades! Hop the 3-beat orbits to collect them and restore the town melody.', rewardPower: 'shield' },
    { npc: 'Caravan Guide',     icon: '📦', short: 'Parcels', title: 'Starlight Kindness Parcels',    story: 'Three gift parcels bounced off the Sky-Rail Express! Gather them so every village receives their starlight supplies.', rewardPower: 'feather' },
    { npc: 'Baby Mantis',       icon: '🌿', short: 'Petals',  title: 'Harmony Petals for the Citadel', story: 'Help me gather 3 glowing Harmony Petals! Together with the Harmony Bells, they will bring pure peace to the Bug King.', rewardPower: 'shield' }
  ];

export const WORLD_PET_EVENTS = [
    { type: 'parade', petKind: 'pet',       icon: '🐶', petName: 'String',      title: 'Meadow Coin Parade' },
    { type: 'rescue', petKind: 'toadstool', icon: '🍄', petName: 'Toadstool',   title: 'Canopy Bubble Rescue' },
    { type: 'race',   petKind: 'capy',      icon: '🦫', petName: 'Turbo Capy',  title: 'Forge Turbo Dash' },
    { type: 'rings',  petKind: 'ember',     icon: '🐉', petName: 'Ember',       title: 'Grove Sky-Ring Soar' },
    { type: 'parade', petKind: 'owl',       icon: '🦉', petName: 'Prism Owl',   title: 'Crystal Prism Trail' },
    { type: 'rescue', petKind: 'capy',      icon: '🦫', petName: 'Capybara',    title: 'Bakery Bubble Pop' },
    { type: 'race',   petKind: 'stag',      icon: '🦌', petName: 'Cloud Stag',  title: 'Twin-Bridge Leap Race' },
    { type: 'rings',  petKind: 'stag',      icon: '🦌', petName: 'Cloud Stag',  title: 'Signal Sky-Ring Leap' },
    { type: 'parade', petKind: 'pet',       icon: '⭐', petName: 'Cloud-Otter', title: 'Windmill Spark Parade' },
    { type: 'rescue', petKind: 'pet',       icon: '⭐', petName: 'Cloud-Otter', title: 'Starlight Bubble Rescue' },
    { type: 'rings',  petKind: 'ember',     icon: '🐉', petName: 'Ember',       title: 'Citadel Crown Flight' }
  ];

export function resolveActiveShrine(
  w: WorldDef,
  idx: number,
  syllabusMode: SyllabusMode,
  difficulty: DifficultyMode
): ShrineConfig {
  let base: ShrineConfig = (syllabusMode !== 'full' && (FOUNDATIONS_SHRINES as Record<number, Partial<ShrineConfig>>)[idx])
    ? { ...w.shrine, ...(FOUNDATIONS_SHRINES as Record<number, Partial<ShrineConfig>>)[idx] }
    : { ...w.shrine };
  if (difficulty === 'trickster' || difficulty === 'spicy') {
    const decoyTxt = BUG_CHIPS[idx % BUG_CHIPS.length];
    if (!base.chips.some(c => c.text === decoyTxt)) {
      base = {
        ...base,
        badge: (difficulty === 'spicy' ? '💀 ' : '😈 ') + base.badge,
        desc: base.desc + " (Watch out for the Bug King's sneaky typo chip!)",
        chips: [...base.chips, { text: decoyTxt, kind: 'str' }]
      };
    }
  }
  return base;
}

export type { CampaignEntry, WorldMission, WorldPetEvent };
