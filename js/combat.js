import {
    DISTRICTS,
    MERC_DB,
    state,
    getPlayerDmg,
    getPlayerArmor,
    getMaxHp
} from './state.js';
import { saveGame } from './storage.js';
import {
    els,
    logMessage,
    triggerScreenGlitch,
    updateUI,
    renderAll,
    renderInventory,
    initiateEndgameProtocol
} from './ui.js';

// -----------------------------------------------------------------------------
// COMBAT ENGINE (TACTICAL ASCII)
// -----------------------------------------------------------------------------
const MAP_W = 15;
const MAP_H = 10;

export function startIncursion() {
    state.inCombat = true;
    state.isBossFight = false;
    if (state.hasApogee) {
        state.apogeeTurns = 3;
        logMessage(`[APOGEE] Time Stop engajado! Você tem 3 turnos livres.`, 'combat');
    } else {
        state.apogeeTurns = 0;
    }
    state.combatMap = [];
    state.combatEntities = [];

    // Generate Room
    for (let y = 0; y < MAP_H; y++) {
        const row = [];
        for (let x = 0; x < MAP_W; x++) {
            if (x === 0 || x === MAP_W - 1 || y === 0 || y === MAP_H - 1) row.push('#');
            else if (Math.random() < 0.1) row.push('#');
            else row.push('.');
        }
        state.combatMap.push(row);
    }

    // Spawn Player
    state.combatMap[1][1] = '.';
    state.combatEntities.push({ id: 'player', type: 'player', x: 1, y: 1, sym: '@' });

    // Spawn Merc
    if (state.activeMerc) {
        const merc = state.hiredMercs.find(m => m.id === state.activeMerc);
        if (merc && merc.status === 'ready' && merc.currentHp > 0) {
            state.combatMap[1][2] = '.';
            state.combatEntities.push({
                id: merc.id,
                type: 'ally',
                x: 2,
                y: 1,
                sym: merc.symbol,
                hp: merc.currentHp,
                maxHp: merc.maxHp,
                dmg: merc.damage,
                role: merc.class
            });
            logMessage(`Backup arrived: ${merc.name} is on the grid!`, 'system');
        }
    }

    // Spawn Enemies based on city
    const enemyCount = 1 + Math.floor(Math.random() * 3);
    const cityData = DISTRICTS[state.currentCity];
    for (let i = 0; i < enemyCount; i++) {
        let ex, ey;
        do {
            ex = 2 + Math.floor(Math.random() * (MAP_W - 4));
            ey = 2 + Math.floor(Math.random() * (MAP_H - 4));
        } while (state.combatMap[ey][ex] === '#' || (ex === 2 && ey === 1));
        state.combatEntities.push({
            id: 'e_' + i,
            type: 'enemy',
            x: ex,
            y: ey,
            sym: 'E',
            hp: cityData.enemyHp,
            maxHp: cityData.enemyHp,
            dmg: cityData.enemyStr
        });
    }

    if (state.hasSynaptic) {
        state.synapticActive = true;
        logMessage('Acelerador Sináptico: Iniciativa de combate garantida (Turno extra).', 'combat');
    } else {
        state.synapticActive = false;
    }

    logMessage('Tactical incursion initiated. ICE deployed.', 'combat');
    updateUI();
    renderCombatGrid();
}

