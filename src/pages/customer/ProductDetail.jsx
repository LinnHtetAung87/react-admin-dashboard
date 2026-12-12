import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useStore, money } from '../../store';
import { Stars, ProductImage } from '../../components/ui';

export default function ProductDetail() {
    const { id } = useParams();
    const { products, addToCart, settings } = useStore();
    const [qty, setQty] = useState(1);

    const product = products.find((p) => p.id === Number(id) && p.visible);

    useEffect(() => {
        window.scrollTo({ top: 0 });
        setQty(1);
    }, [id]);

    if (!product) {
        return (
            <div className='container py-5 text-center'>
                <div className='lux-eyebrow mb-3'>La Collection</div>
                <h3 className='lux-heading display-6'>This piece is unavailable</h3>
                <hr className='lux-rule' />
                <p className='text-secondary'>It may have sold out or been withdrawn from the boutique.</p>
                <Link to='/shop' className='btn btn-primary mt-2'>Return to the Collection</Link>
            </div>
        );
    }

    const related = products
        .filter((p) => p.visible && p.category === product.category && p.id !== product.id)
        .slice(0, 4);
    const fee = Number(settings.deliveryFee ?? 4.99);
    const threshold = Number(settings.freeDeliveryThreshold ?? 50);

    const stockNote = product.stock === 0
        ? <span className='stock-note out'>Out of Stock</span>
        : product.stock <= 5
            ? <span className='stock-note low'>Only {product.stock} Remaining</span>
            : <span className='stock-note'>In Stock — Ready to Ship</span>;

    const add = () => {
        addToCart(product.id, qty);
        toast.success(`${product.name} × ${qty} added to your bag.`);
    };

    return (
        <div className='container py-4 py-md-5'>
            <nav className='lux-breadcrumb mb-4' aria-label='Breadcrumb'>
                <Link to='/'>Home</Link>
                <span className='mx-2'>›</span>
                <Link to={`/shop?category=${encodeURIComponent(product.category)}`}>{product.category}</Link>
                <span className='mx-2'>›</span>
                <span>{product.name}</span>
            </nav>

            <div className='row g-5'>
                <div className='col-lg-6'>
                    <div className='hero-image-wrap'>
                        <ProductImage
                            product={product}
                            className='product-detail-page-photo'
                            emojiClassName='product-detail-emoji'
                        />
                    </div>
                </div>
                <div className='col-lg-6'>
                    <div className='product-category mb-2'>{product.category}</div>
                    <h1 className='lux-heading display-6 mb-2'>{product.name}</h1>
                    <div className='mb-3'><Stars rating={product.rating} /></div>
                    <div className='lux-total mb-3'>{money(product.price)}</div>
                    <p className='product-detail-desc'>{product.description}</p>
                    <p className='mb-4'>{stockNote}</p>

                    <div className='d-flex align-items-stretch gap-2 mb-4'>
                        <div className='input-group w-auto'>
                            <button
                                className='btn btn-outline-secondary'
                                onClick={() => setQty((q) => Math.max(1, q - 1))}
                                aria-label='Decrease quantity'
                            >−</button>
                            <input className='form-control text-center qty-input' value={qty} readOnly aria-label='Quantity' />
                            <button
                                className='btn btn-outline-secondary'
                                onClick={() => setQty((q) => Math.min(product.stock || 1, q + 1))}
                                aria-label='Increase quantity'
                            >+</button>
                        </div>
                        <button className='btn btn-primary flex-grow-1' disabled={product.stock === 0} onClick={add}>
                            {product.stock === 0 ? 'Out of Stock' : `Add to Bag — ${money(product.price * qty)}`}
                        </button>
                    </div>

                    <div>
                        <div className='lux-service-line'>
                            <i className='bi bi-truck'></i>
                            <span>
                                Complimentary delivery on orders over {money(threshold)}
                                {fee > 0 ? ` — otherwise ${money(fee)}` : ''}. Dispatched within 24 hours, tracked to your door.
                            </span>
                        </div>
                        <div className='lux-service-line'>
                            <i className='bi bi-arrow-counterclockwise'></i>
                            <span>30-day returns, no questions asked. Prepaid label included with every order.</span>
                        </div>
                        <div className='lux-service-line'>
                            <i className='bi bi-shield-check'></i>
                            <span>Two-year warranty and concierge support from the {settings.storeName} atelier.</span>
                        </div>
                    </div>
                </div>
            </div>

            {related.length > 0 && (
                <section className='mt-5 pt-4'>
                    <div className='text-center mb-4'>
                        <div className='lux-eyebrow mb-2'>You May Also Admire</div>
                        <h2 className='lux-heading display-6 mb-0'>Related Pieces</h2>
                        <hr className='lux-rule' />
                    </div>
                    <div className='row g-4 justify-content-center'>
                        {related.map((p) => (
                            <div className='col-6 col-md-4 col-lg-3' key={p.id}>
                                <div className='product-card h-100 d-flex flex-column'>
                                    <Link to={`/product/${p.id}`} className='product-media' aria-label={`View ${p.name}`}>
                                        <ProductImage product={p} />
                                    </Link>
                                    <div className='pt-3 d-flex flex-column flex-grow-1 text-center'>
                                        <div className='product-category mb-1'>{p.category}</div>
                                        <h3 className='product-name mb-1'>
                                            <Link to={`/product/${p.id}`} className='product-name-link'>{p.name}</Link>
                                        </h3>
                                        <Stars rating={p.rating} />
                                        <p className='product-desc mt-2 mb-0'>{p.description}</p>
                                        <div className='mt-auto pt-2'>
                                            <div className='product-price'>{money(p.price)}</div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </section>
            )}
        </div>
    );
}
