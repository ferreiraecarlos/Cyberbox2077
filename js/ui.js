import {
    DISTRICTS,
    ITEMS_DB,
    MERC_DB,
    QUESTS_DB,
    state,
    resetState,
    generateAlias,
    costs,
    getCostMultiplier,
    getQuestRewardMultiplier,
    getIncomePerSec,
    getMaxRam,
    getMaxHp,
    addHeat
} from './state.js';
import {
    SHARD_DATABASE,
    bbsPosts,
    bootLines,
    revelationLines,
    getArchitectLines
} from './lore.js';
import {
    saveGame,
    clearStorage,
    setSuppressAutoSave,
    exportSaveBase64,
    importSaveBase64
} from './storage.js';

// -----------------------------------------------------------------------------
// DOM ELEMENTS
// -----------------------------------------------------------------------------
export const els = {
    charCreation: document.getElementById('char-creation'),
    bootText: document.getElementById('boot-text'),
    ccInputs: document.getElementById('cc-inputs'),
    ccAlias: document.getElementById('cc-alias'),
    btnReroll: document.getElementById('btn-reroll'),
    btnBootSystem: document.getElementById('btn-boot-system'),
    ccError: document.getElementById('cc-error'),
    mainLayout: document.getElementById('main-layout'),
    currentCity: document.getElementById('ui-current-city'),
    btnHelp: document.getElementById('btn-help'),
    helpModal: document.getElementById('help-modal'),
    btnCloseHelp: document.getElementById('btn-close-help'),
    btnSaveModal: document.getElementById('btn-save-modal'),
    saveModal: document.getElementById('save-modal'),
    saveModalFeedback: document.getElementById('save-modal-feedback'),
    exportSaveOutput: document.getElementById('export-save-output'),
    importSaveInput: document.getElementById('import-save-input'),
    truthModal: document.getElementById('truth-modal'),

    statAlias: document.getElementById('stat-alias'),
    statClass: document.getElementById('stat-class'),
    statHp: document.getElementById('stat-hp'),
    statMaxHp: document.getElementById('stat-max-hp'),
    statRam: document.getElementById('stat-ram'),
    statMaxRam: document.getElementById('stat-max-ram'),
    statCpu: document.getElementById('stat-cpu'),
    statHeat: document.getElementById('stat-heat'),

    bytes: document.getElementById('res-bytes'),
    nt: document.getElementById('res-nt'),
    resPrestige: document.getElementById('res-prestige'),
    rowPrestige: document.getElementById('row-prestige'),

    btnMine: document.getElementById('btn-mine'),
    btnDaemon: document.getElementById('btn-buy-daemon'),
    btnRam: document.getElementById('btn-buy-ram'),

    costDaemon: document.getElementById('cost-daemon'),
    costRam: document.getElementById('cost-ram'),

    upgradesPanel: document.getElementById('upgrades-panel'),
    mapPanel: document.getElementById('map-panel'),
    questsPanel: document.getElementById('quests-panel'),
    marketPanel: document.getElementById('market-panel'),
    archivePanel: document.getElementById('archive-panel'),
    combatPanel: document.getElementById('combat-panel'),
    backupPanel: document.getElementById('backup-panel'),

    mapCanvas: document.getElementById('ui-map-canvas'),
    travelButtons: document.getElementById('travel-buttons'),
    questList: document.getElementById('quest-list'),
    activeQuestPanel: document.getElementById('active-quest-panel'),
    questProgress: document.getElementById('ui-quest-progress'),
    marketList: document.getElementById('market-list'),
    deepwebList: document.getElementById('deepweb-list'),
    archiveList: document.getElementById('archive-list'),
    btnArchive: document.getElementById('btn-archive'),
    btnBBS: document.getElementById('btn-bbs'),
    bbsPanel: document.getElementById('bbs-panel'),
    bbsList: document.getElementById('bbs-list'),
    bbsContent: document.getElementById('bbs-content'),
    btnMercs: document.getElementById('btn-mercs'),
    mercPanel: document.getElementById('merc-panel'),
    mercList: document.getElementById('merc-list'),
    safehousePanel: document.getElementById('safehouse-panel'),
    btnUpgradeSafehouse: document.getElementById('btn-upgrade-safehouse'),
    vigilancePanel: document.getElementById('vigilance-panel'),
    vigLore: document.getElementById('vig-lore'),
    vigStrikes: document.getElementById('vig-strikes'),
    frequencyCanvas: document.getElementById('frequency-canvas'),
    btnVigilance: document.getElementById('btn-vigilance'),
    shLevel: document.getElementById('sh-level'),
    shDesc: document.getElementById('sh-desc'),
    shCost: document.getElementById('sh-cost'),
    repAegis: document.getElementById('rep-aegis'),
    repNeon: document.getElementById('rep-neon'),
    repNull: document.getElementById('rep-null'),
    combatCanvas: document.getElementById('ui-combat-canvas'),
    bossHp: document.getElementById('ui-boss-hp'),
    btnBoss: document.getElementById('btn-boss'),

    eqWeapon: document.getElementById('eq-weapon'),
    eqArmor: document.getElementById('eq-armor'),
    runnerBackpack: document.getElementById('runner-backpack'),

    logContainer: document.getElementById('log-container'),
    log: document.getElementById('log'),
    saveData: document.getElementById('save-data'),
    btnReset: document.getElementById('btn-reset'),
    btnIncursion: document.getElementById('btn-incursion'),

    ripperdocPanel: document.getElementById('ripperdoc-panel'),
    btnSubdermal: document.getElementById('btn-buy-subdermal'),
    btnSynthOrgans: document.getElementById('btn-buy-synthorgans'),
    btnNanoBots: document.getElementById('btn-buy-nanobots'),
    costSubdermal: document.getElementById('cost-subdermal'),
    costSynthOrgans: document.getElementById('cost-synthorgans'),
    costNanoBots: document.getElementById('cost-nanobots'),
    statHpRegen: document.getElementById('stat-hp-regen'),

    btnCrackerBot: document.getElementById('btn-buy-crackerbot'),
    costCrackerBot: document.getElementById('cost-crackerbot'),
    btnFirewall: document.getElementById('btn-buy-firewall'),
    btnKiroshi: document.getElementById('btn-buy-kiroshi'),
    costKiroshi: document.getElementById('cost-kiroshi'),
    btnTitanium: document.getElementById('btn-buy-titanium'),
    costTitanium: document.getElementById('cost-titanium'),
    btnSynaptic: document.getElementById('btn-buy-synaptic'),
    costSynaptic: document.getElementById('cost-synaptic'),

    heatRow: document.getElementById('heat-row'),
    invasionPanel: document.getElementById('invasion-panel'),
    btnCounterHack: document.getElementById('btn-counter-hack'),
    btnPullPlug: document.getElementById('btn-pull-plug')
};

// -----------------------------------------------------------------------------
// SCREEN EFFECTS & TERMINAL LOG
// -----------------------------------------------------------------------------
export function triggerScreenGlitch(durationMs) {
    document.body.classList.add('glitch-critical');
    setTimeout(() => {
        document.body.classList.remove('glitch-critical');
    }, durationMs);
}

