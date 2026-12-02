export const SAVE_KEY = 'cyberbox_save';
export const TICK_RATE = 100; // ms

// -----------------------------------------------------------------------------
// DATABASES
// -----------------------------------------------------------------------------
export const DISTRICTS = {
    'kabuki': { name: 'KABUKI SLUMS', enemyStr: 5, enemyHp: 20 },
    'japantown': { name: 'JAPANTOWN', enemyStr: 10, enemyHp: 40 },
    'pacifica': { name: 'PACIFICA RUINS', enemyStr: 25, enemyHp: 80 },
    'corpo_plaza': { name: 'CORPO PLAZA', enemyStr: 50, enemyHp: 150 },
    'dogtown': { name: 'DOGTOWN', enemyStr: 75, enemyHp: 250 },
    'blackwall': { name: 'THE BLACKWALL', enemyStr: 120, enemyHp: 500 }
};

export const ITEMS_DB = {
    'ram_shard': { name: 'RAM Shard', type: 'consumable', cost: 25, effect: 'Restore +5 RAM', city: 'kabuki' },
    'copper_wire': { name: 'Copper Wire', type: 'junk', cost: 10, effect: 'None', city: 'kabuki' },
    'maxdoc_mk1': { name: 'MaxDoc Mk.I', type: 'consumable', cost: 300, effect: 'Restore +50 HP', city: 'kabuki' },
    'synth_blood': { name: 'Synth-Blood', type: 'consumable', cost: 80, effect: 'Restore +50 HP', city: 'japantown' },
    'emp_grenade': { name: 'EMP Grenade', type: 'consumable', cost: 150, effect: 'Stuns enemies', city: 'japantown' },
    'data_spike': { name: 'Data-Spike', type: 'weapon', cost: 500, effect: '+15 DMG', city: 'pacifica', val: 15 },
    'voodoo_deck': { name: 'VDB Deck Upgrade', type: 'consumable', cost: 1200, effect: 'Permanent +1 Base RAM', city: 'pacifica' },
    'monowire': { name: 'Monowire', type: 'weapon', cost: 2500, effect: '+30 DMG, Cleave', city: 'pacifica', val: 30 },
    'chrome_plating': { name: 'Subdermal Armor Mk.1', type: 'armor', cost: 2000, effect: '+5 Armor', city: 'corpo_plaza', val: 5 },
    'mantis_blades': { name: 'Mantis Blades', type: 'weapon', cost: 4000, effect: '+40 DMG', city: 'corpo_plaza', val: 40 },
    'sandevistan': { name: 'Sandevistan OS', type: 'cyberware', cost: 5000, effect: '+1 Extra Turn in Combat', city: 'corpo_plaza' },
    'gorilla_arms': { name: 'Gorilla Arms', type: 'weapon', cost: 8000, effect: '+60 DMG', city: 'dogtown', val: 60 },
    'militech_armor': { name: 'Militech Hardshell', type: 'armor', cost: 10000, effect: '+15 Armor', city: 'dogtown', val: 15 },
    'blackwall_daemon': { name: 'Blackwall Daemon', type: 'weapon', cost: 50000, effect: '+120 DMG', city: 'blackwall', val: 120 },
    'netrunner_suit': { name: 'Netrunner Exosuit', type: 'armor', cost: 35000, effect: '+25 Armor', city: 'blackwall', val: 25 },
    'encrypted_shard': { name: 'Encrypted Shard', type: 'consumable', cost: 10000, effect: 'Decrypts lore (Cost: 5 RAM)', city: 'kabuki' },
    'scav_plating': { name: 'Scavenger Scrap-Plating', type: 'armor', cost: 0, effect: '+8 Armor', city: 'none', val: 8 },
    'monowire_mk2': { name: 'Monowire Mk.II', type: 'weapon', cost: 0, effect: '+45 DMG', city: 'none', val: 45 },
    'core_ghost_fragment': { name: 'Core Ghost Fragment', type: 'junk', cost: 0, effect: 'Anomalous core data', city: 'none' },
    'sandevistan_spine': { name: 'Sandevistan Neural-Spine', type: 'cyberware', cost: 0, effect: 'Massive Speed & Crit', city: 'none' },
    'relic_blackwall_ice': { name: 'ICE-Breaker Blackwall', type: 'weapon', cost: 0, effect: '+50 True DMG', city: 'none', val: 50 }
};

