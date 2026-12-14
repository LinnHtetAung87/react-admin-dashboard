// Frontend half of the optional Neon server sync (see api/store.js).
//
// Everything here is best-effort: any failure (no DATABASE_URL on the
// server, offline, `vite dev` without the serverless function, ...) leaves
// the app running on localStorage exactly as before. Demo accounts/roles
// never depend on this module.
//
// Synced slices: products, orders, and content { settings, users,
// permissions }. Deliberately NOT synced: customer accounts (they hold
// password hashes), cart, sessions and "my orders" — those stay per-browser.

export const SYNC_ENABLED_KEY = 'rad_sync_enabled';
export const SYNC_TOKEN_KEY = 'rad_sync_token';
export const SYNC_DEBOUNCE_MS = 800;

const ENDPOINT = '/api/store';
const TIMEOUT_MS = 10000;

export function loadSyncEnabled() {
    try {
        // Default on: sync only actually happens when the server reports
        // configured:true, so this is a no-op for localStorage-only deploys.
        return localStorage.getItem(SYNC_ENABLED_KEY) !== 'off';
    } catch {
        return true;
    }
}

export function saveSyncEnabled(enabled) {
    try { localStorage.setItem(SYNC_ENABLED_KEY, enabled ? 'on' : 'off'); } catch { /* quota */ }
}

export function loadSyncToken() {
    try { return localStorage.getItem(SYNC_TOKEN_KEY) || ''; } catch { return ''; }
}

export function saveSyncToken(token) {
    try {
        if (token) localStorage.setItem(SYNC_TOKEN_KEY, token);
        else localStorage.removeItem(SYNC_TOKEN_KEY);
    } catch { /* quota */ }
}

async function request(method, payload, { keepalive = false } = {}) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
    try {
        const token = loadSyncToken();
        const res = await fetch(ENDPOINT, {
            method,
            headers: {
                ...(payload ? { 'Content-Type': 'application/json' } : {}),
                ...(token ? { 'x-store-token': token } : {}),
            },
            body: payload ? JSON.stringify(payload) : undefined,
            signal: controller.signal,
            // Lets a final push survive page unload (payload must be small).
            keepalive,
        });
        const text = await res.text();
        let data = null;
        try { data = JSON.parse(text); } catch { /* not JSON: no API here */ }
        return { status: res.status, data };
    } finally {
        clearTimeout(timer);
    }
}

// Returns { configured, products, orders, content, updatedAt }.
// configured:false covers "no DATABASE_URL", "no serverless function"
// (vite dev / static preview) and "endpoint missing" — all local-only.
// Throws only when a configured server answered with an error, or the
// network itself failed.
export async function fetchServerState() {
    let result;
    try {
        result = await request('GET');
    } catch (err) {
        if (err.name === 'AbortError') throw new Error('Server sync timed out');
        throw new Error('Could not reach the server');
    }
    const { status, data } = result;
    if (!data || typeof data.configured !== 'boolean') {
        // HTML fallback page, 404, etc. — there is no sync API deployed.
        return { configured: false, products: null, orders: null, content: null, updatedAt: null };
    }
    if (status !== 200) throw new Error(data.error || `Server sync failed (HTTP ${status})`);
    return data;
}

// Push a full snapshot { products, orders, content }. Resolves with the
// server response; throws with a readable message on failure.
export async function pushServerState(snapshot, options) {
    let result;
    try {
        result = await request('PUT', snapshot, options);
    } catch (err) {
        if (err.name === 'AbortError') throw new Error('Server sync timed out');
        throw new Error('Could not reach the server');
    }
    const { status, data } = result;
    if (!data || typeof data.configured !== 'boolean') {
        return { configured: false, saved: false };
    }
    if (status !== 200 || data.saved === false) {
        if (data.configured === false) return data; // local-only: not an error
        throw new Error(data.error || `Server sync failed (HTTP ${status})`);
    }
    return data;
}
