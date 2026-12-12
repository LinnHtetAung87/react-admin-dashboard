import React, { useMemo, useState } from 'react';
import { toast } from 'react-toastify';
import { useStore, money } from '../../store';
import { Modal, Stars } from '../../components/ui';

export default function Shop() {
    const { products, addToCart, settings } = useStore();
    const [search, setSearch] = useState('');
    const [category, setCategory] = useState('All');
    const [sort, setSort] = useState('featured');
    const [detail, setDetail] = useState(null);
    const [qty, setQty] = useState(1);

    const visible = useMemo(() => products.filter((p) => p.visible), [products]);
    const categories = useMemo(() => ['All', ...new Set(visible.map((p) => p.category))], [visible]);

    const filtered = useMemo(() => {
        let list = visible.filter((p) =>
            (category === 'All' || p.category === category) &&
            p.name.toLowerCase().includes(search.toLowerCase())
        );
        if (sort === 'price-asc') list = [...list].sort((a, b) => a.price - b.price);
        if (sort === 'price-desc') list = [...list].sort((a, b) => b.price - a.price);
        if (sort === 'name') list = [...list].sort((a, b) => a.name.localeCompare(b.name));
        if (sort === 'rating') list = [...list].sort((a, b) => b.rating - a.rating);
        return list;
    }, [visible, search, category, sort]);

    const add = (product, amount = 1) => {
        addToCart(product.id, amount);
        toast.success(`${product.emoji} ${product.name} added to cart.`);
    };

    return (
        <>
            <section className='hero-section text-center py-5 px-3'>
                <h1 className='display-5 fw-bold'>Welcome to {settings.storeName}</h1>
                <p className='lead text-secondary mb-4'>Quality tech, honest prices, fast UK delivery.</p>
                <div className='row justify-content-center'>
                    <div className='col-md-6 col-lg-5'>
                        <div className='input-group input-group-lg shadow-sm'>
                            <span className='input-group-text'><i className='bi bi-search'></i></span>
                            <input
                                className='form-control' placeholder='Search products…'
                                value={search} onChange={(e) => setSearch(e.target.value)}
                            />
                        </div>
                    </div>
                </div>
            </section>

            <div className='container pb-4'>
                <div className='d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3'>
                    <div className='btn-group flex-wrap' role='group'>
                        {categories.map((c) => (
                            <button
                                key={c}
                                className={`btn btn-sm ${category === c ? 'btn-primary' : 'btn-outline-primary'}`}
                                onClick={() => setCategory(c)}
                            >
                                {c}
                            </button>
                        ))}
                    </div>
                    <select className='form-select w-auto' value={sort} onChange={(e) => setSort(e.target.value)} aria-label='Sort products'>
                        <option value='featured'>Featured</option>
                        <option value='price-asc'>Price: Low to High</option>
                        <option value='price-desc'>Price: High to Low</option>
                        <option value='name'>Name A–Z</option>
                        <option value='rating'>Top Rated</option>
                    </select>
                </div>

                <div className='row g-3'>
                    {filtered.map((p) => (
                        <div className='col-6 col-md-4 col-lg-3' key={p.id}>
                            <div className='card border-0 shadow-sm h-100 product-card'>
                                <button
                                    className='product-emoji border-0 bg-transparent'
                                    onClick={() => { setDetail(p); setQty(1); }}
                                    aria-label={`View ${p.name}`}
                                >
                                    {p.emoji}
                                </button>
                                <div className='card-body d-flex flex-column'>
                                    <span className='badge bg-secondary align-self-start mb-1'>{p.category}</span>
                                    <h6 className='card-title mb-1'>{p.name}</h6>
                                    <Stars rating={p.rating} />
                                    <div className='mt-auto pt-2'>
                                        <div className='d-flex justify-content-between align-items-center mb-2'>
                                            <span className='fs-5 fw-bold'>{money(p.price)}</span>
                                            {p.stock === 0
                                                ? <span className='badge bg-danger'>Out of stock</span>
                                                : p.stock <= 5
                                                    ? <span className='badge bg-warning text-dark'>Only {p.stock} left</span>
                                                    : <span className='badge bg-success'>In stock</span>}
                                        </div>
                                        <button
                                            className='btn btn-primary w-100'
                                            disabled={p.stock === 0}
                                            onClick={() => add(p)}
                                        >
                                            <i className='bi bi-cart-plus me-1'></i>
                                            {p.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                    {filtered.length === 0 && (
                        <div className='col-12 text-center text-secondary py-5'>
                            <i className='bi bi-search display-4'></i>
                            <p className='mt-3'>No products match your search.</p>
                        </div>
                    )}
                </div>
            </div>

            {detail && (
                <Modal title={detail.name} onClose={() => setDetail(null)}>
                    <div className='text-center product-emoji-lg mb-3'>{detail.emoji}</div>
                    <p>{detail.description}</p>
                    <div className='d-flex justify-content-between align-items-center mb-3'>
                        <span className='fs-4 fw-bold'>{money(detail.price)}</span>
                        <Stars rating={detail.rating} />
                    </div>
                    <p className='text-secondary small'>
                        Category: {detail.category} · {detail.stock > 0 ? `${detail.stock} in stock` : 'Out of stock'}
                    </p>
                    <div className='d-flex align-items-center gap-2'>
                        <div className='input-group w-auto'>
                            <button className='btn btn-outline-secondary' onClick={() => setQty((q) => Math.max(1, q - 1))}>−</button>
                            <input className='form-control text-center qty-input' value={qty} readOnly aria-label='Quantity' />
                            <button className='btn btn-outline-secondary' onClick={() => setQty((q) => Math.min(detail.stock || 1, q + 1))}>+</button>
                        </div>
                        <button
                            className='btn btn-primary flex-grow-1'
                            disabled={detail.stock === 0}
                            onClick={() => { add(detail, qty); setDetail(null); }}
                        >
                            <i className='bi bi-cart-plus me-1'></i>Add {qty} to Cart — {money(detail.price * qty)}
                        </button>
                    </div>
                </Modal>
            )}
        </>
    );
}