export const MERC_DB = [
    { id: 'merc_tank', name: 'The Solo', role: 'Tank', sym: 'T', maxHp: 500, dmg: 10, cost: 15000, desc: 'Absorve dano. Move-se na direção do inimigo mais próximo.' },
    { id: 'merc_net', name: 'The Net-Support', role: 'Ranged', sym: 'N', maxHp: 100, dmg: 40, cost: 15000, desc: 'Dano à distância. Tenta manter 2 tiles de distância dos inimigos.' },
    { id: 'merc_edge', name: 'The Edgerunner', role: 'DPS', sym: 'E', maxHp: 250, dmg: 60, cost: 15000, desc: 'Dano alto. Move-se e ataca 2 vezes por turno aliado.' }
];

export const QUESTS_DB = [
    { id: 'q_k1', city: 'kabuki', title: 'Scavenge raw copper', fixer: 'Reggie', costRam: 1, durationTicks: 30, rewardBytes: 30, repReward: [{faction:'neonSyndicate', amount: 2}] },
    { id: 'q_k2', city: 'kabuki', title: 'Hack vending machine', fixer: 'Reggie', costRam: 2, durationTicks: 50, rewardBytes: 60, repReward: [{faction:'aegisCorp', amount: -2}] },
    { id: 'q_k3', city: 'kabuki', title: 'Steal local gang data', fixer: 'Reggie', costRam: 3, durationTicks: 80, rewardBytes: 120, repReward: [{faction:'neonSyndicate', amount: -5}, {faction:'aegisCorp', amount: 5}] },
    { id: 'q_k4', city: 'kabuki', title: 'Overload slum grid', fixer: 'Reggie', costRam: 4, durationTicks: 120, rewardBytes: 200, repReward: [{faction:'nullSec', amount: 5}] },
    { id: 'q_k5', city: 'kabuki', title: 'Breach border checkpoint', fixer: 'Reggie', costRam: 5, durationTicks: 200, rewardBytes: 400, unlocksDistrict: 'japantown', repReward: [{faction:'nullSec', amount: 10}, {faction:'aegisCorp', amount: -5}] },
    { id: 'q_j1', city: 'japantown', title: 'Intercept Tyger Claw comms', fixer: 'Wakako', costRam: 4, durationTicks: 100, rewardBytes: 350, repReward: [{faction:'neonSyndicate', amount: 5}] },
    { id: 'q_j2', city: 'japantown', title: 'Extract VIP data', fixer: 'Wakako', costRam: 6, durationTicks: 150, rewardBytes: 600, repReward: [{faction:'aegisCorp', amount: -10}, {faction:'neonSyndicate', amount: 10}] },
    { id: 'q_j3', city: 'japantown', title: 'Sabotage pachinko parlor', fixer: 'Wakako', costRam: 8, durationTicks: 200, rewardBytes: 900, repReward: [{faction:'neonSyndicate', amount: -10}] },
    { id: 'q_j4', city: 'japantown', title: 'Frame local politician', fixer: 'Wakako', costRam: 10, durationTicks: 250, rewardBytes: 1300, repReward: [{faction:'aegisCorp', amount: -15}] },
    { id: 'q_j5', city: 'japantown', title: 'Hack Maglev terminal', fixer: 'Wakako', costRam: 12, durationTicks: 300, rewardBytes: 2000, unlocksDistrict: 'pacifica', repReward: [{faction:'nullSec', amount: 15}] },
    { id: 'q_p1', city: 'pacifica', title: 'Breach Voodoo Boys subnet', fixer: 'Placide', costRam: 10, durationTicks: 200, rewardBytes: 1500, repReward: [{faction:'nullSec', amount: 10}] },
    { id: 'q_p2', city: 'pacifica', title: 'Recover downed drone tech', fixer: 'Placide', costRam: 12, durationTicks: 250, rewardBytes: 2000, repReward: [{faction:'aegisCorp', amount: 15}, {faction:'nullSec', amount: -5}] },
    { id: 'q_p3', city: 'pacifica', title: 'Spoof NetWatch agents', fixer: 'Placide', costRam: 15, durationTicks: 300, rewardBytes: 2800, repReward: [{faction:'nullSec', amount: 15}, {faction:'aegisCorp', amount: -10}] },
    { id: 'q_p4', city: 'pacifica', title: 'Steal combat daemon', fixer: 'Placide', costRam: 18, durationTicks: 400, rewardBytes: 4000, repReward: [{faction:'neonSyndicate', amount: 15}] },
    { id: 'q_p5', city: 'pacifica', title: 'Crack the Blackwall proxy', fixer: 'Placide', costRam: 22, durationTicks: 500, rewardBytes: 6500, unlocksDistrict: 'dogtown', repReward: [{faction:'nullSec', amount: 20}] },
    { id: 'q_c1', city: 'corpo_plaza', title: 'Infiltrate Arasaka mainframe', fixer: 'Mr. Blue Eyes', costRam: 20, durationTicks: 400, rewardBytes: 5000, rewardNT: 1, repReward: [{faction:'aegisCorp', amount: -20}, {faction:'nullSec', amount: 15}] },
    { id: 'q_c2', city: 'corpo_plaza', title: 'Assassinate Militech exec', fixer: 'Mr. Blue Eyes', costRam: 25, durationTicks: 500, rewardBytes: 8000, repReward: [{faction:'aegisCorp', amount: 10}] },
    { id: 'q_c3', city: 'corpo_plaza', title: 'Crash global stock market', fixer: 'Mr. Blue Eyes', costRam: 30, durationTicks: 600, rewardBytes: 15000, rewardNT: 1, repReward: [{faction:'aegisCorp', amount: -25}, {faction:'nullSec', amount: 20}] },
    { id: 'q_c4', city: 'corpo_plaza', title: 'Erase corporate identities', fixer: 'Mr. Blue Eyes', costRam: 35, durationTicks: 700, rewardBytes: 25000, repReward: [{faction:'aegisCorp', amount: -20}] },
    { id: 'q_c5', city: 'corpo_plaza', title: 'Upload Soulkiller virus', fixer: 'Mr. Blue Eyes', costRam: 40, durationTicks: 1000, rewardBytes: 100000, rewardNT: 2, unlocksDistrict: 'blackwall', repReward: [{faction:'nullSec', amount: 30}, {faction:'aegisCorp', amount: -30}] },
    // DOGTOWN - Combat Zone
    { id: 'q_d1', city: 'dogtown', title: 'Eliminate Barghest patrol', fixer: 'Kurt Hansen', costRam: 25, durationTicks: 400, rewardBytes: 12000, repReward: [{faction:'aegisCorp', amount: 10}] },
    { id: 'q_d2', city: 'dogtown', title: 'Hijack arms shipment', fixer: 'Kurt Hansen', costRam: 30, durationTicks: 500, rewardBytes: 20000, repReward: [{faction:'neonSyndicate', amount: 15}] },
    { id: 'q_d3', city: 'dogtown', title: 'Sabotage stadium defenses', fixer: 'Kurt Hansen', costRam: 35, durationTicks: 600, rewardBytes: 35000, repReward: [{faction:'nullSec', amount: 15}] },
    { id: 'q_d4', city: 'dogtown', title: 'Assassinate Colonel Hansen', fixer: 'Songbird', costRam: 40, durationTicks: 800, rewardBytes: 60000, repReward: [{faction:'aegisCorp', amount: 20}, {faction:'neonSyndicate', amount: 10}] },
    { id: 'q_d5', city: 'dogtown', title: 'Extract Songbird to orbit', fixer: 'Songbird', costRam: 45, durationTicks: 1000, rewardBytes: 120000, unlocksDistrict: 'corpo_plaza', repReward: [{faction:'nullSec', amount: 20}] },
    // BLACKWALL - Endgame Cyberspace
    { id: 'q_b1', city: 'blackwall', title: 'Breach the Blackwall firewall', fixer: 'Alt Cunningham', costRam: 40, durationTicks: 600, rewardBytes: 50000 },
    { id: 'q_b2', city: 'blackwall', title: 'Negotiate with rogue AIs', fixer: 'Alt Cunningham', costRam: 50, durationTicks: 800, rewardBytes: 80000 },
    { id: 'q_b3', city: 'blackwall', title: 'Corrupt NetWatch core', fixer: 'Alt Cunningham', costRam: 60, durationTicks: 1000, rewardBytes: 150000 },
    { id: 'q_b4', city: 'blackwall', title: 'Merge with the Net', fixer: 'Alt Cunningham', costRam: 75, durationTicks: 1500, rewardBytes: 300000 },
    { id: 'q_b5', city: 'blackwall', title: 'Become a digital god', fixer: 'Alt Cunningham', costRam: 100, durationTicks: 2000, rewardBytes: 1000000 }
];