export function startBossIncursion() {
    state.inCombat = true;
    state.isBossFight = true;
    state.combatTurns = 0;
    if (state.hasApogee) {
        state.apogeeTurns = 3;
        logMessage(`[APOGEE] Time Stop engajado! Você tem 3 turnos livres.`, 'combat');
    } else {
        state.apogeeTurns = 0;
    }
    state.combatMap = [];
    state.combatEntities = [];

    for (let y = 0; y < 15; y++) {
        const row = [];
        for (let x = 0; x < 20; x++) {
            if (x === 0 || x === 19 || y === 0 || y === 14) row.push('#');
            else row.push('.');
        }
        state.combatMap.push(row);
    }

    state.combatMap[1][1] = '.';
    state.combatEntities.push({ id: 'player', type: 'player', x: 1, y: 1, sym: '@' });

    // Spawn Merc
    if (state.activeMerc) {
        const merc = state.hiredMercs.find(m => m.id === state.activeMerc);
        if (merc && merc.status === 'ready' && merc.currentHp > 0) {
            state.combatMap[1][2] = '.';
            state.combatEntities.push({
                id: merc.id,
                type: 'ally',
                x: 2,
                y: 1,
                sym: merc.symbol,
                hp: merc.currentHp,
                maxHp: merc.maxHp,
                dmg: merc.damage,
                role: merc.class
            });
            logMessage(`Backup arrived: ${merc.name} is on the grid!`, 'system');
        }
    }

    const c = state.currentCity;
    let b = { id: 'boss', type: 'enemy', x: 10, y: 7, sym: 'B', hp: 100, maxHp: 100, dmg: 10, isBoss: true };
    if (c === 'kabuki') b = { ...b, sym: 'K', hp: 300, maxHp: 300, dmg: 15 };
    else if (c === 'japantown') b = { ...b, sym: 'R', hp: 500, maxHp: 500, dmg: 25 };
    else if (c === 'pacifica') b = { ...b, sym: 'V', hp: 400, maxHp: 400, dmg: 10 };
    else if (c === 'dogtown') b = { ...b, sym: 'X', hp: 1800, maxHp: 1800, dmg: 50, armor: 12, leapCooldown: 0 };
    else if (c === 'corpo_plaza') b = { ...b, sym: 'C', hp: 1500, maxHp: 1500, dmg: 40 };
    else if (c === 'blackwall') b = { ...b, sym: 'Ω', hp: 5000, maxHp: 5000, dmg: 35, immunePhysical: true, immuneDigital: false, phaseTurns: 0 };

    state.combatEntities.push(b);

    if (state.hasSynaptic) {
        state.synapticActive = true;
        logMessage('Acelerador Sináptico: Iniciativa de combate garantida (Turno extra).', 'combat');
    } else {
        state.synapticActive = false;
    }

    logMessage('EXECUTING BOSS PROTOCOL. NO ESCAPE.', 'warn');
    if (c === 'blackwall') {
        logMessage(`<span class="glitch-text">[!] BABEL INICIALIZADA. IMUNE A DANO FÍSICO.</span>`, 'warn', true);
    }
    updateUI();
    renderCombatGrid();
}

export function renderCombatGrid() {
    if (!state.inCombat) {
        if (els.bossHp) els.bossHp.style.display = 'none';
        return;
    }
    if (state.isBossFight && els.bossHp) {
        els.bossHp.style.display = 'block';
        const b = state.combatEntities.find(e => e.isBoss);
        if (b) {
            const pct = Math.max(0, Math.floor((b.hp / b.maxHp) * 100));
            const barLen = 10;
            const filled = Math.floor((pct / 100) * barLen);
            els.bossHp.textContent = `BOSS [${'█'.repeat(filled)}${'.'.repeat(barLen - filled)}] ${pct}%`;
        }
    } else if (els.bossHp) {
        els.bossHp.style.display = 'none';
    }

    const grid = state.combatMap.map(row => [...row]);

    // Draw enemies and mercenary allies
    state.combatEntities.forEach(ent => {
        if (ent.type === 'enemy' || ent.type === 'ally') {
            grid[ent.y][ent.x] = ent.sym;
        }
    });

    // Draw player last (on top)
    const p = state.combatEntities.find(e => e.type === 'player');
    if (p) grid[p.y][p.x] = p.sym;

    const str = grid.map(row => row.join(' ')).join('\n');
    if (els.combatCanvas) els.combatCanvas.textContent = str;
}

export function fleeCombat() {
    if (!state.inCombat) return;

    if (state.hackedTowers && state.hackedTowers.japantown) {
        logMessage(`[GHOST ROUTING] Fuga concluída sem rastreamento.`, 'event');
    } else {
        if (state.currentRam < 1) {
            logMessage(`[!] RAM insuficiente para abortar conexão com segurança!`, 'warn');
            state.heat = Math.min(state.heat + 20, state.maxHeat);
        } else {
            state.currentRam -= 1;
            state.heat = Math.min(state.heat + 10, state.maxHeat);
            logMessage(`Jacked out under fire. Cost: 1 RAM, +10 Heat.`, 'warn');
        }
    }

    state.inCombat = false;
    state.isBossFight = false;
    if (els.bossHp) els.bossHp.style.display = 'none';
    updateUI();
}

