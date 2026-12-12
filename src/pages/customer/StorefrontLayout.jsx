import React, { useEffect, useMemo, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useStore, money } from '../../store';

export default function StorefrontLayout() {
    const { settings, cart, toggleTheme, session, products, currentCustomer, logoutCustomer } = useStore();
    const navigate = useNavigate();
    const location = useLocation();
    const [menuOpen, setMenuOpen] = useState(false);
    const cartCount = cart.reduce((s, i) => s + i.qty, 0);
    const threshold = Number(settings.freeDeliveryThreshold ?? 50);

    const categories = useMemo(
        () => [...new Set(products.filter((p) => p.visible).map((p) => p.category))],
        [products]
    );

    useEffect(() => {
        document.body.style.overflow = menuOpen ? 'hidden' : '';
        const onKey = (e) => { if (e.key === 'Escape') setMenuOpen(false); };
        if (menuOpen) window.addEventListener('keydown', onKey);
        return () => {
            document.body.style.overflow = '';
            window.removeEventListener('keydown', onKey);
        };
    }, [menuOpen]);

    const go = (to) => {
        setMenuOpen(false);
        navigate(to);
    };

    const signOutCustomer = () => {
        setMenuOpen(false);
        logoutCustomer();
        toast.info('You have signed out.');
        navigate('/');
    };
    const menuItems = [
        { label: 'Shop All', to: '/shop' },
        ...(settings.showMenuCategories === false ? [] : categories.map((c) => ({ label: c, to: `/shop?category=${encodeURIComponent(c)}` }))),
        ...(currentCustomer
            ? [
                { label: `My Account — ${currentCustomer.name}`, to: '/account' },
                { label: 'My Orders', to: '/my-orders' },
                { label: 'Sign Out', action: signOutCustomer },
            ]
            : [
                { label: 'Sign In', to: '/account/login' },
                { label: 'Register', to: '/account/register' },
                { label: 'My Orders', to: '/my-orders' },
            ]),
        { label: 'Shopping Bag', to: '/cart', count: cartCount },
        { label: session ? 'Admin Atelier' : 'Admin Login', to: session ? '/admin' : '/login' },
    ];

    return (
        <div className='d-flex flex-column min-vh-100'>
            {settings.announcementOn !== false && settings.announcement && !settings.maintenance && (
                <div className='announcement-bar'>{settings.announcement}</div>
            )}
            <nav className='navbar navbar-expand lux-header px-3 px-md-5 sticky-top'>
                <button
                    className='lux-hamburger'
                    onClick={() => setMenuOpen(true)}
                    aria-label='Open menu'
                    aria-expanded={menuOpen}
                >
                    <i className='bi bi-list'></i>
                </button>
                <Link to='/' className='navbar-brand lux-brand lux-script-brand'>{settings.logoText || settings.storeName}</Link>
                <div className='navbar-nav ms-auto align-items-center'>
                    <NavLink to='/shop' className='nav-link d-none d-md-block'>Collection</NavLink>
                    <NavLink to='/my-orders' className='nav-link d-none d-md-block'>My Orders</NavLink>
                    <button className='btn btn-link nav-link' onClick={toggleTheme} aria-label='Toggle theme'>
                        <i className={`bi ${settings.theme === 'dark' ? 'bi-sun' : 'bi-moon'}`}></i>
                    </button>
                    <Link to='/cart' className='nav-link position-relative' aria-label='Cart'>
                        <i className='bi bi-bag fs-5'></i>
                        {cartCount > 0 && <span className='lux-cart-badge'>{cartCount}</span>}
                    </Link>
                    {currentCustomer ? (
                        <>
                            <NavLink to='/account' className='nav-link d-none d-lg-block'>
                                <i className='bi bi-person me-1'></i>{currentCustomer.name.split(' ')[0]}
                            </NavLink>
                            <button type='button' className='btn btn-link nav-link d-none d-lg-block' onClick={signOutCustomer}>
                                Sign Out
                            </button>
                        </>
                    ) : (
                        <NavLink to='/account/login' className='nav-link d-none d-md-block'>Sign In / Register</NavLink>
                    )}
                    <Link to={session ? '/admin' : '/login'} className='btn btn-outline-primary btn-sm ms-3 d-none d-sm-inline-block'>
                        {session ? 'Admin' : 'Admin Login'}
                    </Link>
                </div>
            </nav>

            {/* Cartier-style full-screen menu */}
            <div className={`lux-menu-overlay ${menuOpen ? 'open' : ''}`} role='dialog' aria-modal='true' aria-hidden={!menuOpen}>
                <div className='lux-menu-head'>
                    <button className='lux-menu-close' onClick={() => setMenuOpen(false)} aria-label='Close menu'>
                        <i className='bi bi-x-lg'></i>
                    </button>
                    <span className='lux-script-brand'>{settings.logoText || settings.storeName}</span>
                </div>
                <nav className='lux-menu-nav' aria-label='Main menu'>
                    {menuItems.map((item) => (
                        <button
                            key={item.label}
                            className='lux-menu-item'
                            onClick={() => (item.action ? item.action() : go(item.to))}
                            tabIndex={menuOpen ? 0 : -1}
                        >
                            <span>
                                {item.label}
                                {item.count > 0 && <span className='menu-count'>{item.count}</span>}
                            </span>
                            <i className='bi bi-chevron-right'></i>
                        </button>
                    ))}
                </nav>
                <div className='lux-red-bar'></div>
            </div>

            <main className='flex-grow-1'>
                {settings.maintenance && !location.pathname.startsWith('/account') && location.pathname !== '/my-orders' ? (
                    <div className='container py-5 text-center'>
                        <div className='py-5'>
                            <div className='lux-eyebrow mb-3'>Maison</div>
                            <h2 className='lux-heading display-6'>We&apos;ll be back soon</h2>
                            <hr className='lux-rule' />
                            <p className='text-secondary lead'>
                                {settings.storeName} is undergoing maintenance. Please check back shortly.
                            </p>
                            <Link to='/my-orders' className='btn btn-outline-primary mt-2'>View My Orders</Link>
                        </div>
                    </div>
                ) : (
                    <Outlet />
                )}
            </main>

            <footer className='lux-footer'>
                <div className='lux-red-bar'></div>
                <div className='container py-5'>
                    <div className='row g-4'>
                        <div className='col-md-5'>
                            <div className='lux-brand mb-3'>{settings.storeName}</div>
                            <p className='mb-0' style={{ maxWidth: '22rem' }}>
                                {settings.footerText || 'Objects of desire, crafted for the modern connoisseur. Quality tech, honest prices, fast UK delivery.'}
                            </p>
                        </div>
                        <div className='col-6 col-md-2'>
                            <h6>Boutique</h6>
                            <ul className='list-unstyled mb-0'>
                                <li className='mb-2'><Link to='/shop'>Collection</Link></li>
                                <li className='mb-2'><Link to='/cart'>Shopping Bag</Link></li>
                                <li className='mb-2'><Link to='/my-orders'>My Orders</Link></li>
                                <li><Link to={currentCustomer ? '/account' : '/account/login'}>{currentCustomer ? 'My Account' : 'Sign In / Register'}</Link></li>
                            </ul>
                        </div>
                        <div className='col-6 col-md-2'>
                            <h6>Services</h6>
                            <ul className='list-unstyled mb-0'>
                                <li className='mb-2'>Complimentary delivery over {money(threshold)}</li>
                                <li className='mb-2'>30-day returns</li>
                                <li>Two-year warranty</li>
                            </ul>
                        </div>
                        <div className='col-md-3'>
                            <h6>Concierge</h6>
                            <ul className='list-unstyled mb-0'>
                                <li className='mb-2'><Link to={session ? '/admin' : '/login'}>Admin Atelier</Link></li>
                                <li>Code With Linn Htet Aung</li>
                            </ul>
                        </div>
                    </div>
                </div>
                <div className='footer-legal'>
                    <div className='container py-3 d-flex flex-wrap justify-content-between gap-2'>
                        <span>© {new Date().getFullYear()} {settings.storeName}. All rights reserved.</span>
                        <span>Built with React + Bootstrap</span>
                    </div>
                </div>
            </footer>
        </div>
    );
}