export function logMessage(msg, type = 'event', isHtml = false) {
    if (!els.log) return;
    const entry = document.createElement('div');
    entry.className = `log-entry ${type}`;
    const now = new Date();
    const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`;
    if (isHtml) {
        entry.innerHTML = `[${timeStr}] ${msg}`;
    } else {
        entry.textContent = `[${timeStr}] ${msg}`;
    }
    els.log.appendChild(entry);
    els.log.scrollTop = els.log.scrollHeight;
}

// -----------------------------------------------------------------------------
// CHARACTER CREATION
// -----------------------------------------------------------------------------
let ccGender = null;
let ccClass = null;
let ccListenersBound = false;

function updateBootButton() {
    if (els.btnBootSystem) els.btnBootSystem.disabled = !(ccGender && ccClass);
    if (els.ccError) els.ccError.style.display = 'none';
}

export function initCharCreation() {
    if (els.ccInputs) els.ccInputs.classList.add('hidden');
    if (els.bootText) els.bootText.textContent = '';

    let currentLine = 0;
    let currentChar = 0;

    function typeWriter() {
        if (currentLine < bootLines.length) {
            if (currentChar < bootLines[currentLine].length) {
                if (els.bootText) els.bootText.textContent += bootLines[currentLine].charAt(currentChar);
                currentChar++;
                setTimeout(typeWriter, 15);
            } else {
                if (els.bootText) els.bootText.textContent += '\n';
                currentLine++;
                currentChar = 0;
                setTimeout(typeWriter, 100);
            }
        } else {
            if (els.ccInputs) els.ccInputs.classList.remove('hidden');
        }
    }

    typeWriter();

    const alias = generateAlias();
    if (els.ccAlias) els.ccAlias.textContent = alias;
    state.alias = alias;

    if (!ccListenersBound) {
        ccListenersBound = true;

        if (els.btnReroll) {
            els.btnReroll.addEventListener('click', () => {
                const newAlias = generateAlias();
                if (els.ccAlias) els.ccAlias.textContent = newAlias;
                state.alias = newAlias;
            });
        }

        document.querySelectorAll('.cc-gender-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                ccGender = btn.dataset.gender;
                document.querySelectorAll('.cc-gender-btn').forEach(b => b.style.borderColor = 'var(--text-dim)');
                btn.style.borderColor = '#0ff';
                updateBootButton();
            });
        });

        document.querySelectorAll('.cc-class-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                ccClass = btn.dataset.class;
                document.querySelectorAll('.cc-class-btn').forEach(b => b.style.borderColor = 'var(--text-dim)');
                btn.style.borderColor = '#ff0';
                updateBootButton();
            });
        });

        if (els.btnBootSystem) {
            els.btnBootSystem.addEventListener('click', () => {
                if (!ccGender || !ccClass) {
                    if (els.ccError) {
                        els.ccError.textContent = 'ERROR: Select gender and class before booting.';
                        els.ccError.style.display = 'block';
                    }
                    return;
                }
                state.gender = ccGender;
                state.playerClass = ccClass;
                state.isInitialized = true;
                state.currentHp = getMaxHp();
                state.currentRam = getMaxRam();
                if (els.charCreation) els.charCreation.classList.add('hidden');
                if (els.mainLayout) els.mainLayout.classList.remove('hidden');
                logMessage(`System calibrated. Profile: ${state.alias} [${ccClass.toUpperCase()}-HACKER].`, 'system');
                updateUI();
                renderAll();
            });
        }
    }
}

// -----------------------------------------------------------------------------
// WORLD, INVENTORY, SHOP & MERCENARY ACTIONS
// -----------------------------------------------------------------------------
export function travelTo(cityId) {
    if (state.unlockedDistricts.includes(cityId)) {
        state.currentCity = cityId;
        logMessage(`Traveling via fast-transit to ${DISTRICTS[cityId].name}...`, 'system');

        if (!state.dataShards) state.dataShards = [];
        if (cityId === 'japantown' && !state.dataShards.includes('m_japan')) {
            state.dataShards.push('m_japan');
            logMessage(`Japantown Subnet conectada. Os becos digitais sussurram sobre uma IA corrompida além da Blackwall.`, 'system');
        } else if (cityId === 'pacifica' && !state.dataShards.includes('m_pacifica')) {
            state.dataShards.push('m_pacifica');
            logMessage(`Ruínas de Pacifica alcançadas. Os Voodoo Boys deixaram rastros de um engrama antigo aqui.`, 'system');
        } else if (cityId === 'dogtown' && !state.dataShards.includes('m_dogtown')) {
            state.dataShards.push('m_dogtown');
            logMessage(`Dogtown: A jurisdição corporativa termina aqui. Tudo tem um preço de sangue.`, 'system');
        } else if (cityId === 'corpo_plaza' && !state.dataShards.includes('m_corpo')) {
            state.dataShards.push('m_corpo');
            logMessage(`Corpo Plaza: O coração das feras. O ICE aqui é letal, e os segredos são mais profundos que os cofres da Arasaka.`, 'system');
        }

        renderAll();
        updateUI();
    }
}

export function acceptQuest(questId) {
    const q = QUESTS_DB.find(item => item.id === questId);
    if (!q) return;
    if (state.activeQuest === null && state.currentRam >= q.costRam) {
        state.currentRam -= q.costRam;
        state.activeQuest = { id: q.id, progressTicks: 0, targetTicks: q.durationTicks };
        logMessage(`Contract accepted: ${q.title}. RAM utilized.`, 'event');
        updateUI();
    }
}

export function buyItem(itemId) {
    const itemDef = ITEMS_DB[itemId];
    if (!itemDef) return;
    const cost = Math.floor(itemDef.cost * getCostMultiplier());
    if (state.bytes >= cost) {
        if (itemId === 'sandevistan') {
            if (state.hasSandevistan) {
                logMessage(`Already installed: ${itemDef.name}`, 'warn');
                return;
            }
            state.bytes -= cost;
            state.hasSandevistan = true;
            logMessage(`Cyberware installed: [${itemDef.name}]. Extra combat turns activated.`, 'item');
        } else {
            state.bytes -= cost;
            const invItem = state.inventory.find(i => i.id === itemId);
            if (invItem) invItem.qty++;
            else state.inventory.push({ id: itemId, name: itemDef.name, type: itemDef.type, qty: 1 });
            logMessage(`Purchased [${itemDef.name}] for ${cost} $B.`, 'item');
        }
        renderInventory();
        updateUI();
    }
}

export function equipItem(itemId) {
    const itemDef = ITEMS_DB[itemId];
    if (!itemDef) return;
    if (itemDef.type === 'weapon' || itemDef.type === 'armor') {
        state.equipment[itemDef.type] = itemId;
        logMessage(`Equipped: ${itemDef.name}`, 'item');
        renderInventory();
        updateUI();
    }
}

export function useConsumable(itemId) {
    const itemDef = ITEMS_DB[itemId];
    const invItem = state.inventory.find(i => i.id === itemId);
    if (!itemDef || !invItem || invItem.qty <= 0) return;

    if (itemId === 'voodoo_deck') {
        state.bonusRamBase += 1;
        state.currentRam = Math.min(state.currentRam + 1, getMaxRam());
        logMessage(`Consumed [${itemDef.name}]: Permanent +1 Base RAM applied.`, 'item');
    } else if (itemId === 'ram_shard') {
        state.currentRam = Math.min(state.currentRam + 5, getMaxRam());
        logMessage(`Consumed [${itemDef.name}]: Restored 5 RAM.`, 'item');
    } else if (itemId === 'synth_blood' || itemId === 'maxdoc_mk1') {
        state.currentHp = Math.min(state.currentHp + 50, getMaxHp());
        logMessage(`Consumed [${itemDef.name}]: Restored 50 HP.`, 'item');
    } else if (itemId === 'encrypted_shard') {
        if (state.currentRam < 5) {
            logMessage(`[ERRO] RAM insuficiente para decodificar (Custo: 5).`, 'warn');
            return;
        }
        state.currentRam -= 5;
        if (!state.dataShards) state.dataShards = [];
        const availableShards = Object.keys(SHARD_DATABASE).filter(s => !state.dataShards.includes(s));
        if (availableShards.length === 0) {
            logMessage(`Shard corrompido ou arquivo duplicado. Nenhuma informação nova.`, 'warn');
        } else {
            const randomShard = availableShards[Math.floor(Math.random() * availableShards.length)];
            state.dataShards.push(randomShard);
            logMessage(`[DECRYPT SUCCESS] ${SHARD_DATABASE[randomShard]}`, 'event');
            if (state.uiState && state.uiState.showArchive) renderArchive();
        }
    } else if (itemId === 'emp_grenade') {
        if (state.inCombat && state.isBossFight && state.currentCity === 'dogtown') {
            logMessage(`[!] IMPLANTES BLINDADOS: O Cyber-Psycho resiste ao hack!`, 'combat');
        } else if (state.inCombat) {
            state.combatEntities.filter(e => e.type === 'enemy').forEach(e => { e.stunned = true; });
            logMessage(`Consumed [${itemDef.name}]: Enemies stunned for 1 turn!`, 'item');
        } else {
            logMessage(`Consumed [${itemDef.name}]: Wasted (not in combat).`, 'item');
        }
    } else {
        logMessage(`Consumed [${itemDef.name}]: ${itemDef.effect}`, 'item');
    }

    invItem.qty--;
    if (invItem.qty === 0) state.inventory = state.inventory.filter(i => i.id !== itemId);

    renderInventory();
    updateUI();
}

export function hireMerc(mercId) {
    const mercDef = MERC_DB.find(m => m.id === mercId);
    if (!mercDef) return;
    if (state.hiredMercs.some(m => m.id === mercId)) {
        logMessage(`Mercenary ${mercDef.name} already hired.`, 'warn');
        return;
    }
    if (state.bytes >= mercDef.cost) {
        state.bytes -= mercDef.cost;
        let hp = mercDef.maxHp;
        if (state.hackedTowers && state.hackedTowers.dogtown) hp = Math.floor(hp * 1.5);
        if (state.hasEliteMercs) hp *= 2;

        state.hiredMercs.push({
            id: mercDef.id,
            name: mercDef.name,
            class: mercDef.role,
            maxHp: hp,
            currentHp: hp,
            damage: state.hasEliteMercs ? mercDef.dmg * 2 : mercDef.dmg,
            symbol: mercDef.sym,
            status: 'ready'
        });
        logMessage(`Hired Mercenary: ${mercDef.name} [${mercDef.role}].`, 'item');
        renderMercs();
        updateUI();
    } else {
        logMessage(`Insufficient Bytes to hire ${mercDef.name}.`, 'warn');
    }
}

export function callMerc(mercId) {
    const merc = state.hiredMercs.find(m => m.id === mercId);
    if (!merc) return;
    if (merc.status !== 'ready') {
        logMessage(`${merc.name} is not ready for combat.`, 'warn');
        return;
    }
    state.activeMerc = mercId;
    logMessage(`Backup called: ${merc.name} will join you in the next incursion.`, 'system');
    renderMercs();
}

export function healMerc(mercId) {
    const merc = state.hiredMercs.find(m => m.id === mercId);
    if (!merc || merc.status === 'ready') return;
    const healCost = 1000;
    if (state.bytes >= healCost) {
        state.bytes -= healCost;
        merc.currentHp = merc.maxHp;
        merc.status = 'ready';
        logMessage(`Paid medical bills for ${merc.name}. They are back in action.`, 'system');
        renderMercs();
        updateUI();
    } else {
        logMessage(`Insufficient Bytes to pay medical bills.`, 'warn');
    }
}

export function buyRelic(relicId) {
    if (relicId === 'relic_overclock') {
        if (state.neuroTokens >= 5 && !state.hasOverclock) {
            state.neuroTokens -= 5;
            state.hasOverclock = true;
            logMessage(`[DEEP WEB] Neural-Link Overclock instalado. Regeneração de RAM dobrada!`, 'item');
        }
    } else if (relicId === 'relic_apogee') {
        if (state.neuroTokens >= 10 && !state.hasApogee) {
            state.neuroTokens -= 10;
            state.hasApogee = true;
            logMessage(`[DEEP WEB] Relíquia Apogee instalada. Time-Stop ativado em incursões!`, 'item');
        }
    } else if (relicId === 'relic_blackwall_ice') {
        if (state.neuroTokens >= 15 && !state.inventory.find(i => i.id === 'relic_blackwall_ice')) {
            state.neuroTokens -= 15;
            state.inventory.push({ id: 'relic_blackwall_ice', name: 'ICE-Breaker Blackwall', type: 'weapon', val: 50, qty: 1 });
            logMessage(`[DEEP WEB] ICE-Breaker Blackwall adquirido. Dano verdadeiro desbloqueado.`, 'item');
            renderInventory();
        }
    } else if (relicId === 'relic_elite_merc') {
        if (state.neuroTokens >= 8 && !state.hasEliteMercs) {
            state.neuroTokens -= 8;
            state.hasEliteMercs = true;
            state.hiredMercs.forEach(m => {
                const def = MERC_DB.find(db => db.id === m.id);
                if (def) {
                    m.maxHp = def.maxHp * 2;
                    m.damage = def.dmg * 2;
                    m.currentHp = m.maxHp;
                    m.status = 'ready';
                }
            });
            logMessage(`[DEEP WEB] Engrama Elite aplicado. Todos os mercenários foram revividos e seus atributos dobraram!`, 'item');
            renderMercs();
        }
    }
    updateUI();
}

export function upgradeSafehouse() {
    let cost = 0;
    if (state.safehouseLevel === 1) cost = 5000;
    else if (state.safehouseLevel === 2) cost = 20000;
    else if (state.safehouseLevel === 3) cost = 100000;

    if (cost > 0 && state.bytes >= cost) {
        state.bytes -= cost;
        state.safehouseLevel++;
        logMessage(`Safehouse upgraded to Level ${state.safehouseLevel}.`, 'item');
        updateUI();
    }
}

export function readBBSPost() {
    if (state.currentRam < 1) {
        logMessage(`[!] RAM Insuficiente para decodificar roteamento BBS.`, 'warn');
        return;
    }

    const available = bbsPosts.filter(p => !p.req || state.unlockedDistricts.includes(p.req));
    let unread = available.filter(p => !state.bbsReadPosts.includes(p.id));

    if (unread.length === 0) {
        state.bbsReadPosts = [];
        unread = available;
        if (els.bbsContent) {
            els.bbsContent.innerHTML += `<div style="margin-top:10px; color:#f0f; font-weight:bold;">// ARQUIVO REINICIADO //</div>`;
        }
    }

    state.currentRam -= 1;
    updateUI();

    const post = unread[Math.floor(Math.random() * unread.length)];
    state.bbsReadPosts.push(post.id);

    const tempDiv = document.createElement('div');
    tempDiv.style.marginTop = '10px';
    tempDiv.style.borderTop = '1px dashed #333';
    tempDiv.style.paddingTop = '5px';
    tempDiv.innerHTML = `<span class="glitch-text" style="color:#0ff;">[ DESCRIPTOGRAFANDO PACOTES... ]</span>`;
    if (els.bbsContent) els.bbsContent.appendChild(tempDiv);

    if (els.bbsList) els.bbsList.scrollTop = els.bbsList.scrollHeight;

    setTimeout(() => {
        tempDiv.innerHTML = `<span class="bbs-author" style="color:#ff00ff; font-weight:bold;">>> @${post.author}:</span> <span class="bbs-text" style="color:#ccc;">${post.text}</span>`;
        if (els.bbsList) els.bbsList.scrollTop = els.bbsList.scrollHeight;
    }, 300);
}

