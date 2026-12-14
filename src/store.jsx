import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { toast } from 'react-toastify';
import {
    SYNC_DEBOUNCE_MS, fetchServerState, loadSyncEnabled, pushServerState, saveSyncEnabled,
} from './serverSync';

const StoreContext = createContext(null);
export const useStore = () => useContext(StoreContext);

export const DEMO_CUSTOMER = { name: 'Demo Customer', email: 'customer@demo.com', password: 'customer123' };

// Demo-only password hashing for localStorage accounts. This is not a
// substitute for server-side authentication in a real production system.
export function hashPassword(password) {
    const input = `linn-tech-store::${password}`;
    let h1 = 0xdeadbeef;
    let h2 = 0x41c6ce57;
    for (let i = 0; i < input.length; i += 1) {
        const ch = input.charCodeAt(i);
        h1 = Math.imul(h1 ^ ch, 2654435761);
        h2 = Math.imul(h2 ^ ch, 1597334677);
    }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    return `demo-hash-${(h2 >>> 0).toString(16).padStart(8, '0')}${(h1 >>> 0).toString(16).padStart(8, '0')}`;
}

export const DEMO_ACCOUNTS = [
    { name: 'Linn Htet Aung', email: 'admin@demo.com', password: 'admin123', role: 'Admin' },
    { name: 'May Thazin', email: 'manager@demo.com', password: 'manager123', role: 'Manager' },
    { name: 'Ko Zaw', email: 'staff@demo.com', password: 'staff123', role: 'Staff' },
];

const daysAgo = (n) => {
    const d = new Date();
    d.setDate(d.getDate() - n);
    return d.toISOString().slice(0, 10);
};

const seedUsers = [
    { id: 1, name: 'Linn Htet Aung', email: 'admin@demo.com', role: 'Admin', status: 'Active', joined: daysAgo(320) },
    { id: 2, name: 'May Thazin', email: 'manager@demo.com', role: 'Manager', status: 'Active', joined: daysAgo(280) },
    { id: 3, name: 'Ko Zaw', email: 'staff@demo.com', role: 'Staff', status: 'Active', joined: daysAgo(210) },
    { id: 4, name: 'Aung Khant', email: 'aung.khant@example.com', role: 'Customer', status: 'Active', joined: daysAgo(150) },
    { id: 5, name: 'Su Myat', email: 'su.myat@example.com', role: 'Customer', status: 'Active', joined: daysAgo(132) },
    { id: 6, name: 'Thura Lin', email: 'thura.lin@example.com', role: 'Customer', status: 'Active', joined: daysAgo(118) },
    { id: 7, name: 'Nilar Win', email: 'nilar.win@example.com', role: 'Staff', status: 'Active', joined: daysAgo(96) },
    { id: 8, name: 'Pyae Sone', email: 'pyae.sone@example.com', role: 'Customer', status: 'Suspended', joined: daysAgo(88) },
    { id: 9, name: 'Ei Mon', email: 'ei.mon@example.com', role: 'Customer', status: 'Active', joined: daysAgo(74) },
    { id: 10, name: 'Htet Wai', email: 'htet.wai@example.com', role: 'Manager', status: 'Active', joined: daysAgo(61) },
    { id: 11, name: 'Chaw Su', email: 'chaw.su@example.com', role: 'Customer', status: 'Active', joined: daysAgo(45) },
    { id: 12, name: 'Min Thu', email: 'min.thu@example.com', role: 'Customer', status: 'Active', joined: daysAgo(30) },
    { id: 13, name: 'Yadanar Moe', email: 'yadanar.moe@example.com', role: 'Customer', status: 'Active', joined: daysAgo(18) },
    { id: 14, name: 'Kaung Myat', email: 'kaung.myat@example.com', role: 'Customer', status: 'Active', joined: daysAgo(6) },
];

const seedCustomers = [
    {
        id: 1,
        name: DEMO_CUSTOMER.name,
        email: DEMO_CUSTOMER.email,
        passwordHash: hashPassword(DEMO_CUSTOMER.password),
        joined: daysAgo(30),
    },
];