export function combatQuickhack() {
    if (!state.inCombat || state.currentHp <= 0) return;
    if (state.currentRam < 1) {
        logMessage(`[!] RAM Insuficiente para Quickhack!`, 'warn');
        return;
    }
    const p = state.combatEntities.find(e => e.type === 'player');
    if (!p) return;

    let target = null;
    state.combatEntities.filter(e => e.type === 'enemy').forEach(e => {
        if (Math.abs(p.x - e.x) + Math.abs(p.y - e.y) <= 2) target = e; // Range 2
    });

    if (target) {
        state.currentRam -= 1;
        if (state.currentCity === 'blackwall' && target.isBoss && target.immuneDigital) {
            logMessage(`[!] BABEL ergue a Blackwall. IMUNE A QUICKHACKS.`, 'warn');
        } else {
            const dmg = 40 + (state.reputation.nullSec >= 50 ? 10 : 0);
            target.hp -= dmg;
            logMessage(`Quickhack Surge dealt ${dmg} digital DMG!`, 'combat');
            triggerScreenGlitch(200);
            if (target.hp <= 0) {
                logMessage(`Enemy destroyed!`, 'combat');
                state.combatEntities = state.combatEntities.filter(e => e.id !== target.id);
            }
        }
        if (state.isBossFight) state.combatTurns++;
        handleCombatInput(0, 0); // Advance turn
    } else {
        logMessage(`No target in range (2 tiles) for Quickhack.`, 'warn');
    }
}

export function handleCombatInput(dx, dy) {
    if (!state.inCombat || state.currentHp <= 0) return;

    if (state.inventoryBlocked && state.inventoryBlocked > 0) {
        state.inventoryBlocked--;
        if (state.inventoryBlocked === 0) {
            logMessage(`[SYSTEM] Controle de inventário restaurado.`, 'system');
            renderInventory();
        }
    }

    const p = state.combatEntities.find(e => e.type === 'player');
    if (!p) return;

    const nx = p.x + dx;
    const ny = p.y + dy;

    if (dx !== 0 || dy !== 0) {
        if (state.isBossFight) state.combatTurns++;
        // Bounds & Wall check
        if (state.combatMap[ny] && state.combatMap[ny][nx] !== '#') {
            const enemy = state.combatEntities.find(e => e.type === 'enemy' && e.x === nx && e.y === ny);
            if (enemy) {
                let dmg = getPlayerDmg();
                if (state.hasKiroshi && Math.random() < 0.15) {
                    dmg *= 2;
                    logMessage(`[Ópticas Kiroshi] ACERTO CRÍTICO!`, 'combat');
                }

                const isTrueDmg = state.equipment.weapon === 'relic_blackwall_ice';

                if (!isTrueDmg && state.currentCity === 'blackwall' && enemy.isBoss && enemy.immunePhysical) {
                    logMessage(`[!] BABEL altera sua matriz. IMUNE A DANO FÍSICO.`, 'warn');
                    dmg = 0;
                }

                let finalDmg = dmg;
                if (!isTrueDmg) {
                    finalDmg = Math.max(1, dmg - (enemy.armor || 0));
                    if (dmg === 0) finalDmg = 0;
                } else {
                    logMessage(`[ICE-BREAKER] Dano verdadeiro aplicado! Armor e imunidades ignorados.`, 'combat');
                }

                enemy.aggro = true; // Corpo Plaza mechanic
                enemy.hp -= finalDmg;
                logMessage(`You hit Enemy for ${finalDmg} DMG. [HP: ${enemy.hp}/${enemy.maxHp}]`, 'combat');
                if (enemy.hp <= 0) {
                    logMessage(`Enemy destroyed!`, 'combat');
                    state.combatEntities = state.combatEntities.filter(e => e.id !== enemy.id);
                }
                // Monowire Cleave (hit adjacent enemies)
                if (state.equipment.weapon === 'monowire' && enemy.hp > -999) {
                    state.combatEntities.filter(e => e.type === 'enemy' && e.id !== enemy.id).forEach(adj => {
                        const dist = Math.abs(p.x - adj.x) + Math.abs(p.y - adj.y);
                        if (dist <= 2) {
                            const cleaveDmg = Math.floor(dmg * 0.5);
                            adj.hp -= cleaveDmg;
                            logMessage(`Monowire cleaved adjacent Enemy for ${cleaveDmg} DMG!`, 'combat');
                            if (adj.hp <= 0) {
                                logMessage(`Adjacent Enemy destroyed!`, 'combat');
                                state.combatEntities = state.combatEntities.filter(e => e.id !== adj.id);
                            }
                        }
                    });
                }
            } else {
                const ally = state.combatEntities.find(e => e.type === 'ally' && e.x === nx && e.y === ny);
                if (ally) {
                    logMessage(`Path blocked by Ally.`, 'warn');
                    return;
                }
                p.x = nx;
                p.y = ny;
                if (state.combatMap[ny][nx] === '*') {
                    state.currentHp -= 15;
                    logMessage(`Trapped! Took 15 thermal damage from ICE.`, 'warn');
                    state.combatMap[ny][nx] = '.';
                } else if (state.combatMap[ny][nx] === 'Ø') {
                    state.currentHp -= 100;
                    state.currentRam = Math.max(0, state.currentRam - 5);
                    logMessage(`[!] SYSTEM EXCEPTION: Stepped into the Void (Ø). 100 True DMG, -5 RAM!`, 'warn');
                }
            }
        } else {
            logMessage(`Path blocked.`, 'warn');
            return;
        }
    }

    if (state.hasApogee && state.apogeeTurns > 0) {
        state.apogeeTurns--;
        logMessage(`[APOGEE] Time Stop active. ${state.apogeeTurns} turn(s) remaining.`, 'combat');
        allyTurn();
    } else if (state.synapticActive) {
        state.synapticActive = false;
    } else {
        if (state.hasSandevistan) {
            state.sandevistanTicks = (state.sandevistanTicks || 0) + 1;
            if (state.sandevistanTicks >= 2) {
                state.sandevistanTicks = 0;
                allyTurn();
                enemyTurn();
            } else {
                logMessage(`[Sandevistan] Accelerated reaction time - Extra move available!`, 'combat');
            }
        } else {
            allyTurn();
            enemyTurn();
        }
    }

    checkCombatState();
    renderCombatGrid();
    updateUI();
}

