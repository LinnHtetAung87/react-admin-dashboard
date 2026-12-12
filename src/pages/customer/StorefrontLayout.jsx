import React from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { useStore } from '../../store';

export default function StorefrontLayout() {
    const { settings, cart, toggleTheme, session } = useStore();
    const cartCount = cart.reduce((s, i) => s + i.qty, 0);

    return (
        <div className='d-flex flex-column min-vh-100'>
            {settings.announcement && !settings.maintenance && (
                <div className='announcement-bar'>{settings.announcement}</div>
            )}
            <nav className='navbar navbar-expand lux-header px-3 px-md-5 sticky-top'>
                <Link to='/' className='navbar-brand lux-brand'>{settings.storeName}</Link>
                <div className='navbar-nav ms-auto align-items-center'>
                    <NavLink to='/shop' className='nav-link d-none d-sm-block'>Collection</NavLink>
                    <NavLink to='/my-orders' className='nav-link d-none d-sm-block'>My Orders</NavLink>
                    <button className='btn btn-link nav-link' onClick={toggleTheme} aria-label='Toggle theme'>
                        <i className={`bi ${settings.theme === 'dark' ? 'bi-sun' : 'bi-moon'}`}></i>
                    </button>
                    <Link to='/cart' className='nav-link position-relative' aria-label='Cart'>
                        <i className='bi bi-bag fs-5'></i>
                        {cartCount > 0 && <span className='lux-cart-badge'>{cartCount}</span>}
                    </Link>
                    <Link to={session ? '/admin' : '/login'} className='btn btn-outline-primary btn-sm ms-3'>
                        {session ? 'Admin' : 'Admin Login'}
                    </Link>
                </div>
            </nav>

            <main className='flex-grow-1'>
                {settings.maintenance ? (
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
                <div className='container py-5'>
                    <div className='row g-4'>
                        <div className='col-md-5'>
                            <div className='lux-brand mb-3'>{settings.storeName}</div>
                            <p className='mb-0' style={{ maxWidth: '22rem' }}>
                                Objects of desire, crafted for the modern connoisseur.
                                Quality tech, honest prices, fast UK delivery.
                            </p>
                        </div>
                        <div className='col-6 col-md-2'>
                            <h6>Boutique</h6>
                            <ul className='list-unstyled mb-0'>
                                <li className='mb-2'><Link to='/shop'>Collection</Link></li>
                                <li className='mb-2'><Link to='/cart'>Shopping Bag</Link></li>
                                <li><Link to='/my-orders'>My Orders</Link></li>
                            </ul>
                        </div>
                        <div className='col-6 col-md-2'>
                            <h6>Services</h6>
                            <ul className='list-unstyled mb-0'>
                                <li className='mb-2'>Complimentary delivery over £50</li>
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
