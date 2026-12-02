import { SAVE_KEY, defaultState, state, resetState } from './state.js';

const OFFLINE_MIN_SECONDS = 60;
const OFFLINE_MAX_SECONDS = 28800; // 8 hours cap
const OFFLINE_EFFICIENCY = 0.5;

let suppressAutoSave = false;

export function setSuppressAutoSave(value) {
    suppressAutoSave = Boolean(value);
}

function deepMergeOverDefaults(defaultsObj, savedObj) {
    const merged = structuredClone(defaultsObj);
    if (!savedObj || typeof savedObj !== 'object' || Array.isArray(savedObj)) {
        return merged;
    }

    for (const [key, val] of Object.entries(savedObj)) {
        if (val === undefined) continue;
        if (
            val !== null &&
            typeof val === 'object' &&
            !Array.isArray(val) &&
            merged[key] !== null &&
            typeof merged[key] === 'object' &&
            !Array.isArray(merged[key])
        ) {
            merged[key] = deepMergeOverDefaults(merged[key], val);
        } else {
            merged[key] = structuredClone(val);
        }
    }
    return merged;
}

function applySafeStateMigrations(rawSaved) {
    const now = Date.now();
    const baseDefaults = structuredClone(defaultState);
    baseDefaults.lastSaveTime = now;

    const merged = deepMergeOverDefaults(baseDefaults, rawSaved);

    // Ensure arrays and nested structures remain valid even on partial v1.0 saves
    if (!merged.equipment || typeof merged.equipment !== 'object') {
        merged.equipment = { weapon: null, armor: null };
    }
    if (!Array.isArray(merged.unlockedDistricts)) merged.unlockedDistricts = ['kabuki'];
    if (!Array.isArray(merged.defeatedBosses)) merged.defeatedBosses = [];
    if (!Array.isArray(merged.completedQuests)) merged.completedQuests = [];
    if (!Array.isArray(merged.dataShards)) merged.dataShards = [];
    if (!Array.isArray(merged.inventory)) merged.inventory = [];
    if (!Array.isArray(merged.hiredMercs)) merged.hiredMercs = [];
    if (!Array.isArray(merged.bbsReadPosts)) merged.bbsReadPosts = [];

    // Migrate v1.0 saves that had a playerClass before isInitialized/gender existed
    if (merged.playerClass && rawSaved.isInitialized === undefined) {
        merged.isInitialized = true;
    }
    if (merged.isInitialized && !merged.gender) {
        merged.gender = 'male';
    }

    // Transient combat/invasion safety resets on reload
    merged.isBossFight = false;
    merged.isInvaded = false;
    merged.heat = Math.min(Number(merged.heat) || 0, 99);

    if (typeof rawSaved.lastSaveTime !== 'number' || !Number.isFinite(rawSaved.lastSaveTime)) {
        merged.lastSaveTime = now;
    }

    for (const key of Object.keys(state)) {
        delete state[key];
    }
    Object.assign(state, merged);
}

export function saveGame() {
    if (suppressAutoSave) return;
    try {
        state.lastSaveTime = Date.now();
        localStorage.setItem(SAVE_KEY, JSON.stringify(state));
    } catch (e) {
        console.warn('LocalStorage is disabled or restricted. Save failed.');
    }
}

export function loadGame() {
    let saved = null;
    try {
        saved = localStorage.getItem(SAVE_KEY);
    } catch (e) {
        console.warn('LocalStorage is disabled or restricted. Load failed.');
    }

    if (saved) {
        try {
            const parsed = JSON.parse(saved);
            if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
                throw new Error('Invalid root save object');
            }
            applySafeStateMigrations(parsed);
            return 'restored';
        } catch (e) {
            resetState();
            return 'corrupted';
        }
    }

    return 'new';
}