function allyTurn() {
    const allies = state.combatEntities.filter(e => e.type === 'ally');
    if (allies.length === 0) return;

    for (const ally of allies) {
        const mercDef = MERC_DB.find(m => m.id === ally.id);
        if (!mercDef) continue;

        const moves = mercDef.id === 'merc_edge' ? 2 : 1;
        for (let m = 0; m < moves; m++) {
            const enemies = state.combatEntities.filter(e => e.type === 'enemy');
            if (enemies.length === 0) break;

            let closest = null;
            let minDist = Infinity;
            for (const e of enemies) {
                const d = Math.abs(ally.x - e.x) + Math.abs(ally.y - e.y);
                if (d < minDist) {
                    minDist = d;
                    closest = e;
                }
            }
            if (!closest) break;

            const dx = closest.x - ally.x;
            const dy = closest.y - ally.y;

            let canAttack = false;
            let shouldMove = true;
            let stepX = 0;
            let stepY = 0;

            if (mercDef.id === 'merc_net') {
                if (minDist <= 2) {
                    canAttack = true;
                    if (minDist === 1) {
                        shouldMove = true;
                        stepX = dx > 0 ? -1 : 1;
                        stepY = dy > 0 ? -1 : 1;
                    } else {
                        shouldMove = false;
                    }
                } else {
                    if (Math.abs(dx) > Math.abs(dy)) stepX = dx > 0 ? 1 : -1;
                    else stepY = dy > 0 ? 1 : -1;
                }
            } else {
                if (minDist === 1) {
                    canAttack = true;
                    shouldMove = false;
                } else {
                    if (Math.abs(dx) > Math.abs(dy)) stepX = dx > 0 ? 1 : -1;
                    else stepY = dy > 0 ? 1 : -1;
                }
            }

            if (canAttack) {
                closest.hp -= ally.dmg;
                logMessage(`[+] Merc '${mercDef.name}' atingiu Inimigo por ${ally.dmg} dano!`, 'combat');
                if (closest.hp <= 0) {
                    logMessage(`Inimigo abatido pelo Mercenário!`, 'combat');
                    state.combatEntities = state.combatEntities.filter(e => e.id !== closest.id);
                }
            }

            if (shouldMove) {
                let nx = ally.x + stepX;
                let ny = ally.y + stepY;
                if (state.combatMap[ny] && state.combatMap[ny][nx] !== '#' && !state.combatEntities.some(e => e.x === nx && e.y === ny)) {
                    ally.x = nx;
                    ally.y = ny;
                } else if (stepX !== 0 || stepY !== 0) {
                    if (stepX !== 0) {
                        stepX = 0;
                        stepY = dy > 0 ? 1 : -1;
                    } else {
                        stepX = dx > 0 ? 1 : -1;
                        stepY = 0;
                    }
                    nx = ally.x + stepX;
                    ny = ally.y + stepY;
                    if (state.combatMap[ny] && state.combatMap[ny][nx] !== '#' && !state.combatEntities.some(e => e.x === nx && e.y === ny)) {
                        ally.x = nx;
                        ally.y = ny;
                    }
                }
            }
        }

        const hired = state.hiredMercs.find(m => m.id === ally.id);
        if (hired) hired.currentHp = ally.hp;
    }
}