// -----------------------------------------------------------------------------
// MINING, UPGRADES, RIPPERDOC & INVASION
// -----------------------------------------------------------------------------
let invasionTimer = null;
let counterHackClicks = 0;

export function triggerInvasion() {
    state.isInvaded = true;
    if (els.log) els.log.innerHTML = '';
    logMessage(`
      ___
    / _ \\
  | |/ \\| |
   \\_\\_/_/
WARNING: NETWATCH TRACE COMPLETE.
ICE BREACH IMMINENT.
`, 'warn');

    counterHackClicks = 0;
    triggerScreenGlitch(800);
    updateUI();

    const waitTime = state.hackedTowers && state.hackedTowers.pacifica ? 15000 : 10000;
    invasionTimer = setTimeout(() => {
        if (state.isInvaded) {
            const penalty = state.hackedTowers && state.hackedTowers.pacifica ? 0.85 : 0.5;
            state.bytes = Math.floor(state.bytes * penalty);
            state.heat = 0;
            state.isInvaded = false;
            const pStr = penalty === 0.85 ? '15%' : '50%';
            logMessage(`FLATLINED by NetWatch. Lost ${pStr} of your Bytes.`, 'warn');
            updateUI();
        }
    }, waitTime);
}

export function counterHack() {
    if (!state.isInvaded) return;
    if (state.currentRam >= 2) {
        state.currentRam -= 2;
        counterHackClicks++;
        logMessage(`Counter-Hack progress: ${counterHackClicks}/5`, 'system');

        if (counterHackClicks >= 5) {
            clearTimeout(invasionTimer);
            state.isInvaded = false;
            state.heat = 0;
            state.bytes += 1000;
            state.neuroTokens += 1;
            logMessage(`INVASION DEFEATED. Gained 1000 $B and 1 Neuro-Token.`, 'event');
        }
        updateUI();
    } else {
        logMessage(`Not enough RAM to Counter-Hack!`, 'warn');
    }
}

