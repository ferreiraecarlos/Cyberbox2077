import {
    TICK_RATE,
    DISTRICTS,
    QUESTS_DB,
    state,
    getIncomePerSec,
    getMaxRam,
    getMaxHp,
    getRamRegenRate,
    getQuestRewardMultiplier,
    addHeat
} from './state.js';
import { ambientLogs } from './lore.js';
import { saveGame, loadGame, calculateOfflineProgress } from './storage.js';
import {
    els,
    logMessage,
    initCharCreation,
    travelTo,
    acceptQuest,
    buyItem,
    equipItem,
    useConsumable,
    hireMerc,
    callMerc,
    healMerc,
    buyRelic,
    upgradeSafehouse,
    readBBSPost,
    triggerInvasion,
    counterHack,
    pullPlug,
    mineData,
    buyDaemon,
    buyRam,
    buyCrackerBot,
    buyFirewall,
    buySubdermal,
    buySynthOrgans,
    buyNanoBots,
    buyKiroshi,
    buyTitanium,
    buySynaptic,
    triggerIActopusEvent,
    openSaveModal,
    closeSaveModal,
    navigateToPanel,
    handleExportSaveModal,
    handleImportSaveModal,
    handleExportEngram,
    handleImportEngram,
    handleHardReset,
    renderMercs,
    renderArchive,
    renderAll,
    checkUnlocks,
    updateUI,
    startGhostIntegration
} from './ui.js';
import {
    startIncursion,
    startBossIncursion,
    renderCombatGrid,
    fleeCombat,
    combatQuickhack,
    handleCombatInput,
    bindCombatTouchControls
} from './combat.js';
import {
    initVigilanceBreaker,
    attemptVigilanceSync,
    abortVigilanceBreaker,
    bindVigilanceTouchControls
} from './vigilance.js';

// -----------------------------------------------------------------------------
// CORE GAME LOOP (100ms TICKS)
// -----------------------------------------------------------------------------
let lastTick = performance.now();
let saveTimer = 0;
let ambientTimer = 0;

