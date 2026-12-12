import React, { useMemo, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useStore, money, DEMO_CUSTOMER } from '../../store';
import { StatusBadge } from '../../components/ui';

const emailValid = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());

function AuthShell({ eyebrow, title, children }) {
    const { settings } = useStore();
    return (
        <div className='container py-5'>
            <div className='account-auth-card mx-auto'>
                <div className='text-center mb-4'>
                    <div className='lux-eyebrow mb-2'>{eyebrow}</div>
                    <h2 className='lux-heading display-6 mb-1'>{title}</h2>
                    <div className='lux-script-brand account-script'>{settings.logoText || settings.storeName}</div>
                    <hr className='lux-rule' />
                </div>
                {children}
            </div>
        </div>
    );
}

export function CustomerLogin() {
    const { loginCustomer, currentCustomer } = useStore();
    const navigate = useNavigate();
    const [form, setForm] = useState({ email: '', password: '' });
    const [error, setError] = useState('');
    if (currentCustomer) return <Navigate to='/account' replace />;

    const submit = (e) => {
        e.preventDefault();
        if (!emailValid(form.email)) { setError('Enter a valid email address.'); return; }
        if (!form.password) { setError('Enter your password.'); return; }
        const result = loginCustomer(form.email, form.password);
        if (!result.ok) { setError(result.error); return; }
        toast.success(`Welcome back, ${result.customer.name}.`);
        navigate('/account');
    };

    return (
        <AuthShell eyebrow='Client Account' title='Sign In'>
            <form onSubmit={submit} noValidate>
                <div className='mb-3'>
                    <label className='form-label'>Email</label>
                    <input type='email' className='form-control' autoComplete='email'
                        value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
                </div>
                <div className='mb-3'>
                    <label className='form-label'>Password</label>
                    <input type='password' className='form-control' autoComplete='current-password'
                        value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
                </div>
                {error && <div className='alert alert-danger'>{error}</div>}
                <button className='btn btn-primary w-100 btn-lg' type='submit'>Sign In</button>
            </form>
            <div className='account-demo mt-4'>
                <div className='lux-eyebrow mb-2'>Demo Customer</div>
                <p className='mb-2'>{DEMO_CUSTOMER.email} · {DEMO_CUSTOMER.password}</p>
                <button type='button' className='btn btn-sm btn-outline-primary'
                    onClick={() => setForm({ email: DEMO_CUSTOMER.email, password: DEMO_CUSTOMER.password })}>
                    Use Demo Account
                </button>
            </div>
            <p className='text-center text-secondary mt-4 mb-0'>
                New to the maison? <Link to='/account/register'>Create an account</Link>
            </p>
        </AuthShell>
    );
}

export function CustomerRegister() {
    const { registerCustomer, currentCustomer } = useStore();
    const navigate = useNavigate();
    const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' });
    const [errors, setErrors] = useState({});
    if (currentCustomer) return <Navigate to='/account' replace />;

    const submit = (e) => {
        e.preventDefault();
        const next = {};
        if (form.name.trim().length < 2) next.name = 'Enter your full name.';
        if (!emailValid(form.email)) next.email = 'Enter a valid email address.';
        if (form.password.length < 6) next.password = 'Use at least 6 characters.';
        if (form.confirm !== form.password) next.confirm = 'Passwords do not match.';
        setErrors(next);
        if (Object.keys(next).length) return;
        const result = registerCustomer(form);
        if (!result.ok) { setErrors({ email: result.error }); return; }
        toast.success(`Welcome, ${result.customer.name}. Your account is ready.`);
        navigate('/account');
    };

    const field = (key, label, props = {}) => (
        <div className='mb-3'>
            <label className='form-label'>{label}</label>
            <input className={`form-control ${errors[key] ? 'is-invalid' : ''}`} value={form[key]}
                onChange={(e) => setForm({ ...form, [key]: e.target.value })} {...props} />
            {errors[key] && <div className='invalid-feedback'>{errors[key]}</div>}
        </div>
    );

    return (
        <AuthShell eyebrow='Client Account' title='Register'>
            <form onSubmit={submit} noValidate>
                {field('name', 'Full name', { autoComplete: 'name', placeholder: 'Your name' })}
                {field('email', 'Email', { type: 'email', autoComplete: 'email', placeholder: 'you@example.com' })}
                {field('password', 'Password', { type: 'password', autoComplete: 'new-password' })}
                {field('confirm', 'Confirm password', { type: 'password', autoComplete: 'new-password' })}
                <button className='btn btn-primary w-100 btn-lg' type='submit'>Create Account</button>
            </form>
            <p className='text-center text-secondary mt-4 mb-0'>
                Already registered? <Link to='/account/login'>Sign in</Link>
            </p>
            <small className='text-secondary d-block text-center mt-3'>
                Demo account stored in this browser only.
            </small>
        </AuthShell>
    );
}

