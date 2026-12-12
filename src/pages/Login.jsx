import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useStore, DEMO_ACCOUNTS } from '../store';
import { RoleBadge } from '../components/ui';

export default function Login() {
    const { login, settings } = useStore();
    const navigate = useNavigate();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');

    const submit = (e) => {
        e.preventDefault();
        const user = login(email, password);
        if (!user) {
            setError('Invalid email or password. Use one of the demo accounts below.');
            return;
        }
        toast.success(`Welcome back, ${user.name}! (${user.role})`);
        navigate('/admin');
    };

    const quickFill = (account) => {
        setEmail(account.email);
        setPassword(account.password);
        setError('');
    };

    return (
        <div className='login-page d-flex align-items-center justify-content-center p-3'>
            <div className='login-card w-100'>
                <div className='p-4 p-md-5'>
                    <div className='text-center mb-4'>
                        <div className='lux-eyebrow mb-3'>Atelier</div>
                        <h4 className='login-brand mb-2'>{settings.storeName}</h4>
                        <hr className='lux-rule' />
                        <p className='text-secondary mb-0'>Admin sign in</p>
                    </div>
                    {error && <div className='alert alert-danger py-2'>{error}</div>}
                    <form onSubmit={submit}>
                        <div className='mb-3'>
                            <label className='form-label'>Email</label>
                            <input
                                type='email' className='form-control' required
                                value={email} onChange={(e) => setEmail(e.target.value)}
                                placeholder='admin@demo.com'
                            />
                        </div>
                        <div className='mb-3'>
                            <label className='form-label'>Password</label>
                            <input
                                type='password' className='form-control' required
                                value={password} onChange={(e) => setPassword(e.target.value)}
                                placeholder='••••••••'
                            />
                        </div>
                        <button type='submit' className='btn btn-primary w-100 btn-lg'>Sign In</button>
                    </form>
                    <hr />
                    <p className='text-secondary small mb-2'>Demo accounts (click to fill):</p>
                    <div className='d-grid gap-2'>
                        {DEMO_ACCOUNTS.map((a) => (
                            <button key={a.email} className='btn btn-outline-secondary btn-sm text-start' onClick={() => quickFill(a)}>
                                <RoleBadge role={a.role} /> <span className='ms-1'>{a.email}</span>
                                <span className='text-secondary'> / {a.password}</span>
                            </button>
                        ))}
                    </div>
                    <p className='text-center mt-3 mb-0'>
                        <Link to='/'><i className='bi bi-shop me-1'></i>Back to storefront</Link>
                    </p>
                </div>
            </div>
        </div>
    );
}