function gameLoop(time) {
    if (!state.isInitialized) {
        requestAnimationFrame(gameLoop);
        return;
    }

    const delta = time - lastTick;

    if (delta >= TICK_RATE) {
        const ticksPassed = Math.floor(delta / TICK_RATE);
        const actualDelta = ticksPassed * TICK_RATE;

        // Passive Income (Always active unless invaded)
        if (!state.isInvaded) {
            state.bytes += (getIncomePerSec() * (actualDelta / 1000));
        }

        // Check for Invasion
        if (state.heat >= state.maxHeat && !state.isInvaded) {
            if (state.safehouseLevel < 4) {
                triggerInvasion();
            }
        }

        // Passive Heat Decay (-0.5 per sec)
        if (!state.isInvaded && state.heat > 0) {
            state.heat = Math.max(0, state.heat - (0.5 * (actualDelta / 1000)));
        }

        // Passive RAM Regen
        if (state.currentRam < getMaxRam()) {
            state.currentRam = Math.min(getMaxRam(), state.currentRam + (getRamRegenRate() * (actualDelta / 1000)));
        }

        // Passive HP Regen
        let baseHpRegen = state.hpRegenRate || 0;
        if (state.safehouseLevel >= 3) baseHpRegen += 2.0;

        if (baseHpRegen > 0 && state.currentHp < getMaxHp()) {
            state.currentHp = Math.min(getMaxHp(), state.currentHp + (baseHpRegen * (actualDelta / 1000)));
        }

        // Quests only progress if NOT in combat
        if (state.activeQuest && !state.inCombat) {
            state.activeQuest.progressTicks += ticksPassed;
            if (state.activeQuest.progressTicks >= state.activeQuest.targetTicks) {
                const qDef = QUESTS_DB.find(q => q.id === state.activeQuest.id);
                if (qDef) {
                    const payout = Math.floor(qDef.rewardBytes * getQuestRewardMultiplier());
                    state.bytes += payout;
                    addHeat(15);

                    if (qDef.unlocksDistrict && !state.unlockedDistricts.includes(qDef.unlocksDistrict)) {
                        state.unlockedDistricts.push(qDef.unlocksDistrict);
                        logMessage(`District unlocked: ${DISTRICTS[qDef.unlocksDistrict].name}`, 'system');
                    }

                    if (qDef.repReward) {
                        qDef.repReward.forEach(r => {
                            state.reputation[r.faction] += r.amount;
                            const sign = r.amount > 0 ? '+' : '';
                            logMessage(`[REP] ${r.faction}: ${sign}${r.amount}`, 'system');
                        });
                    }

                    if (qDef.rewardNT) {
                        state.neuroTokens += qDef.rewardNT;
                        logMessage(`[!] ULTRA-RARE REWARD: Gained ${qDef.rewardNT} Neuro-Token(s)!`, 'event');
                    }

                    state.completedQuests.push(qDef.id);
                    logMessage(`Contract "${qDef.title}" completed. Reward: ${payout} $B`, 'system');
                }
                state.activeQuest = null;
                renderAll();
                if (state.heat >= state.maxHeat && !state.isInvaded && state.safehouseLevel < 4) {
                    triggerInvasion();
                }
            }
        }

        // Random System Anomalies (0.1% chance)
        if (Math.random() < 0.001) {
            const uiElements = document.querySelectorAll('button, h2, h3, span');
            if (uiElements.length > 0) {
                const randomEl = uiElements[Math.floor(Math.random() * uiElements.length)];
                randomEl.classList.add('glitch-text');
                setTimeout(() => randomEl.classList.remove('glitch-text'), 200);
            }
        }

        // Auto-save every 5s (updates state.lastSaveTime inside saveGame)
        saveTimer += actualDelta;
        if (saveTimer >= 5000) {
            saveGame();
            saveTimer = 0;
        }

        // Ambient logs & I.Actopus check every 15s
        ambientTimer += actualDelta;
        if (ambientTimer >= 15000) {
            ambientTimer = 0;
            if (Math.random() < 0.10) {
                const text = ambientLogs[Math.floor(Math.random() * ambientLogs.length)];
                logMessage(text, 'ambient');
            }
            if (Math.random() < 0.05) {
                triggerIActopusEvent();
            }
        }

        checkUnlocks();
        updateUI();
        lastTick += actualDelta;
    }

    requestAnimationFrame(gameLoop);
}