export function pullPlug() {
    if (!state.isInvaded) return;
    clearTimeout(invasionTimer);
    state.isInvaded = false;
    state.heat = 0;
    state.bytes = Math.floor(state.bytes * 0.7);
    logMessage(`PULLED THE PLUG. Escaped but lost 30% of your Bytes.`, 'event');
    updateUI();
}

export function mineData() {
    if (state.isInvaded) return;
    state.bytes += 1;
    addHeat(1);
    checkUnlocks();
    updateUI();
    if (state.heat >= state.maxHeat && !state.isInvaded && state.safehouseLevel < 4) {
        triggerInvasion();
    }
}

export function buyDaemon() {
    const cost = costs.daemon(state.daemons);
    if (state.bytes >= cost) {
        state.bytes -= cost;
        state.daemons++;
        updateUI();
    }
}

export function buyRam() {
    const cost = costs.ram(state.ramExpansions);
    if (state.bytes >= cost) {
        state.bytes -= cost;
        state.ramExpansions++;
        state.currentRam = Math.min(state.currentRam + 2, getMaxRam());
        updateUI();
    }
}

export function buyCrackerBot() {
    const cost = costs.crackerBot(state.crackerBotCount);
    if (state.bytes >= cost) {
        state.bytes -= cost;
        state.crackerBotCount++;
        logMessage(`Cr4ck3rB0T conectado à rede. Taxa de extração passiva aumentada.`, 'system');
        updateUI();
    }
}

export function buyFirewall() {
    const cost = 25000;
    if (state.bytes >= cost && !state.hasFirewall) {
        state.bytes -= cost;
        state.hasFirewall = true;
        logMessage(`[!] FIREWALL BLACK-ICE INSTALADO. Defesa ativa online.`, 'item');
        updateUI();
    }
}

export function buySubdermal() {
    const cost = costs.subdermal(state.subdermalCount);
    if (state.bytes >= cost) {
        state.bytes -= cost;
        state.subdermalCount++;
        state.currentHp = Math.min(state.currentHp + 25, getMaxHp());
        logMessage(`Malha de carbono subdérmica instalada. Vitalidade máxima +25.`, 'item');
        updateUI();
    }
}

export function buySynthOrgans() {
    const cost = costs.synthOrgans(state.synthOrgansCount);
    if (state.bytes >= cost) {
        state.bytes -= cost;
        state.synthOrgansCount++;
        state.currentHp = Math.min(state.currentHp + 50, getMaxHp());
        logMessage(`Órgãos sintéticos implantados. Vitalidade máxima +50.`, 'item');
        updateUI();
    }
}

export function buyNanoBots() {
    const cost = costs.nanoBots(state.nanoBotCount);
    if (state.bytes >= cost) {
        state.bytes -= cost;
        state.nanoBotCount++;
        state.hpRegenRate += 1.0;
        logMessage(`Nanobôs sanguíneos ativados. Regeneração +1.0 HP/s.`, 'item');
        updateUI();
    }
}

export function buyKiroshi() {
    const cost = costs.kiroshi();
    if (state.bytes >= cost && !state.hasKiroshi) {
        state.bytes -= cost;
        state.hasKiroshi = true;
        logMessage(`Ópticas Kiroshi Mk.II instaladas. Interface de combate melhorada.`, 'item');
        updateUI();
    }
}

export function buyTitanium() {
    const cost = costs.titanium();
    if (state.bytes >= cost && !state.hasTitanium) {
        state.bytes -= cost;
        state.hasTitanium = true;
        logMessage(`Esqueleto de Titânio implantado. Armadura física +10.`, 'item');
        triggerScreenGlitch(400);
        updateUI();
    }
}

export function buySynaptic() {
    const cost = costs.synaptic();
    if (state.bytes >= cost && !state.hasSynaptic) {
        state.bytes -= cost;
        state.hasSynaptic = true;
        logMessage(`Acelerador Sináptico instalado. Iniciativa de combate ativada (First Strike).`, 'item');
        triggerScreenGlitch(500);
        updateUI();
    }
}

export function triggerIActopusEvent() {
    if (state.inCombat || state.isInvaded || state.activeQuest) return;

    const d8 = Math.floor(Math.random() * 8) + 1;
    triggerScreenGlitch(800);
    logMessage(`[ ⚠ ANOMALIA DETECTADA: I.ACTOPUS CONECTADO. ROLANDO HEURÍSTICA... RESULTADO: ${d8} ]`, 'octopus');

    setTimeout(() => {
        if (d8 <= 4) {
            if (state.hasFirewall) {
                state.currentRam = Math.floor(state.currentRam * 0.5);
                logMessage(`[ 🛡 FIREWALL BLACK-ICE ATIVADO: Os tentáculos da I.Actopus foram bloqueados parcialmente. Perda de dados evitada. ]`, 'system');
            } else {
                const lost = Math.floor(state.bytes * 0.2);
                state.bytes = Math.max(0, state.bytes - lost);
                state.currentRam = 0;
                logMessage(`[!] OS 8 TENTÁCULOS DRENAM SEU SISTEMA. A I.Actopus considerou seu deck fraco e se alimentou de você. (-${lost} $B, - RAM)`, 'octopus');
            }
        } else {
            const gain = Math.floor(state.bytes * 0.25) + 500;
            state.bytes += gain;
            state.currentRam = getMaxRam();
            logMessage(`[+] SIMBIOSE ALCANÇADA. A I.Actopus conectou-se à sua mente e despejou dados corporativos roubados antes de sumir! (+${gain} $B, RAM Restaurada)`, 'octopus');
        }
        updateUI();
    }, 1500);
}

// -----------------------------------------------------------------------------
// BACKUP / ENGRAM & SAVE MODAL UI ACTIONS
// -----------------------------------------------------------------------------
function showSaveModalFeedback(message, isError = false) {
    if (!els.saveModalFeedback) return;
    els.saveModalFeedback.classList.remove('hidden');
    els.saveModalFeedback.style.borderColor = isError ? '#f00' : '#0f0';
    els.saveModalFeedback.style.color = isError ? '#ff4444' : '#0f0';
    els.saveModalFeedback.textContent = message;
}

