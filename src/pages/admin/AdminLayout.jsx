import React, { useMemo, useState } from 'react';
import { NavLink, Outlet, useNavigate, Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useStore, money } from '../../store';
import { RoleBadge, StatusBadge } from '../../components/ui';

const menu = [
    { to: '/admin', icon: 'bi-speedometer2', label: 'Dashboard', end: true },
    { to: '/admin/users', icon: 'bi-people', label: 'Users' },
    { to: '/admin/customers', icon: 'bi-people-fill', label: 'Customers', perm: 'customers.view' },
    { to: '/admin/products', icon: 'bi-box-seam', label: 'Products' },
    { to: '/admin/orders', icon: 'bi-cart3', label: 'Orders', perm: 'orders.view' },
    { to: '/admin/analytics', icon: 'bi-graph-up', label: 'Analytics', perm: 'analytics.view' },
    { to: '/admin/design', icon: 'bi-palette', label: 'Design', perm: 'settings.design' },
    { to: '/admin/roles', icon: 'bi-shield-lock', label: 'Roles', adminOnly: true },
    { to: '/admin/settings', icon: 'bi-gear', label: 'Settings' },
];

export default function AdminLayout() {
    const { session, logout, settings, toggleTheme, orders, products, users, can, sync } = useStore();
    const navigate = useNavigate();
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [openPanel, setOpenPanel] = useState(null); // 'search' | 'notif' | 'profile'
    const [query, setQuery] = useState('');

    const processing = useMemo(
        () => orders.filter((o) => o.status === 'Processing').sort((a, b) => b.id - a.id),
        [orders]
    );
    const lowStock = useMemo(() => products.filter((p) => p.stock <= 5), [products]);
    const notifCount = processing.length + lowStock.length;

    const results = useMemo(() => {
        const q = query.trim().toLowerCase();
        if (q.length < 2) return null;
        return {
            products: products.filter((p) =>
                p.name.toLowerCase().includes(q) || p.category.toLowerCase().includes(q)).slice(0, 5),
            users: users.filter((u) =>
                u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q)).slice(0, 5),
            orders: orders.filter((o) =>
                String(o.id).includes(q) || o.customer.toLowerCase().includes(q) ||
                (o.email || '').toLowerCase().includes(q)).slice(0, 5),
        };
    }, [query, products, users, orders]);
    const hasResults = results && (results.products.length + results.users.length + results.orders.length > 0);

    const go = (to) => {
        setOpenPanel(null);
        setQuery('');
        navigate(to);
    };

    const handleLogout = () => {
        logout();
        toast.info('Signed out. See you soon!');
        navigate('/login');
    };

    return (
        <div className='d-flex'>
            {sidebarOpen && <div className='sidebar-backdrop d-md-none' onClick={() => setSidebarOpen(false)}></div>}
            {openPanel && <div className='dropdown-backdrop' onClick={() => setOpenPanel(null)}></div>}
            <aside className={`admin-sidebar bg-dark text-white d-flex flex-column p-3 ${sidebarOpen ? 'open' : ''}`}>
                <Link to='/admin' className='text-white text-decoration-none d-flex align-items-center'>
                    <i className='bi bi-code-slash fs-4 me-2'></i>
                    <span className='fs-6 fw-semibold'>Code With Linn Htet Aung</span>
                </Link>
                <hr className='text-secondary' />
                <ul className='nav nav-pills flex-column mb-auto'>
                    {menu
                        .filter((item) => (!item.perm || can(item.perm)) && (!item.adminOnly || session.role === 'Admin'))
                        .map((item) => (
                        <li className='nav-item' key={item.to}>
                            <NavLink
                                to={item.to}
                                end={item.end}
                                onClick={() => setSidebarOpen(false)}
                                className={({ isActive }) => `nav-link text-white ${isActive ? 'active' : ''}`}
                            >
                                <i className={`bi ${item.icon} me-3`}></i>
                                <strong>{item.label}</strong>
                                {item.label === 'Orders' && processing.length > 0 && (
                                    <span className='badge bg-danger float-end'>{processing.length}</span>
                                )}
                            </NavLink>
                        </li>
                    ))}
                    <li className='nav-item mt-3'>
                        <Link to='/' className='nav-link text-white-50'>
                            <i className='bi bi-shop me-3'></i>View Storefront
                        </Link>
                    </li>
                </ul>
                <hr className='text-secondary' />
                <div className='d-flex align-items-center'>
                    <span className='avatar-circle me-2'>{session.name.charAt(0)}</span>
                    <div className='lh-1'>
                        <div className='fw-semibold'>{session.name}</div>
                        <RoleBadge role={session.role} />
                    </div>
                </div>
            </aside>

            <div className='flex-grow-1 admin-main'>
                <nav className='navbar bg-body border-bottom px-2 px-md-4 py-2 sticky-top admin-topbar'>
                    <button className='btn btn-outline-secondary d-md-none' onClick={() => setSidebarOpen(true)} aria-label='Open menu'>
                        <i className='bi bi-list'></i>
                    </button>
                    <span className='navbar-brand mb-0 h1 fs-5 d-none d-lg-block'>{settings.storeName} — Admin</span>

                    <div className='admin-search mx-1 mx-md-3'>
                        <input
                            className='form-control'
                            placeholder='Search products, users, orders…'
                            value={query}
                            aria-label='Global search'
                            onFocus={() => setOpenPanel('search')}
                            onChange={(e) => { setQuery(e.target.value); setOpenPanel('search'); }}
                        />
                        {openPanel === 'search' && results && (
                            <div className='admin-dropdown-panel'>
                                {!hasResults && <div className='admin-dropdown-empty'>No matches for “{query}”.</div>}
                                {results.products.length > 0 && (
                                    <>
                                        <div className='admin-dropdown-head'>Products</div>
                                        {results.products.map((p) => (
                                            <button key={p.id} className='admin-dropdown-item'
                                                onClick={() => go(`/admin/products?q=${encodeURIComponent(p.name)}`)}>
                                                <i className='bi bi-box-seam'></i>
                                                <span className='flex-grow-1'>{p.name}</span>
                                                <span className='text-secondary small'>{money(p.price)} · {p.stock} in stock</span>
                                            </button>
                                        ))}
                                    </>
                                )}
                                {results.users.length > 0 && (
                                    <>
                                        <div className='admin-dropdown-head'>Users</div>
                                        {results.users.map((u) => (
                                            <button key={u.id} className='admin-dropdown-item'
                                                onClick={() => go(`/admin/users?q=${encodeURIComponent(u.email)}`)}>
                                                <i className='bi bi-person'></i>
                                                <span className='flex-grow-1'>{u.name}</span>
                                                <RoleBadge role={u.role} />
                                            </button>
                                        ))}
                                    </>
                                )}
                                {results.orders.length > 0 && (
                                    <>
                                        <div className='admin-dropdown-head'>Orders</div>
                                        {results.orders.map((o) => (
                                            <button key={o.id} className='admin-dropdown-item'
                                                onClick={() => go(`/admin/orders?q=${o.id}`)}>
                                                <i className='bi bi-cart3'></i>
                                                <span className='flex-grow-1'>#{o.id} — {o.customer}</span>
                                                <StatusBadge status={o.status} />
                                            </button>
                                        ))}
                                    </>
                                )}
                            </div>
                        )}
                    </div>

                    <div className='ms-auto d-flex align-items-center gap-2'>
                        <Link
                            to='/admin/settings'
                            className='btn btn-outline-secondary d-flex align-items-center gap-1 text-decoration-none'
                            title={
                                sync.status === 'synced' ? 'Server sync: synced (Neon)'
                                    : sync.status === 'syncing' || sync.status === 'checking' ? 'Server sync: working…'
                                        : sync.status === 'error' ? `Server sync error: ${sync.message || 'using local data'}`
                                            : sync.status === 'disabled' ? 'Server sync: off in this browser'
                                                : 'Server sync: local only (no database configured)'
                            }
                            aria-label='Server sync status — open Settings'
                        >
                            {sync.status === 'syncing' || sync.status === 'checking' ? (
                                <span className='spinner-border spinner-border-sm' role='status'></span>
                            ) : (
                                <i className={`bi ${sync.status === 'synced' ? 'bi-cloud-check text-success'
                                    : sync.status === 'error' ? 'bi-cloud-slash text-danger'
                                        : 'bi-cloud-slash text-secondary'}`}></i>
                            )}
                            <span className='d-none d-xl-inline small'>
                                {sync.status === 'synced' ? 'Synced'
                                    : sync.status === 'syncing' || sync.status === 'checking' ? 'Syncing'
                                        : sync.status === 'error' ? 'Sync error'
                                            : sync.status === 'disabled' ? 'Sync off' : 'Local only'}
                            </span>
                        </Link>
                        <button className='btn btn-outline-secondary' onClick={toggleTheme} aria-label='Toggle theme'>
                            <i className={`bi ${settings.theme === 'dark' ? 'bi-sun' : 'bi-moon'}`}></i>
                        </button>
                        <div className='position-relative'>
                            <button
                                className='btn btn-outline-secondary position-relative'
                                aria-label='Notifications'
                                onClick={() => setOpenPanel(openPanel === 'notif' ? null : 'notif')}
                            >
                                <i className='bi bi-bell'></i>
                                {notifCount > 0 && (
                                    <span className='position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger'>{notifCount}</span>
                                )}
                            </button>
                            {openPanel === 'notif' && (
                                <div className='admin-dropdown-panel admin-notif-panel'>
                                    <div className='admin-dropdown-head'>
                                        Notifications {notifCount > 0 && `(${notifCount})`}
                                    </div>
                                    {notifCount === 0 && (
                                        <div className='admin-dropdown-empty'>All caught up — nothing needs attention.</div>
                                    )}
                                    {processing.map((o) => (
                                        <button key={`o-${o.id}`} className='admin-dropdown-item'
                                            onClick={() => go(`/admin/orders?q=${o.id}`)}>
                                            <i className='bi bi-hourglass-split'></i>
                                            <span className='flex-grow-1'>
                                                Order #{o.id} from {o.customer} is processing
                                                <span className='d-block text-secondary small'>{money(o.total)} · {o.date}</span>
                                            </span>
                                        </button>
                                    ))}
                                    {lowStock.map((p) => (
                                        <button key={`p-${p.id}`} className='admin-dropdown-item'
                                            onClick={() => go(`/admin/products?q=${encodeURIComponent(p.name)}`)}>
                                            <i className='bi bi-exclamation-triangle'></i>
                                            <span className='flex-grow-1'>
                                                {p.stock === 0 ? 'Out of stock' : 'Low stock'}: {p.name}
                                                <span className='d-block text-secondary small'>{p.stock} remaining</span>
                                            </span>
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>
                        <div className='position-relative'>
                            <button className='btn btn-outline-secondary d-flex align-items-center'
                                onClick={() => setOpenPanel(openPanel === 'profile' ? null : 'profile')}>
                                <span className='avatar-circle avatar-sm me-2'>{session.name.charAt(0)}</span>
                                <span className='d-none d-sm-inline'>{session.name}</span>
                                <i className='bi bi-chevron-down ms-1'></i>
                            </button>
                            {openPanel === 'profile' && (
                                <ul className='dropdown-menu dropdown-menu-end show position-absolute end-0 mt-1 shadow'>
                                    <li className='px-3 py-1'>
                                        <div className='fw-semibold'>{session.name}</div>
                                        <small className='text-secondary'>{session.email}</small>
                                        <div><RoleBadge role={session.role} /></div>
                                    </li>
                                    <li><hr className='dropdown-divider' /></li>
                                    <li>
                                        <button className='dropdown-item' onClick={() => go('/admin/settings')}>
                                            <i className='bi bi-gear me-2'></i>Settings
                                        </button>
                                    </li>
                                    <li>
                                        <button className='dropdown-item text-danger' onClick={handleLogout}>
                                            <i className='bi bi-box-arrow-right me-2'></i>Logout
                                        </button>
                                    </li>
                                </ul>
                            )}
                        </div>
                    </div>
                </nav>
                <main className='p-3 p-md-4'>
                    <Outlet />
                </main>
            </div>
        </div>
    );
}