// -----------------------------------------------------------------------------
// EVENT LISTENERS & ACTION DELEGATION
// -----------------------------------------------------------------------------
function bindEventListeners() {
    bindCombatTouchControls();
    bindVigilanceTouchControls();

    if (els.btnMine) els.btnMine.addEventListener('click', mineData);
    if (els.btnDaemon) els.btnDaemon.addEventListener('click', buyDaemon);
    if (els.btnRam) els.btnRam.addEventListener('click', buyRam);
    if (els.btnReset) els.btnReset.addEventListener('click', handleHardReset);
    if (els.btnCounterHack) els.btnCounterHack.addEventListener('click', counterHack);
    if (els.btnPullPlug) els.btnPullPlug.addEventListener('click', pullPlug);
    if (els.btnSubdermal) els.btnSubdermal.addEventListener('click', buySubdermal);
    if (els.btnSynthOrgans) els.btnSynthOrgans.addEventListener('click', buySynthOrgans);
    if (els.btnNanoBots) els.btnNanoBots.addEventListener('click', buyNanoBots);
    if (els.btnCrackerBot) els.btnCrackerBot.addEventListener('click', buyCrackerBot);
    if (els.btnFirewall) els.btnFirewall.addEventListener('click', buyFirewall);
    if (els.btnKiroshi) els.btnKiroshi.addEventListener('click', buyKiroshi);
    if (els.btnTitanium) els.btnTitanium.addEventListener('click', buyTitanium);
    if (els.btnSynaptic) els.btnSynaptic.addEventListener('click', buySynaptic);

    if (els.btnSaveModal) {
        els.btnSaveModal.addEventListener('click', openSaveModal);
    }
    if (els.saveModal) {
        els.saveModal.addEventListener('click', (e) => {
            if (e.target === els.saveModal) closeSaveModal();
        });
    }

    if (els.btnHelp) {
        els.btnHelp.addEventListener('click', () => {
            if (els.helpModal) els.helpModal.classList.remove('hidden');
        });
    }
    if (els.btnCloseHelp) {
        els.btnCloseHelp.addEventListener('click', () => {
            if (els.helpModal) els.helpModal.classList.add('hidden');
        });
    }
    if (els.helpModal) {
        els.helpModal.addEventListener('click', (e) => {
            if (e.target === els.helpModal) els.helpModal.classList.add('hidden');
        });
    }

    if (els.btnArchive) {
        els.btnArchive.addEventListener('click', () => {
            state.uiState.showArchive = !state.uiState.showArchive;
            if (state.uiState.showArchive) renderArchive();
            updateUI();
            if (state.uiState.showArchive && window.innerWidth <= 768 && els.archivePanel) {
                els.archivePanel.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        });
    }

    if (els.btnBBS) {
        els.btnBBS.addEventListener('click', () => {
            state.uiState.showBBS = !state.uiState.showBBS;
            updateUI();
            if (state.uiState.showBBS && window.innerWidth <= 768 && els.bbsPanel) {
                els.bbsPanel.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        });
    }

    if (els.btnMercs) {
        els.btnMercs.addEventListener('click', () => {
            state.uiState.showMercs = !state.uiState.showMercs;
            if (state.uiState.showMercs) renderMercs();
            updateUI();
            if (state.uiState.showMercs && window.innerWidth <= 768 && els.mercPanel) {
                els.mercPanel.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        });
    }

    // Delegated click handler for all static & dynamic [data-action] controls
    document.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-action]');
        if (!btn || btn.disabled) return;

        const action = btn.dataset.action;
        switch (action) {
            case 'export-save':
                handleExportSaveModal();
                break;
            case 'import-save':
                handleImportSaveModal();
                break;
            case 'hard-reset':
                handleHardReset();
                break;
            case 'close-save-modal':
                closeSaveModal();
                break;
            case 'close-truth':
                if (els.truthModal) els.truthModal.classList.add('hidden');
                break;
            case 'combat-move':
                handleCombatInput(Number(btn.dataset.dx), Number(btn.dataset.dy));
                break;
            case 'combat-quickhack':
                combatQuickhack();
                break;
            case 'combat-flee':
                fleeCombat();
                break;
            case 'start-incursion':
                startIncursion();
                break;
            case 'start-boss':
                startBossIncursion();
                break;
            case 'init-vigilance':
                initVigilanceBreaker();
                break;
            case 'nav-panel':
                navigateToPanel(btn.dataset.target);
                break;
            case 'vig-abort':
                abortVigilanceBreaker();
                break;
            case 'upgrade-safehouse':
                upgradeSafehouse();
                break;
            case 'read-bbs':
                readBBSPost();
                break;
            case 'toggle-deepweb':
                if (els.deepwebList) els.deepwebList.classList.toggle('hidden');
                break;
            case 'buy-relic':
                buyRelic(btn.dataset.relic);
                break;
            case 'export-engram':
                handleExportEngram();
                break;
            case 'import-engram':
                handleImportEngram();
                break;
            case 'use-consumable':
                useConsumable(btn.dataset.itemId);
                break;
            case 'equip-item':
                equipItem(btn.dataset.itemId);
                break;
            case 'travel':
                travelTo(btn.dataset.city);
                break;
            case 'accept-quest':
                acceptQuest(btn.dataset.questId);
                break;
            case 'buy-item':
                buyItem(btn.dataset.itemId);
                break;
            case 'hire-merc':
                hireMerc(btn.dataset.mercId);
                break;
            case 'call-merc':
                callMerc(btn.dataset.mercId);
                break;
            case 'heal-merc':
                healMerc(btn.dataset.mercId);
                break;
            case 'ghost-integration':
                startGhostIntegration();
                break;
        }
    });

    // Keyboard controls for modals, Vigilance Breaker & Tactical Combat
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            if (els.saveModal && !els.saveModal.classList.contains('hidden')) {
                closeSaveModal();
                return;
            }
            if (els.helpModal && !els.helpModal.classList.contains('hidden')) {
                els.helpModal.classList.add('hidden');
                return;
            }
        }

        if (e.target && (e.target.tagName === 'TEXTAREA' || e.target.tagName === 'INPUT')) return;

        if (els.vigilancePanel && !els.vigilancePanel.classList.contains('hidden') && e.key === ' ') {
            e.preventDefault();
            attemptVigilanceSync();
            return;
        }

        if (!state.inCombat) return;
        if (e.key.toLowerCase() === 'w' || e.key === 'ArrowUp') {
            e.preventDefault();
            handleCombatInput(0, -1);
        } else if (e.key.toLowerCase() === 's' || e.key === 'ArrowDown') {
            e.preventDefault();
            handleCombatInput(0, 1);
        } else if (e.key.toLowerCase() === 'a' || e.key === 'ArrowLeft') {
            e.preventDefault();
            handleCombatInput(-1, 0);
        } else if (e.key.toLowerCase() === 'd' || e.key === 'ArrowRight') {
            e.preventDefault();
            handleCombatInput(1, 0);
        } else if (e.key === ' ') {
            e.preventDefault();
            handleCombatInput(0, 0);
        }
    });

    // Save timestamp updates on page hide / close & standby resume handling
    window.addEventListener('beforeunload', () => {
        if (state.isInitialized) {
            saveGame();
        }
    });

    document.addEventListener('visibilitychange', () => {
        if (!state.isInitialized) return;
        if (document.visibilityState === 'hidden') {
            saveGame();
        } else if (document.visibilityState === 'visible') {
            const offline = calculateOfflineProgress(state, getIncomePerSec());
            if (offline) {
                logMessage(offline.message, 'event');
                checkUnlocks();
                updateUI();
                saveGame();
            }
            lastTick = performance.now();
        }
    });
}

// -----------------------------------------------------------------------------
// INITIALIZATION
// -----------------------------------------------------------------------------
function initApp() {
    bindEventListeners();

    const loadStatus = loadGame();
    if (loadStatus === 'restored') {
        logMessage('System state restored.', 'system');
    } else if (loadStatus === 'corrupted') {
        logMessage('Save file corrupted. Resetting...', 'warn');
    } else {
        logMessage('System boot successful. Netrunner OS V2.1.0.6 active.', 'system');
    }

    if (state.isInitialized && state.playerClass) {
        if (els.charCreation) els.charCreation.classList.add('hidden');
        if (els.mainLayout) els.mainLayout.classList.remove('hidden');

        if (loadStatus === 'restored') {
            const offline = calculateOfflineProgress(state, getIncomePerSec());
            if (offline) {
                logMessage(offline.message, 'event');
                saveGame();
            }
        }

        checkUnlocks();
        renderAll();
        updateUI();
        if (state.inCombat) renderCombatGrid();
    } else {
        if (els.charCreation) els.charCreation.classList.remove('hidden');
        if (els.mainLayout) els.mainLayout.classList.add('hidden');
        initCharCreation();
    }

    lastTick = performance.now();
    requestAnimationFrame(gameLoop);
}

initApp();