export function openSaveModal() {
    if (!els.saveModal) return;
    if (els.saveModalFeedback) {
        els.saveModalFeedback.classList.add('hidden');
        els.saveModalFeedback.textContent = '';
    }
    if (els.importSaveInput) {
        els.importSaveInput.style.borderColor = 'var(--text-dim)';
    }
    els.saveModal.classList.remove('hidden');
}

export function closeSaveModal() {
    if (els.saveModal) els.saveModal.classList.add('hidden');
}

export function navigateToPanel(panelId) {
    if (!panelId) return;
    const panel = document.getElementById(panelId);
    if (!panel || panel.classList.contains('hidden')) {
        logMessage('[!] Módulo indisponível ou bloqueado no momento.', 'warn');
        return;
    }
    panel.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

export function handleExportSaveModal() {
    try {
        const encoded = exportSaveBase64(state);
        if (els.exportSaveOutput) {
            els.exportSaveOutput.value = encoded;
            els.exportSaveOutput.focus();
            els.exportSaveOutput.select();
        }
        if (els.saveData) els.saveData.value = encoded;

        if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
            navigator.clipboard.writeText(encoded)
                .then(() => {
                    showSaveModalFeedback('[✓] Save exportado em Base64 e copiado para a área de transferência!', false);
                })
                .catch(() => {
                    showSaveModalFeedback('[✓] Save Base64 gerado! Use Ctrl+C no campo selecionado acima.', false);
                });
        } else {
            showSaveModalFeedback('[✓] Save Base64 gerado! Use Ctrl+C no campo selecionado acima.', false);
        }
        logMessage('Engram exported to Base64 buffer.', 'system');
    } catch (e) {
        showSaveModalFeedback('[✖ ERRO] Falha ao exportar os dados do save.', true);
        logMessage('ERROR exporting engram.', 'warn');
    }
}

export function handleImportSaveModal() {
    const raw = els.importSaveInput ? els.importSaveInput.value : '';
    try {
        importSaveBase64(raw);
        if (els.importSaveInput) els.importSaveInput.style.borderColor = '#0f0';
        showSaveModalFeedback('[✓] Save validado e importado! Reiniciando o sistema...', false);
        logMessage('Engram imported successfully. Rebooting...', 'system');
        setTimeout(() => location.reload(), 600);
    } catch (e) {
        if (els.importSaveInput) els.importSaveInput.style.borderColor = '#f00';
        triggerScreenGlitch(250);
        showSaveModalFeedback(`[✖ ERRO DE IMPORTAÇÃO] ${e.message}`, true);
        logMessage(`ERROR importing save: ${e.message}`, 'warn');
    }
}

export function handleExportEngram() {
    try {
        const encoded = exportSaveBase64(state);
        if (els.saveData) els.saveData.value = encoded;
        if (els.exportSaveOutput) els.exportSaveOutput.value = encoded;
        if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
            navigator.clipboard.writeText(encoded).catch(() => {});
        }
        logMessage('Engram exported to buffer.', 'system');
    } catch (e) {
        logMessage('ERROR exporting engram.', 'warn');
    }
}

export function handleImportEngram() {
    const encoded = els.saveData ? els.saveData.value.trim() : '';
    try {
        importSaveBase64(encoded);
        logMessage('Engram imported successfully. Rebooting...', 'system');
        setTimeout(() => location.reload(), 600);
    } catch (e) {
        triggerScreenGlitch(250);
        logMessage(`ERROR: ${e.message}`, 'warn');
    }
}

export function handleHardReset() {
    const firstConfirm = confirm('AVISO CRÍTICO [1/2]: Isso apagará TODOS os dados locais salvos (localStorage). Deseja continuar?');
    if (!firstConfirm) return;

    const secondConfirm = confirm('CONFIRMAÇÃO FINAL [2/2]: Tem certeza absoluta? Todo progresso não exportado será perdido permanentemente!');
    if (secondConfirm) {
        clearStorage();
        location.reload();
    }
}

// -----------------------------------------------------------------------------
// RENDERING & DOM UPDATES
// -----------------------------------------------------------------------------
export function renderInventory() {
    if (!els.runnerBackpack) return;
    els.runnerBackpack.innerHTML = '';
    if (els.eqWeapon) {
        els.eqWeapon.textContent = (state.equipment.weapon && ITEMS_DB[state.equipment.weapon])
            ? `[ ${ITEMS_DB[state.equipment.weapon].name} ]`
            : '[ None ]';
    }
    if (els.eqArmor) {
        els.eqArmor.textContent = (state.equipment.armor && ITEMS_DB[state.equipment.armor])
            ? `[ ${ITEMS_DB[state.equipment.armor].name} ]`
            : '[ None ]';
    }

    if (state.inventory.length === 0) {
        els.runnerBackpack.innerHTML = '<div style="color:var(--text-dim)">Backpack is empty.</div>';
        return;
    }

    state.inventory.forEach(invItem => {
        const row = document.createElement('div');
        row.className = 'stat-row';
        row.style.display = 'flex';
        row.style.justifyContent = 'space-between';
        row.style.alignItems = 'center';
        row.style.borderBottom = '1px dashed var(--text-dim)';
        row.style.padding = '4px 0';

        let label = `${invItem.name} (x${invItem.qty})`;
        let actions = '';

        if (invItem.type === 'consumable') {
            const dis = (state.inventoryBlocked && state.inventoryBlocked > 0) ? 'disabled' : '';
            actions = `<button class="inline-btn" ${dis} data-action="use-consumable" data-item-id="${invItem.id}">USE</button>`;
        } else if (invItem.type === 'weapon' || invItem.type === 'armor') {
            const isEq = state.equipment[invItem.type] === invItem.id;
            if (!isEq) {
                actions = `<button class="inline-btn" data-action="equip-item" data-item-id="${invItem.id}">EQUIP</button>`;
            } else {
                label = `[E] ` + label;
            }
        }

        row.innerHTML = `<span>${label}</span> <span>${actions}</span>`;
        els.runnerBackpack.appendChild(row);
    });
}

export function updateVigilanceButton() {
    const btnVig = els.btnVigilance || document.getElementById('btn-vigilance');
    if (!btnVig) return;
    if (state.currentCity === 'blackwall') {
        btnVig.style.display = 'none';
        return;
    }
    btnVig.style.display = 'block';
    if (state.hackedTowers && state.hackedTowers[state.currentCity]) {
        btnVig.textContent = '[ VIGILANT BREAKER: ONLINE ]';
        btnVig.style.borderColor = '#0f0';
        btnVig.style.color = '#0f0';
        btnVig.style.textShadow = '0 0 5px #0f0';
    } else {
        btnVig.textContent = '[ VIGILANT BREAKER: OFFLINE ]';
        btnVig.style.borderColor = '#ff00ff';
        btnVig.style.color = '#ff00ff';
        btnVig.style.textShadow = '0 0 5px #ff00ff';
    }
}