function enemyTurn() {
    const p = state.combatEntities.find(e => e.type === 'player');
    if (!p) return;

    const possibleTargets = state.combatEntities.filter(e => e.type === 'player' || e.type === 'ally');

    const moveEnemy = (enemy, target) => {
        const dx = target.x - enemy.x;
        const dy = target.y - enemy.y;
        const dist = Math.abs(dx) + Math.abs(dy);
        if (dist === 1) {
            if (target.type === 'player') {
                const finalDmg = Math.max(1, enemy.dmg - getPlayerArmor());
                state.currentHp -= finalDmg;
                logMessage(`Enemy hit you for ${finalDmg} DMG!`, 'combat');
                triggerScreenGlitch(300);
            } else {
                target.hp -= enemy.dmg;
                const mDef = MERC_DB.find(m => m.id === target.id);
                logMessage(`Enemy hit ${mDef ? mDef.name : 'Ally'} for ${enemy.dmg} DMG!`, 'combat');
                if (target.hp <= 0) {
                    logMessage(`[!] MERCENÁRIO ABATIDO!`, 'warn');
                    state.combatEntities = state.combatEntities.filter(e => e.id !== target.id);
                    const hired = state.hiredMercs.find(m => m.id === target.id);
                    if (hired) {
                        hired.currentHp = 0;
                        hired.status = 'recovering';
                    }
                } else {
                    const hired = state.hiredMercs.find(m => m.id === target.id);
                    if (hired) hired.currentHp = target.hp;
                }
            }
        } else if (dist > 1) {
            let stepX = 0;
            let stepY = 0;
            if (Math.abs(dx) > Math.abs(dy)) stepX = dx > 0 ? 1 : -1;
            else stepY = dy > 0 ? 1 : -1;

            let nx = enemy.x + stepX;
            let ny = enemy.y + stepY;
            if (state.combatMap[ny] && state.combatMap[ny][nx] !== '#' && !state.combatEntities.some(e => e.x === nx && e.y === ny)) {
                enemy.x = nx;
                enemy.y = ny;
            } else {
                if (stepX !== 0) {
                    stepX = 0;
                    stepY = dy > 0 ? 1 : -1;
                } else {
                    stepX = dx > 0 ? 1 : -1;
                    stepY = 0;
                }
                nx = enemy.x + stepX;
                ny = enemy.y + stepY;
                if (state.combatMap[ny] && state.combatMap[ny][nx] !== '#' && !state.combatEntities.some(e => e.x === nx && e.y === ny)) {
                    enemy.x = nx;
                    enemy.y = ny;
                }
            }
        }
    };

    const enemies = state.combatEntities.filter(e => e.type === 'enemy');
    for (const enemy of enemies) {
        if (enemy.stunned) {
            enemy.stunned = false;
            continue;
        }

        if (!enemy.isBoss && state.hackedTowers && state.hackedTowers.corpo_plaza && !enemy.aggro) {
            continue; // Systemic Ghost active
        }

        let t = p;
        let minDist = Infinity;
        for (const pt of possibleTargets) {
            const d = Math.abs(enemy.x - pt.x) + Math.abs(enemy.y - pt.y);
            if (d < minDist) {
                minDist = d;
                t = pt;
            }
        }

        if (enemy.isBoss) {
            let dx = t.x - enemy.x;
            let dy = t.y - enemy.y;
            let dist = Math.abs(dx) + Math.abs(dy);
            const c = state.currentCity;

            if (c === 'kabuki') {
                if (state.combatTurns % 5 === 0) {
                    const sx = enemy.x + 1;
                    const sy = enemy.y;
                    if (state.combatMap[sy] && state.combatMap[sy][sx] === '.') {
                        state.combatEntities.push({ id: 's_' + Math.random(), type: 'enemy', x: sx, y: sy, sym: 's', hp: 20, maxHp: 20, dmg: 5 });
                    }
                }
                if (state.combatTurns % 2 !== 0) continue;
                moveEnemy(enemy, t);
            } else if (c === 'japantown') {
                if (dx === 0 || dy === 0) {
                    if (t.type === 'player') {
                        state.currentHp -= 40;
                        logMessage(`Ronin.exe DASHED at you! 40 DMG!`, 'warn');
                        triggerScreenGlitch(300);
                    } else {
                        t.hp -= 40;
                        logMessage(`Ronin.exe DASHED at Ally! 40 DMG!`, 'warn');
                        if (t.hp <= 0) {
                            state.combatEntities = state.combatEntities.filter(e => e.id !== t.id);
                            const hired = state.hiredMercs.find(m => m.id === t.id);
                            if (hired) {
                                hired.currentHp = 0;
                                hired.status = 'recovering';
                            }
                        }
                    }
                } else {
                    moveEnemy(enemy, t);
                    moveEnemy(enemy, t);
                }
            } else if (c === 'pacifica') {
                if (dist <= 3) {
                    const stepX = dx > 0 ? -1 : 1;
                    const stepY = dy > 0 ? -1 : 1;
                    if (state.combatMap[enemy.y] && state.combatMap[enemy.y][enemy.x + stepX] === '.') enemy.x += stepX;
                    else if (state.combatMap[enemy.y + stepY] && state.combatMap[enemy.y + stepY][enemy.x] === '.') enemy.y += stepY;
                }
                if (dist <= 4 && Math.random() < 0.5) {
                    state.currentRam = Math.max(0, state.currentRam - 1);
                    logMessage('Voodoo Oracle drains 1 RAM!', 'warn');
                    if (state.currentRam === 0) {
                        enemy.hp = Math.min(enemy.maxHp, enemy.hp + 20);
                        logMessage('Oracle heals 20 HP from empty RAM!', 'warn');
                    }
                } else {
                    moveEnemy(enemy, t);
                }
            } else if (c === 'dogtown') {
                const isEnraged = enemy.hp < 540;
                if (isEnraged && !enemy.enragedLog) {
                    triggerScreenGlitch(500);
                    logMessage('[!] MODO BERSERK: O Cyber-Psycho abandona a defesa! Armadura zerada, ataques duplos.', 'combat');
                    enemy.enragedLog = true;
                    enemy.armor = 0;
                }

                if (enemy.leapCooldown === undefined) enemy.leapCooldown = 0;
                if (enemy.leapCooldown > 0) enemy.leapCooldown--;

                const moves = isEnraged ? 2 : 1;
                for (let m = 0; m < moves; m++) {
                    dx = t.x - enemy.x;
                    dy = t.y - enemy.y;
                    dist = Math.abs(dx) + Math.abs(dy);
                    if (dist > 3 && enemy.leapCooldown === 0) {
                        enemy.leapCooldown = 3;
                        logMessage(`[!] O Cyber-Psycho salta pela arena e esmaga o chão! -20 HP.`, 'combat');
                        if (t.type === 'player') {
                            state.currentHp -= 20;
                            triggerScreenGlitch(300);
                        } else {
                            t.hp -= 20;
                            if (t.hp <= 0) {
                                state.combatEntities = state.combatEntities.filter(e => e.id !== t.id);
                                const hired = state.hiredMercs.find(mer => mer.id === t.id);
                                if (hired) {
                                    hired.currentHp = 0;
                                    hired.status = 'recovering';
                                }
                            }
                        }

                        let nx = t.x + (Math.random() > 0.5 ? 1 : -1);
                        let ny = t.y;
                        if (state.combatMap[ny] && state.combatMap[ny][nx] !== '#' && !state.combatEntities.some(e => e.x === nx && e.y === ny)) {
                            enemy.x = nx;
                            enemy.y = ny;
                        } else {
                            nx = t.x;
                            ny = t.y + (Math.random() > 0.5 ? 1 : -1);
                            if (state.combatMap[ny] && state.combatMap[ny][nx] !== '#' && !state.combatEntities.some(e => e.x === nx && e.y === ny)) {
                                enemy.x = nx;
                                enemy.y = ny;
                            }
                        }
                    } else {
                        moveEnemy(enemy, t);
                    }
                }
            } else if (c === 'corpo_plaza') {
                if (state.combatTurns % 3 === 0) {
                    for (let i = 0; i < 3; i++) {
                        const rx = 1 + Math.floor(Math.random() * 18);
                        const ry = 1 + Math.floor(Math.random() * 13);
                        if (state.combatMap[ry] && state.combatMap[ry][rx] === '.') state.combatMap[ry][rx] = '*';
                    }
                    logMessage('ICE-Breaker deployed thermal traps!', 'warn');
                }
                moveEnemy(enemy, t);
            } else if (c === 'blackwall') {
                // Phase shifts
                enemy.phaseTurns = (enemy.phaseTurns || 0) + 1;
                if (enemy.phaseTurns >= 4) {
                    enemy.phaseTurns = 0;
                    enemy.immunePhysical = !enemy.immunePhysical;
                    enemy.immuneDigital = !enemy.immuneDigital;
                    if (enemy.immunePhysical) logMessage(`<span class="glitch-text">[!] BABEL altera sua matriz. IMUNE A DANO FÍSICO.</span>`, 'warn', true);
                    else logMessage(`<span class="glitch-text">[!] BABEL ergue a Blackwall. IMUNE A QUICKHACKS.</span>`, 'warn', true);
                    triggerScreenGlitch(200);
                }

                // Sector Deletion
                if (state.combatTurns % 3 === 0) {
                    let deleted = 0;
                    for (let i = 0; i < 20; i++) {
                        const rx = p.x + (Math.floor(Math.random() * 5) - 2);
                        const ry = p.y + (Math.floor(Math.random() * 5) - 2);
                        if (state.combatMap[ry] && state.combatMap[ry][rx] === '.' && !(rx === p.x && ry === p.y)) {
                            state.combatMap[ry][rx] = 'Ø';
                            deleted++;
                            if (deleted >= 2) break;
                        }
                    }
                    if (deleted > 0) logMessage(`<span class="glitch-text" style="color:red;">[!] BABEL deletou setores do mapa! Evite o Vazio (Ø).</span>`, 'warn', true);
                }

                // 4th Wall Hack
                if ((enemy.hp <= 2500 && !enemy.hack1) || (enemy.hp <= 1000 && !enemy.hack2)) {
                    if (enemy.hp <= 1000) enemy.hack2 = true;
                    else enemy.hack1 = true;

                    triggerScreenGlitch(1500);
                    logMessage(`<span class="glitch-text" style="color:#0ff; font-weight:bold;">[§#@] Y0U C4NN0T H3AL WH4T 1S ALR3ADY D3AD. INVENTÁRIO BLOQUEADO.</span>`, 'warn', true);

                    state.inventoryBlocked = 2;
                    renderInventory();
                }

                moveEnemy(enemy, t);
            }
        } else {
            moveEnemy(enemy, t);
        }
    }
}

