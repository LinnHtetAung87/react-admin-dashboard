import React, { useState } from 'react';
import { NavLink, Outlet, useNavigate, Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useStore } from '../../store';
import { RoleBadge } from '../../components/ui';

const menu = [
    { to: '/admin', icon: 'bi-speedometer2', label: 'Dashboard', end: true },
    { to: '/admin/users', icon: 'bi-people', label: 'Users' },
    { to: '/admin/products', icon: 'bi-box-seam', label: 'Products' },
    { to: '/admin/orders', icon: 'bi-cart3', label: 'Orders' },
    { to: '/admin/analytics', icon: 'bi-graph-up', label: 'Analytics' },
    { to: '/admin/settings', icon: 'bi-gear', label: 'Settings' },
];

export default function AdminLayout() {
    const { session, logout, settings, toggleTheme, orders } = useStore();
    const navigate = useNavigate();
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [profileOpen, setProfileOpen] = useState(false);
    const pending = orders.filter((o) => o.status === 'Processing').length;

    const handleLogout = () => {
        logout();
        toast.info('Signed out. See you soon!');
        navigate('/login');
    };

    return (
        <div className='d-flex'>
            {sidebarOpen && <div className='sidebar-backdrop d-md-none' onClick={() => setSidebarOpen(false)}></div>}
            <aside className={`admin-sidebar bg-dark text-white d-flex flex-column p-3 ${sidebarOpen ? 'open' : ''}`}>
                <Link to='/admin' className='text-white text-decoration-none d-flex align-items-center'>
                    <i className='bi bi-code-slash fs-4 me-2'></i>
                    <span className='fs-6 fw-semibold'>Code With Linn Htet Aung</span>
                </Link>
                <hr className='text-secondary' />
                <ul className='nav nav-pills flex-column mb-auto'>
                    {menu.map((item) => (
                        <li className='nav-item' key={item.to}>
                            <NavLink
                                to={item.to}
                                end={item.end}
                                onClick={() => setSidebarOpen(false)}
                                className={({ isActive }) => `nav-link text-white ${isActive ? 'active' : ''}`}
                            >
                                <i className={`bi ${item.icon} me-3`}></i>
                                <strong>{item.label}</strong>
                                {item.label === 'Orders' && pending > 0 && (
                                    <span className='badge bg-danger float-end'>{pending}</span>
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
                <nav className='navbar bg-body border-bottom px-3 px-md-4 py-2 sticky-top'>
                    <button className='btn btn-outline-secondary d-md-none me-2' onClick={() => setSidebarOpen(true)} aria-label='Open menu'>
                        <i className='bi bi-list'></i>
                    </button>
                    <span className='navbar-brand mb-0 h1 fs-5'>{settings.storeName} — Admin</span>
                    <div className='ms-auto d-flex align-items-center gap-2'>
                        <button className='btn btn-outline-secondary' onClick={toggleTheme} aria-label='Toggle theme'>
                            <i className={`bi ${settings.theme === 'dark' ? 'bi-sun' : 'bi-moon'}`}></i>
                        </button>
                        <div className='position-relative'>
                            <button className='btn btn-outline-secondary position-relative' aria-label='Notifications'>
                                <i className='bi bi-bell'></i>
                                {pending > 0 && (
                                    <span className='position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger'>{pending}</span>
                                )}
                            </button>
                        </div>
                        <div className='position-relative'>
                            <button className='btn btn-outline-secondary d-flex align-items-center' onClick={() => setProfileOpen((o) => !o)}>
                                <span className='avatar-circle avatar-sm me-2'>{session.name.charAt(0)}</span>
                                <span className='d-none d-sm-inline'>{session.name}</span>
                                <i className='bi bi-chevron-down ms-1'></i>
                            </button>
                            {profileOpen && (
                                <ul className='dropdown-menu dropdown-menu-end show position-absolute end-0 mt-1 shadow'>
                                    <li className='px-3 py-1'>
                                        <div className='fw-semibold'>{session.name}</div>
                                        <small className='text-secondary'>{session.email}</small>
                                        <div><RoleBadge role={session.role} /></div>
                                    </li>
                                    <li><hr className='dropdown-divider' /></li>
                                    <li>
                                        <button className='dropdown-item' onClick={() => { setProfileOpen(false); navigate('/admin/settings'); }}>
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