const seedProducts = [
    { id: 1, name: 'Wireless Noise-Cancelling Headphones', category: 'Audio', price: 59.99, stock: 42, rating: 4.8, visible: true, emoji: '🎧', image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=80', description: 'Silence, tailored. Adaptive noise cancelling melts the world away while custom 40mm drivers render every note in warm, detailed sound. Forty hours of battery, plush memory-foam cushions and Bluetooth 5.3 multipoint — crafted for long journeys and longer playlists.' },
    { id: 2, name: 'Smart Watch Series 5', category: 'Wearables', price: 129.0, stock: 25, rating: 4.6, visible: true, emoji: '⌚', image: 'https://images.unsplash.com/photo-1579586337278-3befd40fd17a?auto=format&fit=crop&w=900&q=80', description: 'Time, beautifully kept. A luminous AMOLED display sits within a polished case that tracks heart rate, sleep and over one hundred workouts with quiet precision. Five atmospheres of water resistance and a week of battery make it an elegant companion, day and night.' },
    { id: 3, name: 'Mechanical Keyboard RGB', category: 'Gaming', price: 74.5, stock: 18, rating: 4.7, visible: true, emoji: '⌨️', image: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=900&q=80', description: 'A keyboard with presence. Hot-swappable mechanical switches deliver a deep, satisfying keystroke, framed by an aluminium body and per-key RGB that glows like candlelight. Connect by cable, Bluetooth or 2.4GHz — and make every desk feel like a studio.' },
    { id: 4, name: 'USB-C 7-in-1 Hub', category: 'Accessories', price: 34.99, stock: 67, rating: 4.5, visible: true, emoji: '🔌', image: 'https://images.unsplash.com/photo-1583863788434-e58a36330cf0?auto=format&fit=crop&w=900&q=80', description: 'One cable, every connection. This precision-milled hub adds 4K HDMI, two USB-A ports, SD and microSD readers and 100W pass-through charging to any USB-C laptop. Slim enough for a jacket pocket, finished to sit proudly beside your finest devices.' },
    { id: 5, name: 'Adjustable Laptop Stand', category: 'Accessories', price: 42.0, stock: 0, rating: 4.4, visible: true, emoji: '💻', image: 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=900&q=80', description: 'Posture, perfected. Six angles of elevation raise your screen to eye level, easing neck and shoulders through the longest working day. Cut from a single sheet of aluminium with silicone pads that grip without marking — folds flat for travel.' },
    { id: 6, name: 'Portable Bluetooth Speaker', category: 'Audio', price: 39.99, stock: 53, rating: 4.6, visible: true, emoji: '🔊', image: 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?auto=format&fit=crop&w=900&q=80', description: 'Room-filling sound, pocket-sized. Dual drivers and a passive bass radiator produce a surprisingly rich, warm tone, while IPX7 waterproofing shrugs off poolside splashes. Twenty-four hours of playtime, wrapped in a soft-touch fabric finish.' },
    { id: 7, name: 'Smart LED Light Strip 5m', category: 'Home', price: 24.99, stock: 88, rating: 4.3, visible: true, emoji: '💡', image: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=900&q=80', description: 'Light as atmosphere. Five metres of addressable LEDs wash your room in sixteen million colours, from a candlelit amber to a gallery white. Control by app or voice, sync to music, and set scenes that turn evenings into occasions.' },
    { id: 8, name: 'Wireless Gaming Mouse', category: 'Gaming', price: 49.99, stock: 31, rating: 4.7, visible: true, emoji: '🖱️', image: 'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?auto=format&fit=crop&w=900&q=80', description: 'Precision in the palm. A 26,000 DPI optical sensor tracks every flick with flawless accuracy, in a feather-light shell sculpted for hours of play. Tri-mode connection and ninety hours of battery keep you untethered and unbeaten.' },
    { id: 9, name: 'Fitness Tracker Band', category: 'Wearables', price: 29.99, stock: 74, rating: 4.2, visible: true, emoji: '🏃', image: 'https://images.unsplash.com/photo-1575311373937-040b8e1fd5b6?auto=format&fit=crop&w=900&q=80', description: 'Wellness, worn lightly. Steps, sleep, heart rate and blood oxygen are measured around the clock and distilled into gentle, useful insight. Fourteen days between charges, in a band so slim you will forget it is there.' },
    { id: 10, name: 'Electric Kettle 1.7L', category: 'Home', price: 27.5, stock: 40, rating: 4.5, visible: false, emoji: '🫖', image: 'https://images.unsplash.com/photo-1594213114663-d94db9b17125?auto=format&fit=crop&w=900&q=80', description: 'The ritual of tea, refined. A 1.7-litre rapid-boil element with precise temperature control from 40 to 100 degrees — perfect for delicate green teas and bold coffee alike. Brushed steel, a counterbalanced handle, and a quiet, confident pour.' },
    { id: 11, name: 'True Wireless Earbuds', category: 'Audio', price: 45.0, stock: 59, rating: 4.6, visible: true, emoji: '🎵', image: 'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?auto=format&fit=crop&w=900&q=80', description: 'Music, set free. Feather-light buds with environmental noise cancellation for crystal-clear calls and a sound signature tuned for warmth and detail. Wireless charging, thirty hours with the case, and a fit that disappears.' },
    { id: 12, name: 'Gaming Controller Pro', category: 'Gaming', price: 64.99, stock: 22, rating: 4.8, visible: true, emoji: '🎮', image: 'https://images.unsplash.com/photo-1606144042614-b2417e99c4e3?auto=format&fit=crop&w=900&q=80', description: 'Control, elevated. Hall-effect sticks that never drift, remappable back buttons and trigger stops for competitive play — all in a soft-touch shell that feels bespoke. Pairs in seconds with PC, console and mobile.' },
];

const seedOrders = [
    { id: 1012, customer: 'Aung Khant', email: 'aung.khant@example.com', items: [{ productId: 1, name: 'Wireless Noise-Cancelling Headphones', price: 59.99, qty: 1 }], total: 59.99, status: 'Delivered', date: daysAgo(1) },
    { id: 1011, customer: 'May Thazin', email: 'may.thazin@example.com', items: [{ productId: 2, name: 'Smart Watch Series 5', price: 129.0, qty: 1 }], total: 129.0, status: 'Shipped', date: daysAgo(1) },
    { id: 1010, customer: 'Ko Zaw', email: 'ko.zaw@example.com', items: [{ productId: 3, name: 'Mechanical Keyboard RGB', price: 74.5, qty: 1 }, { productId: 8, name: 'Wireless Gaming Mouse', price: 49.99, qty: 1 }], total: 124.49, status: 'Processing', date: daysAgo(2) },
    { id: 1009, customer: 'Su Myat', email: 'su.myat@example.com', items: [{ productId: 4, name: 'USB-C 7-in-1 Hub', price: 34.99, qty: 2 }], total: 74.97, status: 'Delivered', date: daysAgo(3) },
    { id: 1008, customer: 'Thura Lin', email: 'thura.lin@example.com', items: [{ productId: 12, name: 'Gaming Controller Pro', price: 64.99, qty: 1 }], total: 64.99, status: 'Delivered', date: daysAgo(4) },
    { id: 1007, customer: 'Ei Mon', email: 'ei.mon@example.com', items: [{ productId: 7, name: 'Smart LED Light Strip 5m', price: 24.99, qty: 3 }], total: 74.97, status: 'Shipped', date: daysAgo(5) },
    { id: 1006, customer: 'Chaw Su', email: 'chaw.su@example.com', items: [{ productId: 11, name: 'True Wireless Earbuds', price: 45.0, qty: 1 }], total: 49.99, status: 'Delivered', date: daysAgo(6) },
    { id: 1005, customer: 'Min Thu', email: 'min.thu@example.com', items: [{ productId: 6, name: 'Portable Bluetooth Speaker', price: 39.99, qty: 1 }], total: 44.98, status: 'Cancelled', date: daysAgo(8) },
    { id: 1004, customer: 'Yadanar Moe', email: 'yadanar.moe@example.com', items: [{ productId: 9, name: 'Fitness Tracker Band', price: 29.99, qty: 2 }], total: 59.98, status: 'Delivered', date: daysAgo(24) },
    { id: 1003, customer: 'Kaung Myat', email: 'kaung.myat@example.com', items: [{ productId: 1, name: 'Wireless Noise-Cancelling Headphones', price: 59.99, qty: 1 }, { productId: 11, name: 'True Wireless Earbuds', price: 45.0, qty: 1 }], total: 104.99, status: 'Delivered', date: daysAgo(52) },
    { id: 1002, customer: 'Nilar Win', email: 'nilar.win@example.com', items: [{ productId: 2, name: 'Smart Watch Series 5', price: 129.0, qty: 1 }], total: 129.0, status: 'Delivered', date: daysAgo(83) },
    { id: 1001, customer: 'Htet Wai', email: 'htet.wai@example.com', items: [{ productId: 8, name: 'Wireless Gaming Mouse', price: 49.99, qty: 2 }], total: 99.98, status: 'Delivered', date: daysAgo(118) },
];

export const DEFAULT_HERO_IMAGE = 'https://images.unsplash.com/photo-1547996160-81dfa63595aa?auto=format&fit=crop&w=1400&q=80';

export const seedSettings = {
    storeName: 'Linn Tech Store',
    announcement: 'Complimentary delivery on orders over £50',
    announcementOn: true,
    maintenance: false,
    theme: 'light',
    deliveryFee: 4.99,
    freeDeliveryThreshold: 50,
    // Frontend design (Admin → Design). Empty logoText/heroEyebrow fall
    // back to the store name so renaming the store stays in step.
    logoText: '',
    heroEyebrow: '',
    heroHeadline: 'The Art of *Everyday* Luxury',
    heroSub: 'Discover a curated collection of fine technology — considered design, honest prices, delivered with care across the UK.',
    heroImage: DEFAULT_HERO_IMAGE,
    showHero: true,
    accentColor: '#a98a56',
    redColor: '#b71234',
    bgColor: '#faf8f3',
    displayFont: 'Cormorant Garamond',
    footerText: 'Objects of desire, crafted for the modern connoisseur. Quality tech, honest prices, fast UK delivery.',
    showCategories: true,
    productsPerRow: 4,
    headerBg: '#faf8f3',
    footerBg: '#141414',
    announcementBg: '#141414',
    announcementTextColor: '#e9e2d2',
    buttonColor: '#141414',
    cardBg: '#ffffff',
    heroAlign: 'left',
    showMenuCategories: true,
    banners: [
        {
            id: 1,
            type: 'image-text',
            title: 'The Winter Edit',
            body: 'Considered pieces for the season — complimentary delivery on orders over £50.',
            buttonText: 'Discover More',
            buttonLink: '/shop',
            image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=1200&q=80',
            bgColor: '#141414',
            textColor: '#f2ede3',
            position: 'below-hero',
            visible: true,
        },
    ],
};

// --- Role permissions (Admin → Roles) ---
// Admin always has every permission and cannot be edited or locked out.
export const PERMISSIONS = [
    { key: 'products.create', label: 'Create products', group: 'Products' },
    { key: 'products.edit', label: 'Edit products', group: 'Products' },
    { key: 'products.delete', label: 'Delete products', group: 'Products' },
    { key: 'products.visibility', label: 'Show / hide products on storefront', group: 'Products' },
    { key: 'users.create', label: 'Create users', group: 'Users' },
    { key: 'users.edit', label: 'Edit users', group: 'Users' },
    { key: 'users.delete', label: 'Delete users', group: 'Users' },
    { key: 'orders.view', label: 'View orders', group: 'Orders' },
    { key: 'orders.status', label: 'Change order status', group: 'Orders' },
    { key: 'orders.export', label: 'Export orders to CSV', group: 'Orders' },
    { key: 'customers.view', label: 'View customers', group: 'Customers & Analytics' },
    { key: 'analytics.view', label: 'View analytics', group: 'Customers & Analytics' },
    { key: 'settings.site', label: 'Storefront control (Settings)', group: 'Site' },
    { key: 'settings.design', label: 'Frontend design (Design page)', group: 'Site' },
    { key: 'roles.manage', label: 'Manage roles & permissions', group: 'Site' },
];

const permSet = (on) => Object.fromEntries(PERMISSIONS.map(({ key }) => [key, on.includes(key)]));
export const DEFAULT_PERMISSIONS = {
    // Matches the original hard-coded behaviour.
    Manager: permSet(PERMISSIONS.map((x) => x.key).filter(
        (k) => !['users.delete', 'settings.site', 'settings.design', 'roles.manage'].includes(k)
    )),
    Staff: permSet(['orders.view', 'orders.status', 'customers.view', 'analytics.view']),
};

// Stored matrix merged over defaults, so new permissions gain sane values.
// Used for both localStorage and server-synced permissions.
function mergePermissions(stored) {
    const merge = (role) => ({
        ...DEFAULT_PERMISSIONS[role],
        ...(stored && typeof stored[role] === 'object' ? stored[role] : {}),
    });
    return { Manager: merge('Manager'), Staff: merge('Staff') };
}

function loadPermissions() {
    return mergePermissions(load('rad_permissions', null));
}

const shade = (hex, f) => {
    const m = /^#?([0-9a-f]{6})$/i.exec(hex || '');
    if (!m) return hex;
    const n = parseInt(m[1], 16);
    const ch = (v) => Math.max(0, Math.min(255, Math.round(v * f)));
    return `#${[ch(n >> 16), ch((n >> 8) & 255), ch(n & 255)]
        .map((v) => v.toString(16).padStart(2, '0')).join('')}`;
};

function load(key, fallback) {
    try {
        const raw = localStorage.getItem(key);
        return raw ? JSON.parse(raw) : fallback;
    } catch {
        return fallback;
    }
}

// Migration: returning visitors have older seed data in localStorage.
// Merge the seed photo and the rich seed description into stored products
// that are missing them (matched by id), preserving prices, stock,
// visibility, admin-edited descriptions, orders, users, settings and cart.
function migrateProducts(stored) {
    const seedById = new Map(seedProducts.map((p) => [p.id, p]));
    return stored.map((p) => {
        const seed = seedById.get(p.id);
        if (!seed) return p;
        return {
            ...p,
            image: p.image || seed.image || '',
            description: p.description && p.description.trim() ? p.description : seed.description,
        };
    });
}

function loadProducts() {
    const stored = load('rad_products', null);
    return Array.isArray(stored) ? migrateProducts(stored) : seedProducts;
}

// Migration: older stored settings predate delivery options — fill defaults.
// Also applied to server-synced settings.
function mergeSettings(stored) {
    return stored && typeof stored === 'object' ? { ...seedSettings, ...stored } : seedSettings;
}

function loadSettings() {
    return mergeSettings(load('rad_settings', null));
}

function loadCustomers() {
    const stored = load('rad_customers', null);
    if (!Array.isArray(stored)) return seedCustomers;
    // Migration: older browsers have no customer accounts yet. Add the demo
    // customer without disturbing any accounts already registered.
    if (!stored.some((c) => c.email?.toLowerCase() === DEMO_CUSTOMER.email)) {
        return [...stored, seedCustomers[0]];
    }
    return stored;
}

export function StoreProvider({ children }) {
    const [users, setUsers] = useState(() => load('rad_users', seedUsers));
    const [products, setProducts] = useState(loadProducts);
    const [orders, setOrders] = useState(() => load('rad_orders', seedOrders));
    const [settings, setSettings] = useState(loadSettings);
    const [cart, setCart] = useState(() => load('rad_cart', []));
    const [session, setSession] = useState(() => load('rad_session', null));
    const [myOrderIds, setMyOrderIds] = useState(() => load('rad_my_orders', []));
    const [permissions, setPermissions] = useState(loadPermissions);
    const [customers, setCustomers] = useState(loadCustomers);
    const [customerSession, setCustomerSession] = useState(() => load('rad_customer_session', null));

    // Uploaded images live in localStorage as data URLs — guard the quota.
    const persist = (key, value) => {
        try { localStorage.setItem(key, JSON.stringify(value)); }
        catch (err) {
            console.warn(`Could not persist ${key} (storage full?)`, err);
            if (!persist.warned) {
                persist.warned = true;
                toast.error('Browser storage is full — the last change could not be saved. Try a smaller image.');
            }
        }
    };
    useEffect(() => { persist('rad_users', users); }, [users]);
    useEffect(() => { persist('rad_products', products); }, [products]);
    useEffect(() => { persist('rad_orders', orders); }, [orders]);
    useEffect(() => { persist('rad_settings', settings); }, [settings]);
    useEffect(() => { persist('rad_cart', cart); }, [cart]);
    useEffect(() => { persist('rad_session', session); }, [session]);
    useEffect(() => { persist('rad_my_orders', myOrderIds); }, [myOrderIds]);
    useEffect(() => { persist('rad_permissions', permissions); }, [permissions]);
    useEffect(() => { persist('rad_customers', customers); }, [customers]);
    useEffect(() => { persist('rad_customer_session', customerSession); }, [customerSession]);

    // --- Optional Neon server sync (api/store.js + src/serverSync.js) ---
    // localStorage stays the working copy and the offline fallback. When
    // the server reports configured:true, its copy wins on load and local
    // changes are pushed back debounced. When it reports configured:false
    // (no DATABASE_URL) or is unreachable, nothing changes: demo
    // accounts/roles and every feature keep working exactly as before.
    // Synced: products, orders, settings, users, permissions.
    // Not synced: customers (password hashes), cart, sessions, my orders.
    const [syncEnabled, setSyncEnabledState] = useState(loadSyncEnabled);
    const [sync, setSync] = useState({ status: 'checking', configured: null, lastSyncedAt: null, message: '' });
    const [syncReload, setSyncReload] = useState(0);
    const syncHydratedRef = useRef(false); // initial server load finished
    const syncConfiguredRef = useRef(null); // null = unknown / unreachable
    const lastSyncedJsonRef = useRef(null); // snapshot known to match server
    const pushTimerRef = useRef(null);
    const pushInFlightRef = useRef(false);
    const pushPendingRef = useRef(false);

    // Theme is a per-browser preference, so it is stripped from the shared
    // settings on push and preserved locally when remote settings apply.
    const buildSnapshot = useCallback(() => {
        const { theme, ...sharedSettings } = settings;
        return { products, orders, content: { settings: sharedSettings, users, permissions } };
    }, [products, orders, settings, users, permissions]);
    const buildSnapshotRef = useRef(buildSnapshot);
    buildSnapshotRef.current = buildSnapshot;

    const schedulePushRef = useRef(() => {});
    const pushNow = useCallback(async ({ keepalive = false } = {}) => {
        if (!syncHydratedRef.current || syncConfiguredRef.current !== true) return false;
        if (pushInFlightRef.current) { pushPendingRef.current = true; return false; }
        const snapshot = buildSnapshotRef.current();
        const json = JSON.stringify(snapshot);
        if (json === lastSyncedJsonRef.current) {
            setSync((s) => (s.status === 'synced' ? s : { ...s, status: 'synced', message: '' }));
            return true;
        }
        // keepalive bodies are capped (~64 KB); a bigger final push is
        // skipped rather than failing — the next visit re-syncs on change.
        if (keepalive && json.length > 60000) return false;
        pushInFlightRef.current = true;
        setSync((s) => ({ ...s, status: 'syncing', message: '' }));
        try {
            const result = await pushServerState(snapshot, { keepalive });
            if (!result.configured) {
                syncConfiguredRef.current = false;
                setSync({ status: 'local', configured: false, lastSyncedAt: null, message: '' });
                return false;
            }
            lastSyncedJsonRef.current = json;
            setSync({
                status: 'synced', configured: true,
                lastSyncedAt: result.updatedAt || new Date().toISOString(), message: '',
            });
            return true;
        } catch (err) {
            setSync((s) => ({ ...s, status: 'error', configured: true, message: err.message || 'Server sync failed' }));
            return false;
        } finally {
            pushInFlightRef.current = false;
            if (pushPendingRef.current) {
                pushPendingRef.current = false;
                schedulePushRef.current(0);
            }
        }
    }, []);

    const schedulePush = useCallback((delay = SYNC_DEBOUNCE_MS) => {
        if (pushTimerRef.current) clearTimeout(pushTimerRef.current);
        pushTimerRef.current = setTimeout(() => { pushTimerRef.current = null; pushNow(); }, delay);
    }, [pushNow]);
    schedulePushRef.current = schedulePush;

    // Push local changes, debounced. The JSON comparison in pushNow makes
    // this a no-op for changes that came from the server (no echo loop)
    // and for theme-only changes.
    useEffect(() => {
        if (!syncEnabled || !syncHydratedRef.current || syncConfiguredRef.current !== true) return;
        schedulePush();
    }, [products, orders, settings, users, permissions, syncEnabled, schedulePush]);

    // Initial load (and reload when sync is toggled on / Sync now retries).
    useEffect(() => {
        if (!syncEnabled) {
            setSync((s) => ({ ...s, status: 'disabled', message: '' }));
            return undefined;
        }
        let cancelled = false;
        syncHydratedRef.current = false;
        setSync((s) => ({ ...s, status: 'checking', message: '' }));
        (async () => {
            try {
                const remote = await fetchServerState();
                if (cancelled) return;
                if (!remote.configured) {
                    syncConfiguredRef.current = false;
                    syncHydratedRef.current = true;
                    setSync({ status: 'local', configured: false, lastSyncedAt: null, message: '' });
                    return;
                }
                syncConfiguredRef.current = true;
                // Server wins for slices it has; missing slices keep the
                // local values and are bootstrapped by the push below.
                const local = buildSnapshotRef.current();
                const { theme: _remoteTheme, ...sharedSettings } = mergeSettings(remote.content?.settings);
                const merged = {
                    products: Array.isArray(remote.products) ? migrateProducts(remote.products) : local.products,
                    orders: Array.isArray(remote.orders) ? remote.orders : local.orders,
                    content: {
                        settings: remote.content?.settings ? sharedSettings : local.content.settings,
                        users: Array.isArray(remote.content?.users) ? remote.content.users : local.content.users,
                        permissions: remote.content?.permissions
                            ? mergePermissions(remote.content.permissions)
                            : local.content.permissions,
                    },
                };
                const serverComplete = Array.isArray(remote.products) && Array.isArray(remote.orders)
                    && Boolean(remote.content?.settings) && Array.isArray(remote.content?.users)
                    && Boolean(remote.content?.permissions);
                if (Array.isArray(remote.products)) setProducts(merged.products);
                if (Array.isArray(remote.orders)) setOrders(merged.orders);
                if (remote.content?.settings) {
                    setSettings((s) => ({ ...merged.content.settings, theme: s.theme }));
                }
                if (Array.isArray(remote.content?.users)) setUsers(merged.content.users);
                if (remote.content?.permissions) setPermissions(merged.content.permissions);
                syncHydratedRef.current = true;
                if (serverComplete) {
                    lastSyncedJsonRef.current = JSON.stringify(merged);
                    setSync({
                        status: 'synced', configured: true,
                        lastSyncedAt: remote.updatedAt || null, message: '',
                    });
                } else {
                    lastSyncedJsonRef.current = null;
                    setSync({ status: 'syncing', configured: true, lastSyncedAt: null, message: '' });
                    schedulePushRef.current(0);
                }
            } catch (err) {
                if (cancelled) return;
                // Unreachable/erroring server: stay on localStorage and do
                // not push (configured unknown). Sync now retries the load.
                syncConfiguredRef.current = null;
                syncHydratedRef.current = true;
                setSync({
                    status: 'error', configured: null, lastSyncedAt: null,
                    message: err.message || 'Could not reach the server',
                });
            }
        })();
        return () => { cancelled = true; };
    }, [syncEnabled, syncReload]);

    // Flush a pending debounced push when the page is hidden/closed.
    useEffect(() => {
        if (!syncEnabled) return undefined;
        const flush = () => { pushNow({ keepalive: true }); };
        window.addEventListener('pagehide', flush);
        return () => window.removeEventListener('pagehide', flush);
    }, [syncEnabled, pushNow]);

    const setSyncEnabled = useCallback((enabled) => {
        saveSyncEnabled(enabled);
        if (!enabled) {
            if (pushTimerRef.current) clearTimeout(pushTimerRef.current);
            pushTimerRef.current = null;
            syncHydratedRef.current = false; // block pushes while disabled
        }
        setSyncEnabledState(enabled);
    }, []);

    const syncNow = useCallback(async () => {
        if (!syncEnabled) return;
        if (syncConfiguredRef.current === true && syncHydratedRef.current) {
            if (pushTimerRef.current) clearTimeout(pushTimerRef.current);
            pushTimerRef.current = null;
            await pushNow();
        } else {
            // Local-only or error state: re-check the server (e.g. after
            // DATABASE_URL was added and the site redeployed).
            setSyncReload((n) => n + 1);
        }
    }, [syncEnabled, pushNow]);

    useEffect(() => {
        const root = document.documentElement;
        root.setAttribute('data-bs-theme', settings.theme);
        // Frontend design (Admin → Design) applied via CSS variables.
        // Custom background applies in light mode only; dark mode keeps
        // its palette while the accent/red/font carry over.
        root.style.setProperty('--lux-gold', settings.accentColor || '#a98a56');
        root.style.setProperty('--lux-gold-dark', shade(settings.accentColor || '#a98a56', 0.8));
        root.style.setProperty('--lux-red', settings.redColor || '#b71234');
        root.style.setProperty('--lux-serif', `'${settings.displayFont || 'Cormorant Garamond'}', Georgia, 'Times New Roman', serif`);
        root.style.setProperty('--lux-button', settings.buttonColor || '#141414');
        if (settings.theme === 'dark') {
            ['--lux-ivory', '--bs-body-bg', '--lux-header-bg', '--lux-footer-bg',
                '--lux-announcement-bg', '--lux-announcement-text', '--lux-card-bg']
                .forEach((name) => root.style.removeProperty(name));
        } else {
            root.style.setProperty('--lux-ivory', settings.bgColor || '#faf8f3');
            root.style.setProperty('--bs-body-bg', settings.bgColor || '#faf8f3');
            root.style.setProperty('--lux-header-bg', settings.headerBg || settings.bgColor || '#faf8f3');
            root.style.setProperty('--lux-footer-bg', settings.footerBg || '#141414');
            root.style.setProperty('--lux-announcement-bg', settings.announcementBg || '#141414');
            root.style.setProperty('--lux-announcement-text', settings.announcementTextColor || '#e9e2d2');
            root.style.setProperty('--lux-card-bg', settings.cardBg || '#ffffff');
        }
    }, [settings.theme, settings.accentColor, settings.redColor, settings.bgColor, settings.displayFont,
        settings.headerBg, settings.footerBg, settings.announcementBg, settings.announcementTextColor,
        settings.buttonColor, settings.cardBg]);

    const value = useMemo(() => {
        const role = session?.role;
        const can = (action) => {
            if (!role) return false;
            if (role === 'Admin') return true; // Admin can never be locked out
            if (role === 'Manager' || role === 'Staff') {
                return Boolean(permissions[role]?.[action] ?? DEFAULT_PERMISSIONS[role][action]);
            }
            return false;
        };

        const nextId = (list) => (list.length ? Math.max(...list.map((x) => x.id)) + 1 : 1);
        const currentCustomer = customers.find((c) => c.id === customerSession?.id) || null;

        return {
            users, products, orders, settings, cart, session, myOrderIds, can, permissions,
            customers, customerSession, currentCustomer,
            // Server sync: { enabled, status, configured, lastSyncedAt, message }
            // status: checking | local | synced | syncing | error | disabled
            sync: { ...sync, enabled: syncEnabled },
            setSyncEnabled, syncNow,
            login(email, password) {
                const account = DEMO_ACCOUNTS.find(
                    (a) => a.email.toLowerCase() === email.trim().toLowerCase() && a.password === password
                );
                if (!account) return null;
                const user = { name: account.name, email: account.email, role: account.role };
                setSession(user);
                return user;
            },
            logout() { setSession(null); },
            updateProfile(name, email) {
                setSession((s) => (s ? { ...s, name, email } : s));
            },
            registerCustomer({ name, email, password }) {
                const cleanEmail = email.trim().toLowerCase();
                if (customers.some((c) => c.email.toLowerCase() === cleanEmail)) {
                    return { ok: false, error: 'An account with this email already exists. Please sign in.' };
                }
                const customer = {
                    id: nextId(customers),
                    name: name.trim(),
                    email: cleanEmail,
                    passwordHash: hashPassword(password),
                    joined: new Date().toISOString().slice(0, 10),
                };
                setCustomers((list) => [...list, customer]);
                setCustomerSession({ id: customer.id, email: customer.email });
                return { ok: true, customer };
            },
            loginCustomer(email, password) {
                const cleanEmail = email.trim().toLowerCase();
                const customer = customers.find((c) => c.email.toLowerCase() === cleanEmail);
                if (!customer || customer.passwordHash !== hashPassword(password)) {
                    return { ok: false, error: 'Email or password is incorrect.' };
                }
                setCustomerSession({ id: customer.id, email: customer.email });
                return { ok: true, customer };
            },
            logoutCustomer() { setCustomerSession(null); },
            updateCustomerProfile(id, { name, email }) {
                const cleanEmail = email.trim().toLowerCase();
                if (customers.some((c) => c.id !== id && c.email.toLowerCase() === cleanEmail)) {
                    return { ok: false, error: 'Another account already uses this email.' };
                }
                setCustomers((list) => list.map((c) => (
                    c.id === id ? { ...c, name: name.trim(), email: cleanEmail } : c
                )));
                setCustomerSession((s) => (s?.id === id ? { ...s, email: cleanEmail } : s));
                return { ok: true };
            },
            changeCustomerPassword(id, currentPassword, newPassword) {
                const customer = customers.find((c) => c.id === id);
                if (!customer || customer.passwordHash !== hashPassword(currentPassword)) {
                    return { ok: false, error: 'Current password is incorrect.' };
                }
                setCustomers((list) => list.map((c) => (
                    c.id === id ? { ...c, passwordHash: hashPassword(newPassword) } : c
                )));
                return { ok: true };
            },
            addUser(data) {
                const user = { ...data, id: nextId(users), joined: new Date().toISOString().slice(0, 10) };
                setUsers((u) => [user, ...u]);
                return user;
            },
            updateUser(id, data) {
                setUsers((u) => u.map((x) => (x.id === id ? { ...x, ...data } : x)));
            },
            deleteUser(id) { setUsers((u) => u.filter((x) => x.id !== id)); },
            addProduct(data) {
                const product = { ...data, id: nextId(products) };
                setProducts((p) => [product, ...p]);
                return product;
            },
            updateProduct(id, data) {
                setProducts((p) => p.map((x) => (x.id === id ? { ...x, ...data } : x)));
            },
            deleteProduct(id) { setProducts((p) => p.filter((x) => x.id !== id)); },
            updateOrderStatus(id, status) {
                setOrders((o) => o.map((x) => (x.id === id ? { ...x, status } : x)));
            },
            placeOrder({ customer, email, address, items, total, customerId = null }) {
                const order = {
                    id: nextId(orders),
                    customer, email, address, items, total, customerId,
                    status: 'Processing',
                    date: new Date().toISOString().slice(0, 10),
                };
                setOrders((o) => [order, ...o]);
                setProducts((p) => p.map((prod) => {
                    const line = items.find((i) => i.productId === prod.id);
                    return line ? { ...prod, stock: Math.max(0, prod.stock - line.qty) } : prod;
                }));
                setMyOrderIds((ids) => [order.id, ...ids]);
                setCart([]);
                return order;
            },
            updateSettings(data) { setSettings((s) => ({ ...s, ...data })); },
            updatePermission(role, key, value) {
                if (role !== 'Manager' && role !== 'Staff') return; // Admin is locked
                setPermissions((p) => ({ ...p, [role]: { ...p[role], [key]: value } }));
            },
            resetPermissions() { setPermissions(DEFAULT_PERMISSIONS); },
            toggleTheme() {
                setSettings((s) => ({ ...s, theme: s.theme === 'dark' ? 'light' : 'dark' }));
            },
            addToCart(productId, qty = 1) {
                setCart((c) => {
                    const line = c.find((i) => i.productId === productId);
                    if (line) return c.map((i) => (i.productId === productId ? { ...i, qty: i.qty + qty } : i));
                    return [...c, { productId, qty }];
                });
            },
            setCartQty(productId, qty) {
                setCart((c) => (qty <= 0
                    ? c.filter((i) => i.productId !== productId)
                    : c.map((i) => (i.productId === productId ? { ...i, qty } : i))));
            },
            removeFromCart(productId) { setCart((c) => c.filter((i) => i.productId !== productId)); },
            clearCart() { setCart([]); },
        };
    }, [users, products, orders, settings, cart, session, myOrderIds, permissions, customers, customerSession,
        sync, syncEnabled, setSyncEnabled, syncNow]);

    return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export const money = (n) => `£${Number(n).toFixed(2)}`;

// Delivery pricing comes from admin Settings → Storefront Control.
export const deliveryFeeFor = (subtotal, settings) => {
    const fee = Number(settings?.deliveryFee ?? 4.99);
    const threshold = Number(settings?.freeDeliveryThreshold ?? 50);
    return subtotal === 0 || subtotal >= threshold ? 0 : fee;
};

export function downloadCsv(filename, rows) {
    const escape = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const csv = rows.map((r) => r.map(escape).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
}
