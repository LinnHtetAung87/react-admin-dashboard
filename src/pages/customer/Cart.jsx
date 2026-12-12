import React from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useStore, money, deliveryFeeFor } from '../../store';
import { ProductImage } from '../../components/ui';

export default function Cart() {
    const { cart, products, setCartQty, removeFromCart, settings } = useStore();
    const lines = cart
        .map((i) => ({ ...i, product: products.find((p) => p.id === i.productId) }))
        .filter((i) => i.product);
    const subtotal = lines.reduce((s, i) => s + i.product.price * i.qty, 0);
    const fee = deliveryFeeFor(subtotal, settings);
    const threshold = Number(settings.freeDeliveryThreshold ?? 50);

    if (lines.length === 0) {
        return (
            <div className='container py-5 text-center'>
                <div className='lux-eyebrow mb-3'>Shopping Bag</div>
                <h3 className='lux-heading display-6 mt-2'>Your bag is empty</h3>
                <hr className='lux-rule' />
                <p className='text-secondary'>Add some products and they will show up here.</p>
                <Link to='/shop' className='btn btn-primary'>Continue Shopping</Link>
            </div>
        );
    }

    return (
        <div className='container py-4'>
            <div className='lux-eyebrow mb-2'>Shopping Bag</div>
            <h3 className='lux-page-title mb-4'>Your Bag</h3>
            <div className='row g-3'>
                <div className='col-lg-8'>
                    <div className='lux-panel'>
                            {lines.map(({ product, qty }) => (
                                <div key={product.id} className='d-flex align-items-center gap-3 py-2 border-bottom'>
                                    <ProductImage product={product} className='cart-thumb' emojiClassName='cart-thumb-emoji' />
                                    <div className='flex-grow-1'>
                                        <div className='fw-semibold'>{product.name}</div>
                                        <small className='text-secondary'>{money(product.price)} each</small>
                                    </div>
                                    <div className='input-group w-auto'>
                                        <button className='btn btn-outline-secondary btn-sm' onClick={() => setCartQty(product.id, qty - 1)}>−</button>
                                        <input className='form-control form-control-sm text-center qty-input' value={qty} readOnly aria-label='Quantity' />
                                        <button className='btn btn-outline-secondary btn-sm'
                                            onClick={() => setCartQty(product.id, Math.min(product.stock, qty + 1))}>+</button>
                                    </div>
                                    <div className='fw-bold cart-line-total'>{money(product.price * qty)}</div>
                                    <button
                                        className='btn btn-sm btn-outline-danger'
                                        aria-label={`Remove ${product.name}`}
                                        onClick={() => { removeFromCart(product.id); toast.info(`${product.name} removed from cart.`); }}
                                    >
                                        <i className='bi bi-trash'></i>
                                    </button>
                                </div>
                            ))}
                    </div>
                </div>
                <div className='col-lg-4'>
                    <div className='lux-panel'>
                            <h6 className='lux-summary-title'>Order Summary</h6>
                            <div className='d-flex justify-content-between mb-1'>
                                <span>Subtotal</span><span>{money(subtotal)}</span>
                            </div>
                            <div className='d-flex justify-content-between mb-1'>
                                <span>Delivery</span>
                                <span>{fee === 0 ? <span className='text-success fw-semibold'>FREE</span> : money(fee)}</span>
                            </div>
                            {fee > 0 && (
                                <small className='text-secondary d-block mb-1'>
                                    Add {money(threshold - subtotal)} more for free delivery.
                                </small>
                            )}
                            <hr />
                            <div className='d-flex justify-content-between align-items-center mb-3 lux-total'>
                                <span>Total</span><span>{money(subtotal + fee)}</span>
                            </div>
                            <Link to='/checkout' className='btn btn-primary w-100'>
                                <i className='bi bi-lock me-1'></i>Checkout
                            </Link>
                            <Link to='/shop' className='btn btn-link w-100'>Continue shopping</Link>
                    </div>
                </div>
            </div>
        </div>
    );
}
