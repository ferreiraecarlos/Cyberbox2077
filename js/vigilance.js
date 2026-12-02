import { DISTRICTS, MERC_DB, state } from './state.js';
import { VIG_LORE } from './lore.js';
import { saveGame } from './storage.js';
import {
    els,
    logMessage,
    triggerScreenGlitch,
    updateUI,
    renderMap,
    updateVigilanceButton,
    renderMercs,
    triggerInvasion
} from './ui.js';

let vigInterval = null;
let vigRows = [];
let vigStrikes = 0;

const VIG_DATA = {
    'kabuki': {
        lore: VIG_LORE.kabuki,
        rows: 2,
        speeds: [0.5, -0.5],
        widths: [20, 20],
        target: [9, 11]
    },
    'japantown': {
        lore: VIG_LORE.japantown,
        rows: 3,
        speeds: [0.8, -0.6, 0.8],
        widths: [20, 25, 20],
        target: [9, 11]
    },
    'pacifica': {
        lore: VIG_LORE.pacifica,
        rows: 4,
        speeds: [1.0, -0.8, 0.8, -1.0],
        widths: [25, 20, 25, 20],
        target: [11, 13]
    },
    'dogtown': {
        lore: VIG_LORE.dogtown,
        rows: 3,
        speeds: [0.9, -0.85, 0.9],
        widths: [30, 30, 30],
        target: [13, 16]
    },
    'corpo_plaza': {
        lore: VIG_LORE.corpo_plaza,
        rows: 5,
        speeds: [1.0, -1.2, 1.2, -1.0, 1.4],
        widths: [30, 25, 30, 20, 30],
        target: [14, 15]
    }
};

export function initVigilanceBreaker() {
    if (state.hackedTowers && state.hackedTowers[state.currentCity]) {
        logMessage(`[!] O nó ctOS em ${DISTRICTS[state.currentCity].name} já está ONLINE e sob seu controle.`, 'warn');
        return;
    }
    const cData = VIG_DATA[state.currentCity];
    if (!cData) {
        logMessage(`[!] Nenhum nó ctOS acessível neste setor.`, 'warn');
        return;
    }

    const worldSections = document.querySelectorAll('#panel-world > section');
    if (worldSections.length > 0) {
        worldSections.forEach(el => el.classList.add('hidden'));
    } else if (els.mainLayout) {
        els.mainLayout.querySelectorAll('section:not(#log-container)').forEach(el => el.classList.add('hidden'));
    }
    if (els.vigilancePanel) els.vigilancePanel.classList.remove('hidden');
    if (els.logContainer) els.logContainer.classList.remove('hidden');

    vigStrikes = 0;
    if (els.vigLore) els.vigLore.textContent = cData.lore;
    if (els.vigStrikes) {
        els.vigStrikes.textContent = `[ RASTREIO DE REDE: 0/3 AVISOS ]`;
        els.vigStrikes.style.color = '#0ff';
    }

    vigRows = [];
    for (let i = 0; i < cData.rows; i++) {
        vigRows.push({
            pos: Math.random() * cData.widths[i],
            speed: cData.speeds[i],
            width: cData.widths[i],
            targetMin: cData.target[0],
            targetMax: cData.target[1],
            locked: false
        });
    }

    if (vigInterval) clearInterval(vigInterval);
    vigInterval = setInterval(updateVigilancePuzzle, 50);
}

function updateVigilancePuzzle() {
    let html = '';
    vigRows.forEach(row => {
        if (!row.locked) {
            row.pos += row.speed;
            if (row.pos >= row.width || row.pos <= 0) {
                row.speed *= -1; // bounce
                row.pos = Math.max(0, Math.min(row.width, row.pos));
            }
        }
        const p = Math.floor(row.pos);
        let str = '';
        for (let i = 0; i <= row.width; i++) {
            if (i === row.targetMin) str += "<span style='color:#fff;'>[</span>";
            if (i === p) str += "<strong style='color:#0f0;'>@</strong>";
            else str += '-';
            if (i === row.targetMax) str += "<span style='color:#fff;'>]</span>";
        }
        if (row.locked) html += `<div style="color:#555;">${str} <span style="color:#0f0;">[OK]</span></div>`;
        else html += `<div>${str}</div>`;
    });
    if (els.frequencyCanvas) els.frequencyCanvas.innerHTML = html;
}

export function attemptVigilanceSync() {
    if (!els.vigilancePanel || els.vigilancePanel.classList.contains('hidden')) return;

    const row = vigRows.find(r => !r.locked);
    if (!row) return;

    const p = Math.floor(row.pos);
    if (p >= row.targetMin && p <= row.targetMax) {
        row.locked = true;
        logMessage(`[HACK] Sincronização estabelecida na camada.`, 'event');
        updateVigilancePuzzle();

        if (!vigRows.find(r => !r.locked)) {
            clearInterval(vigInterval);
            if (!state.hackedTowers) state.hackedTowers = {};
            state.hackedTowers[state.currentCity] = true;
            saveGame();
            logMessage(`[HACK SUCESSO] Vigilant Breaker: Online em ${DISTRICTS[state.currentCity].name}. Nó ctOS neutralizado.`, 'item');

            // Dogtown reward
            if (state.currentCity === 'dogtown') {
                state.hiredMercs.forEach(m => {
                    const def = MERC_DB.find(db => db.id === m.id);
                    if (def) {
                        m.maxHp = Math.floor(def.maxHp * 1.5);
                        m.currentHp = m.maxHp;
                    }
                });
                renderMercs();
            }

            abortVigilanceBreaker();
        }
    } else {
        vigStrikes++;
        if (vigStrikes === 2) {
            triggerScreenGlitch(300);
            if (els.vigStrikes) els.vigStrikes.style.color = '#f00';
        }
        if (vigStrikes >= 3) {
            clearInterval(vigInterval);
            abortVigilanceBreaker();
            state.heat = 100;
            updateUI();
            triggerInvasion();
            logMessage(`[!] FALHA DE SINCRONIZAÇÃO. O ICE corporativo rastreou sua localização! PROTOCOLO DE INVASÃO DETECTADO.`, 'warn');
        } else {
            if (els.vigStrikes) els.vigStrikes.textContent = `[ RASTREIO DE REDE: ${vigStrikes}/3 AVISOS ]`;
            logMessage(`[!] Erro de sincronização! Aviso ${vigStrikes}/3.`, 'warn');
        }
    }
}

export function abortVigilanceBreaker() {
    if (vigInterval) clearInterval(vigInterval);
    if (els.vigilancePanel) els.vigilancePanel.classList.add('hidden');
    if (els.logContainer) els.logContainer.classList.remove('hidden');
    updateUI();
    renderMap();
    updateVigilanceButton();
}

export function bindVigilanceTouchControls() {
    const btnSync = document.getElementById('btn-vig-sync');
    if (!btnSync) return;
    btnSync.addEventListener('pointerdown', (e) => {
        if (e.pointerType === 'mouse' && e.button !== 0) return;
        e.preventDefault();
        attemptVigilanceSync();
    });
}