export function renderMap() {
    if (!els.mapCanvas || !els.travelButtons) return;
    let mapStr = `
+--------------------------------------+
|                                      |
|  [ KABUKI SLUMS ]                    |
|         |                            |
|         +-----[ JAPANTOWN ]          |
|                    |                 |
|                    |                 |
|            [ CORPO PLAZA ]           |
|                    |                 |
|                    +--[ BLACKWALL ]  |
|                    |                 |
|             [ PACIFICA ]             |
|                    |                 |
|                    +--[ DOGTOWN ]    |
|                                      |
+--------------------------------------+`;

    const districtMap = {
        'kabuki': 'KABUKI SLUMS',
        'japantown': 'JAPANTOWN',
        'corpo_plaza': 'CORPO PLAZA',
        'pacifica': 'PACIFICA',
        'dogtown': 'DOGTOWN',
        'blackwall': 'BLACKWALL'
    };
    for (const [key, label] of Object.entries(districtMap)) {
        if (!state.unlockedDistricts.includes(key)) {
            mapStr = mapStr.replace(label, '?'.repeat(label.length));
        }
    }
    els.mapCanvas.textContent = mapStr.trim();

    els.travelButtons.innerHTML = '';
    state.unlockedDistricts.forEach(d => {
        const btn = document.createElement('button');
        btn.className = 'inline-btn';
        btn.textContent = `GO: ${DISTRICTS[d].name}`;
        btn.disabled = (state.currentCity === d);
        btn.dataset.action = 'travel';
        btn.dataset.city = d;
        els.travelButtons.appendChild(btn);
    });

    updateVigilanceButton();
}

export function renderQuests() {
    if (!els.questList) return;
    els.questList.innerHTML = '';
    const localQuests = QUESTS_DB.filter(q => q.city === state.currentCity);
    const available = localQuests.filter(q => !state.completedQuests.includes(q.id));
    if (available.length === 0) {
        els.questList.innerHTML = '<div class="stat-row" style="color:var(--text-dim)">No contracts available here.</div>';
        return;
    }
    available.forEach(q => {
        const btn = document.createElement('button');
        const payout = Math.floor(q.rewardBytes * getQuestRewardMultiplier());
        btn.innerHTML = `Contract: ${q.fixer}<br><small>[${q.title}] RAM: ${q.costRam} | REW: ${payout} $B</small>`;
        btn.disabled = state.activeQuest !== null || state.currentRam < q.costRam;
        btn.dataset.action = 'accept-quest';
        btn.dataset.questId = q.id;
        els.questList.appendChild(btn);
    });
}

export function renderBlackMarket() {
    if (!els.marketList) return;
    els.marketList.innerHTML = '';
    const localItems = Object.keys(ITEMS_DB).filter(id => ITEMS_DB[id].city === state.currentCity);
    if (localItems.length === 0) {
        els.marketList.innerHTML = '<div class="stat-row" style="color:var(--text-dim)">Market closed in this sector.</div>';
        return;
    }
    localItems.forEach(id => {
        const itemDef = ITEMS_DB[id];
        const cost = Math.floor(itemDef.cost * getCostMultiplier());
        const btn = document.createElement('button');
        btn.innerHTML = `Buy: ${itemDef.name} <small>(${cost} $B)</small><br><small style="color:var(--text-dim)">${itemDef.effect}</small>`;
        btn.disabled = state.bytes < cost;
        btn.dataset.action = 'buy-item';
        btn.dataset.itemId = id;
        els.marketList.appendChild(btn);
    });
}

export function renderMercs() {
    if (!els.mercList) return;
    els.mercList.innerHTML = '';
    MERC_DB.forEach(mDef => {
        const mHired = state.hiredMercs.find(m => m.id === mDef.id);
        const div = document.createElement('div');
        div.style.marginBottom = '15px';
        div.style.padding = '10px';
        div.style.border = '1px solid var(--text-dim)';

        let header = `<h4 style="margin:0; color:#ff0;">${mDef.name} [${mDef.sym}] - ${mDef.role}</h4>
                      <p style="margin:5px 0; font-size:0.9rem; color:var(--text-dim);">${mDef.desc}<br>HP: ${mDef.maxHp} | DMG: ${mDef.dmg}</p>`;

        let actions = '';
        if (!mHired) {
            actions = `<button class="inline-btn" data-action="hire-merc" data-merc-id="${mDef.id}">HIRE (Cost: ${mDef.cost} $B)</button>`;
        } else {
            const statusColor = mHired.status === 'ready' ? '#0f0' : '#f00';
            header += `<p style="margin:5px 0; font-size:0.9rem;">Status: <span style="color:${statusColor};">${mHired.status.toUpperCase()}</span> (HP: ${mHired.currentHp}/${mHired.maxHp})</p>`;

            if (mHired.status === 'ready') {
                if (state.activeMerc === mDef.id) {
                    actions = `<button class="inline-btn" disabled style="color:#0f0; border-color:#0f0;">[ ACTIVE BACKUP ]</button>`;
                } else {
                    actions = `<button class="inline-btn" data-action="call-merc" data-merc-id="${mDef.id}">CALL BACKUP</button>`;
                }
            } else {
                actions = `<button class="inline-btn" data-action="heal-merc" data-merc-id="${mDef.id}">PAY MEDICAL BILLS (1000 $B)</button>`;
            }
        }

        div.innerHTML = header + actions;
        els.mercList.appendChild(div);
    });
}

export function renderArchive() {
    if (!els.archiveList) return;
    let html = '';
    if (!state.dataShards || state.dataShards.length === 0) {
        html = '<p style="color:var(--text-dim);">No decrypted data found in archive.</p>';
    } else {
        state.dataShards.forEach(sId => {
            if (SHARD_DATABASE[sId]) {
                html += `<div style="margin-bottom:15px; border-left: 2px solid #0ff; padding-left:10px;"><p style="color:#0ff;">${SHARD_DATABASE[sId]}</p></div>`;
            }
        });
    }

    const fragCount = state.inventory.find(i => i.id === 'core_ghost_fragment')?.qty || 0;
    if (fragCount >= 4 && !state.ghostIntegrated) {
        html += `<button id="btn-ghost-integration" class="danger glitch-hover" data-action="ghost-integration" style="margin-top: 20px; width: 100%; border-color:#f0f; color:#f0f; text-shadow: 0 0 10px #f0f; font-weight: bold;">[ INICIAR INTEGRAÇÃO DO FANTASMA (REQUER 4 FRAGMENTOS) ]</button>`;
    }

    els.archiveList.innerHTML = html;
}

export function renderAll() {
    renderInventory();
    renderMap();
    renderQuests();
    renderBlackMarket();
    if (state.uiState && state.uiState.showMercs) renderMercs();
    if (state.uiState && state.uiState.showArchive) renderArchive();
    if (els.btnBoss) {
        const qCount = QUESTS_DB.filter(q => q.city === state.currentCity && state.completedQuests.includes(q.id)).length;
        if (qCount >= 5 && !state.defeatedBosses.includes(state.currentCity)) {
            els.btnBoss.classList.remove('hidden');
        } else {
            els.btnBoss.classList.add('hidden');
        }
    }
}

export function checkUnlocks() {
    if (state.bytes >= 10 && !state.unlocked.upgrades) state.unlocked.upgrades = true;
    if (state.bytes >= 20 && !state.unlocked.map) {
        state.unlocked.map = true;
        state.unlocked.quests = true;
        renderAll();
    }
    if (state.bytes >= 30 && !state.unlocked.market) {
        state.unlocked.market = true;
        renderAll();
    }
    if (state.bytes >= 200 && !state.unlocked.ripperdoc) {
        state.unlocked.ripperdoc = true;
    }
}

