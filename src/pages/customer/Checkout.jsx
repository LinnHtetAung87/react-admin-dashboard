import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useStore, money, deliveryFeeFor } from '../../store';

export default function Checkout() {
    const { cart, products, placeOrder, settings, currentCustomer } = useStore();
    const navigate = useNavigate();
    const [form, setForm] = useState({ name: currentCustomer?.name || '', email: currentCustomer?.email || '', address: '', card: '', expiry: '', cvc: '' });
    const [errors, setErrors] = useState({});
    const [placed, setPlaced] = useState(null);

    const lines = cart
        .map((i) => ({ ...i, product: products.find((p) => p.id === i.productId) }))
        .filter((i) => i.product);
    const subtotal = lines.reduce((s, i) => s + i.product.price * i.qty, 0);
    const fee = deliveryFeeFor(subtotal, settings);
    const total = subtotal + fee;

    if (placed) {
        return (
            <div className='container py-5 text-center'>
                <div className='lux-eyebrow mb-3'>Merci</div>
                <h3 className='lux-heading display-6 mt-2'>Order placed — thank you, {placed.customer}!</h3>
                <hr className='lux-rule' />
                <p className='text-secondary'>
                    Order <strong>#{placed.id}</strong> · Total <strong>{money(placed.total)}</strong> ·
                    Status: <span className='badge bg-warning text-dark'>Processing</span>
                </p>
                <p className='text-secondary'>You can track it under My Orders. The admin team can see it in the dashboard right away.</p>
                <div className='d-flex justify-content-center gap-2'>
                    <Link to='/my-orders' className='btn btn-primary'>View My Orders</Link>
                    <Link to='/shop' className='btn btn-outline-primary'>Continue Shopping</Link>
                </div>
            </div>
        );
    }

    if (lines.length === 0) {
        return (
            <div className='container py-5 text-center'>
                <div className='lux-eyebrow mb-3'>Checkout</div>
                <h3 className='lux-heading display-6 mt-2'>Nothing to check out</h3>
                <hr className='lux-rule' />
                <Link to='/shop' className='btn btn-primary mt-2'>Go to Shop</Link>
            </div>
        );
    }

    const validate = () => {
        const e = {};
        if (!form.name.trim()) e.name = 'Name is required.';
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = 'Enter a valid email.';
        if (!form.address.trim()) e.address = 'Delivery address is required.';
        if (form.card.replace(/\s/g, '').length < 12) e.card = 'Enter a valid card number.';
        if (!/^\d{2}\/\d{2}$/.test(form.expiry)) e.expiry = 'Use MM/YY.';
        if (!/^\d{3,4}$/.test(form.cvc)) e.cvc = '3–4 digits.';
        setErrors(e);
        return Object.keys(e).length === 0;
    };

    const submit = (ev) => {
        ev.preventDefault();
        if (!validate()) return;
        const order = placeOrder({
            customer: form.name.trim(),
            email: form.email.trim(),
            address: form.address.trim(),
            items: lines.map(({ product, qty }) => ({
                productId: product.id, name: product.name, price: product.price, qty,
            })),
            total,
            customerId: currentCustomer?.id || null,
        });
        toast.success(`Order #${order.id} placed successfully!`);
        setPlaced(order);
    };

    const field = (key, label, props = {}) => (
        <div className='mb-3'>
            <label className='form-label'>{label}</label>
            <input
                className={`form-control ${errors[key] ? 'is-invalid' : ''}`}
                value={form[key]}
                onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                {...props}
            />
            {errors[key] && <div className='invalid-feedback'>{errors[key]}</div>}
        </div>
    );

    return (
        <div className='container py-4'>
            <div className='lux-eyebrow mb-2'>Secure Checkout</div>
            <h3 className='lux-page-title mb-4'>Checkout</h3>
            <div className='row g-3'>
                <div className='col-lg-7'>
                    <div className='lux-panel'>
                            <form onSubmit={submit} noValidate>
                                <h6 className='lux-summary-title'>Your Details</h6>
                                {currentCustomer ? (
                                    <p className='text-secondary'>Signed in as <strong>{currentCustomer.name}</strong> ({currentCustomer.email}). This order will appear in your account.</p>
                                ) : (
                                    <p className='text-secondary'>Checking out as a guest. <Link to='/account/login'>Sign in</Link> or <Link to='/account/register'>register</Link> to keep orders in your account.</p>
                                )}
                                {field('name', 'Full name', { placeholder: 'Linn Htet Aung' })}
                                {field('email', 'Email', { type: 'email', placeholder: 'you@example.com' })}
                                {field('address', 'Delivery address', { placeholder: '1 High Street, London' })}
                                <h6 className='lux-summary-title mt-4'>Payment <span className='badge bg-secondary'>Demo — no real charge</span></h6>
                                {field('card', 'Card number', { placeholder: '4242 4242 4242 4242', inputMode: 'numeric' })}
                                <div className='row'>
                                    <div className='col-6'>{field('expiry', 'Expiry (MM/YY)', { placeholder: '12/28' })}</div>
                                    <div className='col-6'>{field('cvc', 'CVC', { placeholder: '123', inputMode: 'numeric' })}</div>
                                </div>
                                <button type='submit' className='btn btn-primary w-100 btn-lg'>
                                    <i className='bi bi-lock me-1'></i>Pay {money(total)}
                                </button>
                            </form>
                    </div>
                </div>
                <div className='col-lg-5'>
                    <div className='lux-panel'>
                            <h6 className='lux-summary-title'>Order Summary</h6>
                            {lines.map(({ product, qty }) => (
                                <div key={product.id} className='d-flex justify-content-between mb-1'>
                                    <span>{product.name} × {qty}</span>
                                    <span>{money(product.price * qty)}</span>
                                </div>
                            ))}
                            <hr />
                            <div className='d-flex justify-content-between mb-1'>
                                <span>Subtotal</span><span>{money(subtotal)}</span>
                            </div>
                            <div className='d-flex justify-content-between mb-1'>
                                <span>Delivery</span>
                                <span>{fee === 0 ? <span className='text-success fw-semibold'>FREE</span> : money(fee)}</span>
                            </div>
                            <div className='d-flex justify-content-between align-items-center lux-total'>
                                <span>Total</span><span>{money(total)}</span>
                            </div>
                            <button className='btn btn-link px-0' onClick={() => navigate('/cart')}>
                                <i className='bi bi-arrow-left me-1'></i>Back to cart
                            </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