export function AccountProfile() {
    const {
        currentCustomer, orders, myOrderIds, updateCustomerProfile,
        changeCustomerPassword, logoutCustomer,
    } = useStore();
    const navigate = useNavigate();
    const [profile, setProfile] = useState(null);
    const [passwords, setPasswords] = useState({ current: '', next: '', confirm: '' });
    const [profileError, setProfileError] = useState('');
    const [passwordError, setPasswordError] = useState('');

    const myOrders = useMemo(() => {
        if (!currentCustomer) return [];
        const email = currentCustomer.email.toLowerCase();
        return orders.filter((o) => o.customerId === currentCustomer.id
            || o.email?.toLowerCase() === email || myOrderIds.includes(o.id))
            .sort((a, b) => b.id - a.id);
    }, [orders, myOrderIds, currentCustomer]);

    if (!currentCustomer) return <Navigate to='/account/login' replace />;
    const form = profile || { name: currentCustomer.name, email: currentCustomer.email };

    const saveProfile = (e) => {
        e.preventDefault();
        if (form.name.trim().length < 2) { setProfileError('Enter your full name.'); return; }
        if (!emailValid(form.email)) { setProfileError('Enter a valid email address.'); return; }
        const result = updateCustomerProfile(currentCustomer.id, form);
        if (!result.ok) { setProfileError(result.error); return; }
        setProfile(null); setProfileError('');
        toast.success('Profile updated.');
    };

    const savePassword = (e) => {
        e.preventDefault();
        if (passwords.next.length < 6) { setPasswordError('Use at least 6 characters for the new password.'); return; }
        if (passwords.confirm !== passwords.next) { setPasswordError('New passwords do not match.'); return; }
        const result = changeCustomerPassword(currentCustomer.id, passwords.current, passwords.next);
        if (!result.ok) { setPasswordError(result.error); return; }
        setPasswords({ current: '', next: '', confirm: '' }); setPasswordError('');
        toast.success('Password changed.');
    };

    const signOut = () => {
        logoutCustomer();
        toast.info('You have signed out.');
        navigate('/');
    };

    return (
        <div className='container py-4'>
            <div className='d-flex flex-wrap justify-content-between align-items-end gap-3 mb-4'>
                <div>
                    <div className='lux-eyebrow mb-2'>Client Account</div>
                    <h2 className='lux-page-title mb-1'>Bonjour, {currentCustomer.name}</h2>
                    <p className='text-secondary mb-0'>{currentCustomer.email} · Member since {currentCustomer.joined}</p>
                </div>
                <button className='btn btn-outline-primary' onClick={signOut}>
                    <i className='bi bi-box-arrow-right me-1'></i>Sign Out
                </button>
            </div>

            <div className='row g-3 mb-4'>
                <div className='col-lg-6'>
                    <div className='lux-panel h-100'>
                        <h6 className='lux-summary-title'>Profile Details</h6>
                        <form onSubmit={saveProfile} noValidate>
                            <div className='mb-3'>
                                <label className='form-label'>Full name</label>
                                <input className='form-control' value={form.name} autoComplete='name'
                                    onChange={(e) => setProfile({ ...form, name: e.target.value })} />
                            </div>
                            <div className='mb-3'>
                                <label className='form-label'>Email</label>
                                <input type='email' className='form-control' value={form.email} autoComplete='email'
                                    onChange={(e) => setProfile({ ...form, email: e.target.value })} />
                            </div>
                            {profileError && <div className='alert alert-danger'>{profileError}</div>}
                            <button className='btn btn-primary' type='submit'>Save Profile</button>
                        </form>
                    </div>
                </div>
                <div className='col-lg-6'>
                    <div className='lux-panel h-100'>
                        <h6 className='lux-summary-title'>Change Password</h6>
                        <form onSubmit={savePassword} noValidate>
                            {[
                                ['current', 'Current password', 'current-password'],
                                ['next', 'New password', 'new-password'],
                                ['confirm', 'Confirm new password', 'new-password'],
                            ].map(([key, label, autoComplete]) => (
                                <div className='mb-3' key={key}>
                                    <label className='form-label'>{label}</label>
                                    <input type='password' className='form-control' autoComplete={autoComplete}
                                        value={passwords[key]}
                                        onChange={(e) => setPasswords({ ...passwords, [key]: e.target.value })} />
                                </div>
                            ))}
                            {passwordError && <div className='alert alert-danger'>{passwordError}</div>}
                            <button className='btn btn-outline-primary' type='submit'>Change Password</button>
                        </form>
                    </div>
                </div>
            </div>

            <div className='d-flex justify-content-between align-items-center mb-3'>
                <h3 className='lux-heading mb-0'>My Orders</h3>
                <Link to='/my-orders' className='btn btn-sm btn-outline-primary'>View All</Link>
            </div>
            {myOrders.length === 0 ? (
                <div className='lux-panel text-center py-5'>
                    <p className='text-secondary'>No orders yet for this account.</p>
                    <Link to='/shop' className='btn btn-primary'>Discover the Collection</Link>
                </div>
            ) : (
                <div className='row g-3'>
                    {myOrders.map((o) => (
                        <div className='col-md-6 col-lg-4' key={o.id}>
                            <div className='lux-panel h-100'>
                                <div className='d-flex justify-content-between align-items-start mb-2'>
                                    <span className='lux-serif fs-5'>Order #{o.id}</span>
                                    <StatusBadge status={o.status} />
                                </div>
                                <small className='text-secondary d-block mb-2'>{o.date} · {o.customer}</small>
                                <ul className='list-unstyled mb-2'>
                                    {o.items.map((item, idx) => (
                                        <li className='d-flex justify-content-between' key={idx}>
                                            <span>{item.name} × {item.qty}</span>
                                            <span>{money(item.price * item.qty)}</span>
                                        </li>
                                    ))}
                                </ul>
                                <hr />
                                <div className='d-flex justify-content-between lux-total'>
                                    <span>Total</span><span>{money(o.total)}</span>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