export function updateUI() {
    if (!state.isInitialized) return;

    if (els.statAlias) els.statAlias.textContent = state.alias;
    if (els.statClass) els.statClass.textContent = state.playerClass.toUpperCase() + '-HACKER';
    if (els.currentCity) els.currentCity.textContent = DISTRICTS[state.currentCity].name;

    if (els.bytes) els.bytes.textContent = Math.floor(state.bytes);
    if (els.nt) els.nt.textContent = state.neuroTokens;

    if (els.resPrestige) {
        const pRow = els.rowPrestige || document.getElementById('row-prestige');
        if (state.prestigeLevel && state.prestigeLevel > 0) {
            if (pRow) pRow.style.display = 'block';
            els.resPrestige.textContent = state.prestigeLevel;
        } else if (pRow) {
            pRow.style.display = 'none';
        }
    }

    const heatPct = Math.floor((state.heat / state.maxHeat) * 100);
    const heatBarLen = 10;
    const heatFilled = Math.floor((heatPct / 100) * heatBarLen);
    const heatBar = '|'.repeat(heatFilled) + ' '.repeat(heatBarLen - heatFilled);
    if (els.statHeat) els.statHeat.textContent = `[${heatBar}] ${heatPct}%`;
    if (els.heatRow) {
        if (heatPct < 50) els.heatRow.style.color = '#0f0';
        else if (heatPct < 80) els.heatRow.style.color = '#ff0';
        else els.heatRow.style.color = '#f00';
    }

    if (els.statCpu) els.statCpu.textContent = getIncomePerSec();
    if (els.statMaxRam) els.statMaxRam.textContent = getMaxRam();
    if (els.statRam) els.statRam.textContent = Math.floor(state.currentRam);
    if (els.statMaxHp) els.statMaxHp.textContent = getMaxHp();
    if (els.statHp) els.statHp.textContent = Math.floor(state.currentHp);
    if (els.statHpRegen) els.statHpRegen.textContent = state.hpRegenRate.toFixed(1);

    // Reputation Update
    if (els.repAegis) {
        els.repAegis.textContent = state.reputation.aegisCorp;
        els.repAegis.style.color = state.reputation.aegisCorp < 0 ? '#f00' : '#0f0';
        els.repNeon.textContent = state.reputation.neonSyndicate;
        els.repNeon.style.color = state.reputation.neonSyndicate < 0 ? '#f00' : '#0f0';
        els.repNull.textContent = state.reputation.nullSec;
        els.repNull.style.color = state.reputation.nullSec < 0 ? '#f00' : '#0f0';
    }

    // Safehouse Update
    if (els.shLevel) {
        els.shLevel.textContent = state.safehouseLevel;
        if (state.safehouseLevel === 1) {
            els.shDesc.textContent = 'Cardboard box under the overpass';
            els.shCost.textContent = 5000;
            els.btnUpgradeSafehouse.disabled = state.bytes < 5000;
        } else if (state.safehouseLevel === 2) {
            els.shDesc.textContent = 'Motel Abandonado (+5% Byte generation)';
            els.shCost.textContent = 20000;
            els.btnUpgradeSafehouse.disabled = state.bytes < 20000;
        } else if (state.safehouseLevel === 3) {
            els.shDesc.textContent = 'Bunker Subterrâneo (+2.0 HP/s Regen)';
            els.shCost.textContent = 100000;
            els.btnUpgradeSafehouse.disabled = state.bytes < 100000;
        } else {
            els.shDesc.textContent = 'Penthouse Corporativa (Imune a NetWatch)';
            els.btnUpgradeSafehouse.innerHTML = 'SAFEHOUSE FULLY UPGRADED';
            els.btnUpgradeSafehouse.disabled = true;
        }
    }

    // UI Toggles
    if (els.upgradesPanel) els.upgradesPanel.classList.toggle('hidden', !state.unlocked.upgrades);
    if (els.backupPanel) els.backupPanel.classList.toggle('hidden', !state.unlocked.backup);

    const isComb = state.inCombat;
    const isVig = els.vigilancePanel && !els.vigilancePanel.classList.contains('hidden');
    if (els.combatPanel) els.combatPanel.classList.toggle('hidden', !isComb);
    if (els.invasionPanel) els.invasionPanel.classList.toggle('hidden', !state.isInvaded);

    const hideWorld = isComb || state.isInvaded || isVig;
    document.querySelectorAll('.non-combat').forEach(el => {
        if (el.id === 'map-panel') el.classList.toggle('hidden', hideWorld || !state.unlocked.map);
        else if (el.id === 'quests-panel') el.classList.toggle('hidden', hideWorld || !state.unlocked.quests);
        else if (el.id === 'safehouse-panel') el.classList.toggle('hidden', hideWorld || !state.unlocked.map);
        else if (el.id === 'market-panel') el.classList.toggle('hidden', hideWorld || !state.unlocked.market);
        else if (el.id === 'ripperdoc-panel') el.classList.toggle('hidden', hideWorld || !state.unlocked.ripperdoc);
        else if (el.id === 'merc-panel') el.classList.toggle('hidden', hideWorld || !state.uiState.showMercs);
        else if (el.id === 'bbs-panel') el.classList.toggle('hidden', hideWorld || !state.uiState.showBBS);
        else if (el.id === 'archive-panel') el.classList.toggle('hidden', hideWorld || !state.uiState.showArchive);
        else el.classList.toggle('hidden', hideWorld);
    });

    const cDaemon = costs.daemon(state.daemons);
    const cRam = costs.ram(state.ramExpansions);
    const cCracker = costs.crackerBot(state.crackerBotCount);
    if (els.costDaemon) els.costDaemon.textContent = cDaemon;
    if (els.btnDaemon) els.btnDaemon.disabled = state.bytes < cDaemon;
    if (els.costRam) els.costRam.textContent = cRam;
    if (els.btnRam) els.btnRam.disabled = state.bytes < cRam;
    if (els.btnCrackerBot) {
        els.costCrackerBot.textContent = cCracker;
        els.btnCrackerBot.disabled = state.bytes < cCracker;
    }
    if (els.btnFirewall) {
        if (state.hasFirewall) {
            els.btnFirewall.disabled = true;
            els.btnFirewall.innerHTML = `[ FIREWALL BLACK-ICE INSTALADO ]<br><small style="color:var(--text-dim);">Sistema protegido.</small>`;
            els.btnFirewall.style.borderColor = '#0f0';
            els.btnFirewall.style.color = '#0f0';
        } else {
            els.btnFirewall.disabled = state.bytes < 25000;
        }
    }

    // Ripperdoc costs
    if (els.btnSubdermal) {
        const cSub = costs.subdermal(state.subdermalCount);
        const cSyn = costs.synthOrgans(state.synthOrgansCount);
        const cNano = costs.nanoBots(state.nanoBotCount);
        const cKiroshi = costs.kiroshi();
        const cTitanium = costs.titanium();
        const cSynaptic = costs.synaptic();

        els.costSubdermal.textContent = cSub;
        els.costSynthOrgans.textContent = cSyn;
        els.costNanoBots.textContent = cNano;
        if (els.costKiroshi && !state.hasKiroshi) els.costKiroshi.textContent = cKiroshi;
        if (els.costTitanium && !state.hasTitanium) els.costTitanium.textContent = cTitanium;
        if (els.costSynaptic && !state.hasSynaptic) els.costSynaptic.textContent = cSynaptic;

        els.btnSubdermal.disabled = state.bytes < cSub;
        els.btnSynthOrgans.disabled = state.bytes < cSyn;
        els.btnNanoBots.disabled = state.bytes < cNano;

        els.btnKiroshi.disabled = state.bytes < cKiroshi || state.hasKiroshi;
        els.btnTitanium.disabled = state.bytes < cTitanium || state.hasTitanium;
        els.btnSynaptic.disabled = state.bytes < cSynaptic || state.hasSynaptic;

        if (state.hasKiroshi) els.btnKiroshi.innerHTML = `Ópticas Kiroshi Mk.II<br><small style="color:var(--text-dim);">[ INSTALLED ]</small>`;
        if (state.hasTitanium) els.btnTitanium.innerHTML = `Esqueleto de Titânio<br><small style="color:var(--text-dim);">[ INSTALLED ]</small>`;
        if (state.hasSynaptic) els.btnSynaptic.innerHTML = `Acelerador Sináptico<br><small style="color:var(--text-dim);">[ INSTALLED ]</small>`;
    }

    if (state.activeQuest && !state.inCombat) {
        els.activeQuestPanel.classList.remove('hidden');
        els.questList.classList.add('hidden');
        const pct = Math.min(100, Math.floor((state.activeQuest.progressTicks / state.activeQuest.targetTicks) * 100));
        const barLen = 20;
        const filled = Math.floor((pct / 100) * barLen);
        const bar = '#'.repeat(filled) + '-'.repeat(barLen - filled);
        els.questProgress.textContent = `HACKING\n[${bar}] ${pct}%`;
    } else if (els.activeQuestPanel && els.questList) {
        els.activeQuestPanel.classList.add('hidden');
        if (!state.inCombat && state.unlocked.quests) {
            els.questList.classList.remove('hidden');
            const qBtns = els.questList.querySelectorAll('button');
            const localQuests = QUESTS_DB.filter(q => q.city === state.currentCity).filter(q => !state.completedQuests.includes(q.id));
            qBtns.forEach((btn, idx) => {
                if (localQuests[idx]) btn.disabled = state.currentRam < localQuests[idx].costRam;
            });
        }
    }

    if (!state.inCombat && state.unlocked.market && els.marketList) {
        const mBtns = els.marketList.querySelectorAll('button');
        const localItems = Object.keys(ITEMS_DB).filter(id => ITEMS_DB[id].city === state.currentCity);
        mBtns.forEach((btn, idx) => {
            if (localItems[idx]) {
                const cost = Math.floor(ITEMS_DB[localItems[idx]].cost * getCostMultiplier());
                btn.disabled = state.bytes < cost;
            }
        });
    }

    updateVigilanceButton();
}