export function calculateOfflineProgress(targetState, bytesPerSecond) {
    if (!targetState || !targetState.isInitialized) return null;

    const now = Date.now();
    const lastTime = typeof targetState.lastSaveTime === 'number' && Number.isFinite(targetState.lastSaveTime)
        ? targetState.lastSaveTime
        : now;

    const elapsedSec = Math.floor((now - lastTime) / 1000);
    targetState.lastSaveTime = now;

    if (elapsedSec < OFFLINE_MIN_SECONDS) {
        return null;
    }

    const cappedSec = Math.min(elapsedSec, OFFLINE_MAX_SECONDS);
    const rate = Math.max(0, Number(bytesPerSecond) || 0);
    const earnedBytes = Math.floor(cappedSec * rate * OFFLINE_EFFICIENCY);

    // Crucial Balance Rule: Only add Bytes — NEVER add Heat, trigger MaxTac invasions, or trigger I.Actopus
    targetState.bytes += earnedBytes;

    const hours = Math.floor(cappedSec / 3600);
    const minutes = Math.floor((cappedSec % 3600) / 60);
    const message = `[ SISTEMA RETOMADO: ${hours}h ${minutes}m em standby | +${earnedBytes} Bytes minerados pelo Cr4ck3rB0T ]`;

    return {
        elapsedSec,
        cappedSec,
        hours,
        minutes,
        earnedBytes,
        message
    };
}

export function exportSaveBase64(targetState = state) {
    const snapshot = { ...targetState, lastSaveTime: Date.now() };
    const json = JSON.stringify(snapshot);
    const bytes = new TextEncoder().encode(json);
    let binary = '';
    for (let i = 0; i < bytes.length; i++) {
        binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary);
}

export function validateSavePayload(parsed) {
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
        return { valid: false, error: 'Formato inválido: o código não representa um objeto de save.' };
    }
    if (typeof parsed.bytes !== 'number' || !Number.isFinite(parsed.bytes) || parsed.bytes < 0) {
        return { valid: false, error: 'Dados corrompidos: campo "bytes" ausente ou inválido.' };
    }
    if (typeof parsed.alias !== 'string' || parsed.alias.trim().length === 0) {
        return { valid: false, error: 'Dados corrompidos: campo "alias" ausente ou inválido.' };
    }
    if (parsed.unlockedDistricts !== undefined && !Array.isArray(parsed.unlockedDistricts)) {
        return { valid: false, error: 'Dados corrompidos: lista de distritos inválida.' };
    }
    if (parsed.inventory !== undefined && !Array.isArray(parsed.inventory)) {
        return { valid: false, error: 'Dados corrompidos: inventário inválido.' };
    }
    return { valid: true, error: null };
}

export function importSaveBase64(base64String) {
    const cleaned = typeof base64String === 'string' ? base64String.trim() : '';
    if (!cleaned) {
        throw new Error('Insira um código Base64 antes de importar.');
    }

    let jsonStr;
    try {
        const binary = atob(cleaned);
        const bytes = new Uint8Array(binary.length);
        for (let i = 0; i < binary.length; i++) {
            bytes[i] = binary.charCodeAt(i);
        }
        jsonStr = new TextDecoder('utf-8', { fatal: true }).decode(bytes);
        // Transparent fallback for v1.0 URI-encoded engrams
        if (jsonStr.startsWith('%7B')) {
            jsonStr = decodeURIComponent(jsonStr);
        }
    } catch (e) {
        throw new Error('Código Base64 inválido ou corrompido.');
    }

    let parsed;
    try {
        parsed = JSON.parse(jsonStr);
    } catch (e) {
        throw new Error('Falha ao ler JSON: dados de save corrompidos.');
    }

    const check = validateSavePayload(parsed);
    if (!check.valid) {
        throw new Error(check.error);
    }

    applySafeStateMigrations(parsed);
    state.lastSaveTime = Date.now();
    saveGame();
    setSuppressAutoSave(true);
    return true;
}

export function clearStorage() {
    setSuppressAutoSave(true);
    try {
        localStorage.removeItem(SAVE_KEY);
    } catch (e) {
        console.warn('Failed to clear LocalStorage.');
    }
}

// Legacy aliases kept for internal compatibility
export const encodeEngram = () => exportSaveBase64(state);
export const importEngramData = (encoded) => importSaveBase64(encoded);