function checkCombatState() {
    const enemies = state.combatEntities.filter(e => e.type === 'enemy');
    if (state.currentHp <= 0) {
        logMessage(`SYSTEM FAILURE. FLATLINE DETECTED.`, 'warn');
        state.inCombat = false;
        state.isBossFight = false;
        state.currentHp = Math.floor(getMaxHp() * 0.2);
        logMessage(`Emergency trauma team extracted you. (HP penalized)`, 'system');
        if (els.bossHp) els.bossHp.style.display = 'none';
    } else if (enemies.length === 0) {
        const isB = state.isBossFight;
        if (isB) {
            logMessage(`BOSS DEFEATED!`, 'event');
            if (!state.defeatedBosses.includes(state.currentCity)) state.defeatedBosses.push(state.currentCity);
            if (state.currentCity === 'kabuki') {
                if (!state.unlockedDistricts.includes('japantown')) state.unlockedDistricts.push('japantown');
                state.inventory.push({ id: 'scav_plating', name: 'Scavenger Scrap-Plating', type: 'armor', qty: 1 });
            } else if (state.currentCity === 'japantown') {
                if (!state.unlockedDistricts.includes('pacifica')) state.unlockedDistricts.push('pacifica');
                state.inventory.push({ id: 'monowire_mk2', name: 'Monowire Mk.II', type: 'weapon', qty: 1 });
            } else if (state.currentCity === 'pacifica') {
                if (!state.unlockedDistricts.includes('corpo_plaza')) state.unlockedDistricts.push('corpo_plaza');
                state.inventory.push({ id: 'encrypted_shard', name: 'Encrypted Shard', type: 'consumable', qty: 1 });
            } else if (state.currentCity === 'corpo_plaza') {
                if (!state.unlockedDistricts.includes('blackwall')) state.unlockedDistricts.push('blackwall');
                logMessage(`MASSIVE PRESTIGE: ICE-BREAKER DEFEATED. THE BLACKWALL AWAITS.`, 'event');
            } else if (state.currentCity === 'dogtown') {
                state.inventory.push({ id: 'sandevistan_spine', name: 'Sandevistan Neural-Spine', type: 'cyberware', qty: 1 });
                state.bytes += 15000;
                state.reputation.nullSec += 20;
                logMessage(`[nullSec Rep] Faction Reputation +20!`, 'event');
            } else if (state.currentCity === 'blackwall') {
                state.babelDefeated = true;
                state.bytes += 100000;
                state.reputation.nullSec = 100;
                const ntDrop = 10;
                state.neuroTokens = (state.neuroTokens || 0) + ntDrop;
                logMessage(`[!] ULTRA-RARE REWARD: Boss dropped ${ntDrop} Neuro-Tokens!`, 'event');
                logMessage(`[!] BABEL SINGULARITY COLLAPSED. ENDGAME PROTOCOL INITIATED.`, 'event');
                state.inCombat = false;
                state.isBossFight = false;
                if (els.bossHp) els.bossHp.style.display = 'none';
                saveGame();
                initiateEndgameProtocol();
                return;
            }

            // Neuro-Token Drop
            const ntDrop = (state.currentCity === 'blackwall') ? 10 : 3;
            state.neuroTokens += ntDrop;
            logMessage(`[!] ULTRA-RARE REWARD: Boss dropped ${ntDrop} Neuro-Tokens!`, 'event');

            // Ghost Fragment Drop
            const fragItem = state.inventory.find(i => i.id === 'core_ghost_fragment');
            if (fragItem) fragItem.qty++;
            else state.inventory.push({ id: 'core_ghost_fragment', name: 'Core Ghost Fragment', type: 'junk', qty: 1 });
            logMessage(`[!] LORE ACQUIRED: CORE GHOST FRAGMENT DROP.`, 'event');
        }

        logMessage(`INCURSION SUCCESSFUL. Sector cleared.`, 'event');
        state.inCombat = false;
        state.isBossFight = false;
        if (els.bossHp) els.bossHp.style.display = 'none';

        let rew = DISTRICTS[state.currentCity].enemyHp * 5;
        if (isB) rew *= 5;
        state.bytes += rew;
        logMessage(`Extracted ${rew} $B from local network.`, 'event');
        renderAll();
    }
}