export const ALIAS_PREFIXES = ['Ghost', 'Neon', 'Null', 'Byte', 'Razor', 'Glitch', 'Kuro', 'Shadow', 'Chrome', 'Cyber', 'Zero', 'Hex', 'Void', 'Static', 'Flux'];
export const ALIAS_SUFFIXES = ['Jack', 'Runner', 'Zero', 'Mancer', 'V', 'Wire', 'Spike', 'Dex', 'Hound', 'Burn', 'Shade', 'Fang', 'Crash', 'Edge', 'Phantom'];

export function generateAlias() {
    const pre = ALIAS_PREFIXES[Math.floor(Math.random() * ALIAS_PREFIXES.length)];
    const suf = ALIAS_SUFFIXES[Math.floor(Math.random() * ALIAS_SUFFIXES.length)];
    return `${pre}_${suf}`;
}

// -----------------------------------------------------------------------------
// STATE & INIT
// -----------------------------------------------------------------------------
export const defaultState = {
    alias: 'V_GUEST',
    playerClass: null,
    gender: null,
    isInitialized: false,
    bytes: 0,
    neuroTokens: 0,
    heat: 0,
    maxHeat: 100,
    isInvaded: false,
    daemons: 0,
    ramExpansions: 0,
    bonusRamBase: 0,
    currentHp: 20,
    currentRam: 4,
    hpRegenRate: 0,
    subdermalCount: 0,
    synthOrgansCount: 0,
    nanoBotCount: 0,
    hasSandevistan: false,
    hasKiroshi: false,
    hasTitanium: false,
    hasSynaptic: false,
    crackerBotCount: 0,
    startTime: Date.now(),
    unlockedDistricts: ['kabuki'],
    defeatedBosses: [],
    completedQuests: [],
    activeQuest: null,
    currentCity: 'kabuki',
    dataShards: [],
    inventory: [],
    equipment: { weapon: null, armor: null },
    unlocked: { upgrades: false, map: false, quests: false, market: false, ripperdoc: false, backup: true },
    uiState: { showMercs: false, showBBS: false, showArchive: false },
    inCombat: false,
    combatMap: [],
    combatEntities: [],
    reputation: { aegisCorp: 0, neonSyndicate: 0, nullSec: 0 },
    safehouseLevel: 1,
    hiredMercs: [],
    activeMerc: null,
    hasOverclock: false,
    hasApogee: false,
    hasEliteMercs: false,
    bbsReadPosts: [],
    hackedTowers: { kabuki: false, japantown: false, pacifica: false, corpo_plaza: false, dogtown: false },
    hasFirewall: false,
    prestigeLevel: 0,
    lastSaveTime: Date.now()
};

