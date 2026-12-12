import React from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { useStore } from '../../store';

export default function StorefrontLayout() {
    const { settings, cart, toggleTheme, session } = useStore();
    const cartCount = cart.reduce((s, i) => s + i.qty, 0);

    return (
        <div className='d-flex flex-column min-vh-100'>
            {settings.announcement && !settings.maintenance && (
                <div className='announcement-bar text-center py-2 px-3'>{settings.announcement}</div>
            )}
            <nav className='navbar navbar-expand bg-body border-bottom px-3 px-md-4 sticky-top'>
                <Link to='/' className='navbar-brand fw-bold'>
                    <i className='bi bi-shop me-2 text-primary'></i>{settings.storeName}
                </Link>
                <div className='navbar-nav ms-auto align-items-center gap-1'>
                    <NavLink to='/shop' className='nav-link'>Shop</NavLink>
                    <NavLink to='/my-orders' className='nav-link'>My Orders</NavLink>
                    <button className='btn btn-link nav-link' onClick={toggleTheme} aria-label='Toggle theme'>
                        <i className={`bi ${settings.theme === 'dark' ? 'bi-sun' : 'bi-moon'}`}></i>
                    </button>
                    <Link to='/cart' className='nav-link position-relative' aria-label='Cart'>
                        <i className='bi bi-cart3 fs-5'></i>
                        {cartCount > 0 && (
                            <span className='position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger'>
                                {cartCount}
                            </span>
                        )}
                    </Link>
                    <Link to={session ? '/admin' : '/login'} className='btn btn-outline-primary btn-sm ms-2'>
                        <i className='bi bi-speedometer2 me-1'></i>{session ? 'Admin' : 'Admin Login'}
                    </Link>
                </div>
            </nav>

            <main className='flex-grow-1'>
                {settings.maintenance ? (
                    <div className='container py-5 text-center'>
                        <div className='py-5'>
                            <i className='bi bi-tools display-1 text-secondary'></i>
                            <h2 className='mt-4'>We&apos;ll be back soon</h2>
                            <p className='text-secondary lead'>
                                {settings.storeName} is undergoing maintenance. Please check back shortly.
                            </p>
                            <Link to='/my-orders' className='btn btn-outline-primary'>View my orders</Link>
                        </div>
                    </div>
                ) : (
                    <Outlet />
                )}
            </main>

            <footer className='border-top py-4 mt-5'>
                <div className='container d-flex flex-wrap justify-content-between gap-2'>
                    <span className='text-secondary'>© {new Date().getFullYear()} {settings.storeName}</span>
                    <span className='text-secondary small'>Built with React + Bootstrap · Code With Linn Htet Aung</span>
                </div>
            </footer>
        </div>
    );
}
