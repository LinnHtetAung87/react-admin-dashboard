import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';

const StoreContext = createContext(null);
export const useStore = () => useContext(StoreContext);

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

const seedProducts = [
    { id: 1, name: 'Wireless Noise-Cancelling Headphones', category: 'Audio', price: 59.99, stock: 42, rating: 4.8, visible: true, emoji: '🎧', image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=80', description: 'Bluetooth 5.3, 40-hour battery, active noise cancelling.' },
    { id: 2, name: 'Smart Watch Series 5', category: 'Wearables', price: 129.0, stock: 25, rating: 4.6, visible: true, emoji: '⌚', image: 'https://images.unsplash.com/photo-1579586337278-3befd40fd17a?auto=format&fit=crop&w=900&q=80', description: 'Heart-rate, sleep tracking and AMOLED display.' },
    { id: 3, name: 'Mechanical Keyboard RGB', category: 'Gaming', price: 74.5, stock: 18, rating: 4.7, visible: true, emoji: '⌨️', image: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=900&q=80', description: 'Hot-swappable switches with per-key RGB lighting.' },
    { id: 4, name: 'USB-C 7-in-1 Hub', category: 'Accessories', price: 34.99, stock: 67, rating: 4.5, visible: true, emoji: '🔌', image: 'https://images.unsplash.com/photo-1583863788434-e58a36330cf0?auto=format&fit=crop&w=900&q=80', description: 'HDMI 4K, 2x USB-A, SD/microSD and 100W pass-through charging.' },
    { id: 5, name: 'Adjustable Laptop Stand', category: 'Accessories', price: 42.0, stock: 0, rating: 4.4, visible: true, emoji: '💻', image: 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=900&q=80', description: 'Aluminium stand with 6 height levels.' },
    { id: 6, name: 'Portable Bluetooth Speaker', category: 'Audio', price: 39.99, stock: 53, rating: 4.6, visible: true, emoji: '🔊', image: 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?auto=format&fit=crop&w=900&q=80', description: 'IPX7 waterproof with 24-hour playtime.' },
    { id: 7, name: 'Smart LED Light Strip 5m', category: 'Home', price: 24.99, stock: 88, rating: 4.3, visible: true, emoji: '💡', image: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=900&q=80', description: 'App and voice control, music sync mode.' },
    { id: 8, name: 'Wireless Gaming Mouse', category: 'Gaming', price: 49.99, stock: 31, rating: 4.7, visible: true, emoji: '🖱️', image: 'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?auto=format&fit=crop&w=900&q=80', description: '26K DPI sensor, 90-hour battery, tri-mode connection.' },
    { id: 9, name: 'Fitness Tracker Band', category: 'Wearables', price: 29.99, stock: 74, rating: 4.2, visible: true, emoji: '🏃', image: 'https://images.unsplash.com/photo-1575311373937-040b8e1fd5b6?auto=format&fit=crop&w=900&q=80', description: 'Step, sleep and SpO2 tracking with 14-day battery.' },
    { id: 10, name: 'Electric Kettle 1.7L', category: 'Home', price: 27.5, stock: 40, rating: 4.5, visible: false, emoji: '🫖', image: 'https://images.unsplash.com/photo-1594213114663-d94db9b17125?auto=format&fit=crop&w=900&q=80', description: 'Rapid boil with temperature control.' },
    { id: 11, name: 'True Wireless Earbuds', category: 'Audio', price: 45.0, stock: 59, rating: 4.6, visible: true, emoji: '🎵', image: 'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?auto=format&fit=crop&w=900&q=80', description: 'ENC calls, wireless charging case.' },
    { id: 12, name: 'Gaming Controller Pro', category: 'Gaming', price: 64.99, stock: 22, rating: 4.8, visible: true, emoji: '🎮', image: 'https://images.unsplash.com/photo-1606144042614-b2417e99c4e3?auto=format&fit=crop&w=900&q=80', description: 'Hall-effect sticks, remappable back buttons.' },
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

const seedSettings = {
    storeName: 'Linn Tech Store',
    announcement: 'Complimentary delivery on orders over £50',
    maintenance: false,
    theme: 'light',
};

function load(key, fallback) {
    try {
        const raw = localStorage.getItem(key);
        return raw ? JSON.parse(raw) : fallback;
    } catch {
        return fallback;
    }
}

// Migration: returning visitors have pre-photo seed data in localStorage.
// Merge the seed photo into any stored product that has no image yet (matched
// by id), preserving their prices, stock, orders, users, settings and cart.
function loadProducts() {
    const stored = load('rad_products', null);
    if (!Array.isArray(stored)) return seedProducts;
    const seedImageById = new Map(seedProducts.map((p) => [p.id, p.image]));
    return stored.map((p) => (p.image ? p : { ...p, image: seedImageById.get(p.id) || '' }));
}

export function StoreProvider({ children }) {
    const [users, setUsers] = useState(() => load('rad_users', seedUsers));
    const [products, setProducts] = useState(loadProducts);
    const [orders, setOrders] = useState(() => load('rad_orders', seedOrders));
    const [settings, setSettings] = useState(() => load('rad_settings', seedSettings));
    const [cart, setCart] = useState(() => load('rad_cart', []));
    const [session, setSession] = useState(() => load('rad_session', null));
    const [myOrderIds, setMyOrderIds] = useState(() => load('rad_my_orders', []));

    useEffect(() => { localStorage.setItem('rad_users', JSON.stringify(users)); }, [users]);
    useEffect(() => { localStorage.setItem('rad_products', JSON.stringify(products)); }, [products]);
    useEffect(() => { localStorage.setItem('rad_orders', JSON.stringify(orders)); }, [orders]);
    useEffect(() => { localStorage.setItem('rad_settings', JSON.stringify(settings)); }, [settings]);
    useEffect(() => { localStorage.setItem('rad_cart', JSON.stringify(cart)); }, [cart]);
    useEffect(() => { localStorage.setItem('rad_session', JSON.stringify(session)); }, [session]);
    useEffect(() => { localStorage.setItem('rad_my_orders', JSON.stringify(myOrderIds)); }, [myOrderIds]);

    useEffect(() => {
        document.documentElement.setAttribute('data-bs-theme', settings.theme);
    }, [settings.theme]);

    const value = useMemo(() => {
        const role = session?.role;
        const can = (action) => {
            if (!role) return false;
            if (role === 'Admin') return true;
            if (role === 'Manager') return action !== 'users.delete' && action !== 'settings.site';
            if (role === 'Staff') return action === 'orders.status';
            return false;
        };

        const nextId = (list) => (list.length ? Math.max(...list.map((x) => x.id)) + 1 : 1);

        return {
            users, products, orders, settings, cart, session, myOrderIds, can,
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
            placeOrder({ customer, email, address, items, total }) {
                const order = {
                    id: nextId(orders),
                    customer, email, address, items, total,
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
    }, [users, products, orders, settings, cart, session, myOrderIds]);

    return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export const money = (n) => `£${Number(n).toFixed(2)}`;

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