export const state = structuredClone(defaultState);

export function resetState(overrides = {}) {
    const fresh = structuredClone(defaultState);
    fresh.startTime = Date.now();
    fresh.lastSaveTime = Date.now();
    for (const key of Object.keys(state)) {
        delete state[key];
    }
    Object.assign(state, fresh, overrides);
}

// -----------------------------------------------------------------------------
// CORE MULTIPLIERS & STATS HELPERS
// -----------------------------------------------------------------------------
export function getCostMultiplier() {
    return state.playerClass === 'social' ? 0.8 : 1.0;
}

export function getRipperdocMultiplier() {
    return state.reputation.aegisCorp >= 50 ? 0.8 : 1.0;
}

export function getQuestRewardMultiplier() {
    return state.playerClass === 'social' ? 1.2 : 1.0;
}

export function getDaemonCostMultiplier() {
    return (state.playerClass === 'neuro' ? 0.9 : 1.0) * (state.reputation.nullSec >= 50 ? 0.8 : 1.0);
}

export function getPlayerDmg() {
    let dmg = 5 + (state.playerClass === 'body' ? 20 : 0);
    if (state.equipment.weapon && ITEMS_DB[state.equipment.weapon]) {
        let wDmg = ITEMS_DB[state.equipment.weapon].val || 0;
        if (state.reputation.neonSyndicate >= 50) wDmg = Math.floor(wDmg * 1.15);
        dmg += wDmg;
    }
    return dmg;
}