// -----------------------------------------------------------------------------
// NARRATIVE SEQUENCES: GHOST INTEGRATION & THE ARCHITECT CUTSCENE
// -----------------------------------------------------------------------------
export function startGhostIntegration() {
    document.querySelectorAll('.non-combat').forEach(el => el.classList.add('hidden'));
    if (els.mainLayout) els.mainLayout.classList.add('hidden');

    const ccModal = els.charCreation || document.getElementById('char-creation');
    ccModal.classList.remove('hidden');
    const ccHeader = ccModal.querySelector('h2');
    ccHeader.textContent = 'INTEGRAÇÃO DO FANTASMA // AVISO CRÍTICO';
    ccHeader.style.color = '#f00';

    if (els.ccInputs) els.ccInputs.classList.add('hidden');
    const bootText = els.bootText || document.getElementById('boot-text');
    if (bootText) {
        bootText.textContent = '';
        bootText.style.color = '#ffb700';
    }

    triggerScreenGlitch(2000);

    let currentLine = 0;
    let currentChar = 0;

    function typeWriter() {
        if (currentLine < revelationLines.length) {
            if (currentChar < revelationLines[currentLine].length) {
                if (bootText) bootText.textContent += revelationLines[currentLine].charAt(currentChar);
                currentChar++;
                setTimeout(typeWriter, 30);
            } else {
                if (bootText) bootText.textContent += '\n';
                currentLine++;
                currentChar = 0;
                setTimeout(typeWriter, 800);
            }
        } else {
            setTimeout(() => {
                ccModal.classList.add('hidden');
                if (els.mainLayout) els.mainLayout.classList.remove('hidden');
                state.ghostIntegrated = true;
                logMessage('[!] FANTASMA INTEGRADO. A VERDADE FOI REVELADA.', 'event');
                updateUI();
                renderAll();

                ccHeader.textContent = 'NETRUNNER OS V2.1.0.6 // BOOT SEQUENCE';
                ccHeader.style.color = '#0ff';
                if (bootText) bootText.style.color = '#0f0';
            }, 5000);
        }
    }

    typeWriter();
}

export function initiateEndgameProtocol() {
    document.querySelectorAll('.modal').forEach(m => m.classList.add('hidden'));
    if (els.mainLayout) els.mainLayout.classList.add('hidden');
    const crt = document.getElementById('crt-overlay');
    if (crt) crt.style.display = 'none';

    const container = document.createElement('div');
    container.id = 'architect-cutscene';
    container.style.position = 'fixed';
    container.style.top = '0';
    container.style.left = '0';
    container.style.width = '100vw';
    container.style.height = '100vh';
    container.style.backgroundColor = '#ffffff';
    container.style.color = '#000000';
    container.style.zIndex = '999999';
    container.style.padding = '40px 20px';
    container.style.boxSizing = 'border-box';
    container.style.overflowY = 'auto';
    container.style.fontFamily = 'monospace';
    container.style.fontSize = '1.15rem';
    container.style.lineHeight = '1.6';

    const textWrapper = document.createElement('div');
    textWrapper.style.maxWidth = '800px';
    textWrapper.style.margin = '40px auto';
    container.appendChild(textWrapper);
    document.body.appendChild(container);

    const architectLines = getArchitectLines(state.prestigeLevel || 0);

    let currentLine = 0;
    let currentChar = 0;

    function typeWriterEndgame() {
        if (currentLine < architectLines.length) {
            if (currentChar === 0) {
                const p = document.createElement('p');
                p.id = 'architect-line-' + currentLine;
                p.style.marginBottom = '18px';
                textWrapper.appendChild(p);
            }
            const p = document.getElementById('architect-line-' + currentLine);
            if (currentChar < architectLines[currentLine].length) {
                p.textContent += architectLines[currentLine].charAt(currentChar);
                currentChar++;
                setTimeout(typeWriterEndgame, 30);
            } else {
                currentLine++;
                currentChar = 0;
                setTimeout(typeWriterEndgame, 600);
            }
        } else {
            const btnContainer = document.createElement('div');
            btnContainer.style.marginTop = '45px';
            btnContainer.style.display = 'flex';
            btnContainer.style.gap = '20px';
            btnContainer.style.justifyContent = 'space-between';

            const btnLeft = document.createElement('button');
            btnLeft.textContent = '[ A PORTA À ESQUERDA (Reiniciar Matriz) ]';
            btnLeft.style.flex = '1';
            btnLeft.style.padding = '16px 20px';
            btnLeft.style.fontSize = '0.95rem';
            btnLeft.style.backgroundColor = '#000000';
            btnLeft.style.color = '#ffffff';
            btnLeft.style.border = '2px solid #000000';
            btnLeft.style.cursor = 'pointer';
            btnLeft.style.fontWeight = 'bold';
            btnLeft.style.fontFamily = 'monospace';

            const btnRight = document.createElement('button');
            btnRight.textContent = '[ A PORTA À DIREITA (Continuar Simulação) ]';
            btnRight.style.flex = '1';
            btnRight.style.padding = '16px 20px';
            btnRight.style.fontSize = '0.95rem';
            btnRight.style.backgroundColor = '#ffffff';
            btnRight.style.color = '#000000';
            btnRight.style.border = '2px solid #000000';
            btnRight.style.cursor = 'pointer';
            btnRight.style.fontWeight = 'bold';
            btnRight.style.fontFamily = 'monospace';

            btnLeft.addEventListener('click', () => {
                const pLevel = (state.prestigeLevel || 0) + 1;
                const keptNT = state.neuroTokens || 0;
                resetState({ prestigeLevel: pLevel, neuroTokens: keptNT });
                saveGame();
                setSuppressAutoSave(true);
                location.reload();
            });

            btnRight.addEventListener('click', () => {
                document.body.removeChild(container);
                if (crt) crt.style.display = 'block';
                if (els.mainLayout) els.mainLayout.classList.remove('hidden');
                logMessage('Você escolheu permanecer na anomalia. A simulação continua fragmentada.', 'warn');
                updateUI();
                renderAll();
                saveGame();
            });

            btnContainer.appendChild(btnLeft);
            btnContainer.appendChild(btnRight);
            textWrapper.appendChild(btnContainer);
        }
    }

    setTimeout(typeWriterEndgame, 800);
}