export function handleMobileActionButton() {
    if (!state.inCombat || state.currentHp <= 0) return;
    const p = state.combatEntities.find(e => e.type === 'player');
    if (p && state.currentRam >= 1) {
        const hasTargetInRange = state.combatEntities.some(
            e => e.type === 'enemy' && (Math.abs(p.x - e.x) + Math.abs(p.y - e.y) <= 2)
        );
        if (hasTargetInRange) {
            combatQuickhack();
            return;
        }
    }
    handleCombatInput(0, 0);
}

export function bindCombatTouchControls() {
    const dpadUp = document.getElementById('dpad-up');
    const dpadDown = document.getElementById('dpad-down');
    const dpadLeft = document.getElementById('dpad-left');
    const dpadRight = document.getElementById('dpad-right');
    const dpadAction = document.getElementById('dpad-action');

    if (dpadUp) dpadUp.addEventListener('click', () => handleCombatInput(0, -1));
    if (dpadDown) dpadDown.addEventListener('click', () => handleCombatInput(0, 1));
    if (dpadLeft) dpadLeft.addEventListener('click', () => handleCombatInput(-1, 0));
    if (dpadRight) dpadRight.addEventListener('click', () => handleCombatInput(1, 0));
    if (dpadAction) dpadAction.addEventListener('click', handleMobileActionButton);
}