export function getPlayerArmor() {
    let arm = 0;
    if (state.equipment.armor && ITEMS_DB[state.equipment.armor]) {
        arm += ITEMS_DB[state.equipment.armor].val || 0;
    }
    if (state.hasTitanium) arm += 10;
    return arm;
}

export const costs = {
    daemon: (count) => Math.floor((10 * Math.pow(1.5, count)) * getDaemonCostMultiplier()),
    ram: (count) => Math.floor(50 * Math.pow(2, count)),
    crackerBot: (count) => Math.floor((2500 * Math.pow(1.5, count)) * getDaemonCostMultiplier()),
    subdermal: (count) => Math.floor(500 * Math.pow(1.5, count) * getRipperdocMultiplier()),
    synthOrgans: (count) => Math.floor(1500 * Math.pow(1.5, count) * getRipperdocMultiplier()),
    nanoBots: (count) => Math.floor(3000 * Math.pow(1.5, count) * getRipperdocMultiplier()),
    kiroshi: () => Math.floor(2000 * getRipperdocMultiplier()),
    titanium: () => Math.floor(3500 * getRipperdocMultiplier()),
    synaptic: () => Math.floor(4000 * getRipperdocMultiplier())
};

export function getIncomePerSec() {
    return ((state.daemons * 1) + (state.crackerBotCount * 1.0)) * (state.safehouseLevel >= 2 ? 1.05 : 1.0);
}

export function getMaxRam() {
    return 4 + (state.ramExpansions * 2) + state.bonusRamBase + (state.playerClass === 'neuro' ? 2 : 0) + (state.reputation.nullSec >= 50 ? 2 : 0);
}

export function getMaxHp() {
    return 20 + (state.playerClass === 'body' ? 50 : 0) + (state.subdermalCount * 25) + (state.synthOrgansCount * 50);
}

export function getRamRegenRate() {
    let base = state.playerClass === 'neuro' ? 0.22 : 0.2;
    if (state.hasOverclock) base *= 2;
    return base;
}

export function addHeat(amount) {
    const mult = state.hackedTowers && state.hackedTowers.kabuki ? 0.5 : 1.0;
    state.heat = Math.min(state.heat + (amount * mult), state.maxHeat);
}
