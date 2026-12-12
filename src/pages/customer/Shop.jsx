import React, { useMemo, useState } from 'react';
import { toast } from 'react-toastify';
import { useStore, money } from '../../store';
import { Modal, Stars, ProductImage } from '../../components/ui';

const HERO_IMAGE = 'https://images.unsplash.com/photo-1547996160-81dfa63595aa?auto=format&fit=crop&w=1400&q=80';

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
        toast.success(`${product.name} added to your bag.`);
    };

    const stockNote = (p) => {
        if (p.stock === 0) return <span className='stock-note out'>Out of Stock</span>;
        if (p.stock <= 5) return <span className='stock-note low'>Only {p.stock} Remaining</span>;
        return <span className='stock-note'>In Stock</span>;
    };

    return (
        <>
            <section className='hero-section'>
                <div className='container'>
                    <div className='row align-items-center g-5'>
                        <div className='col-lg-6'>
                            <div className='lux-eyebrow mb-3'>{settings.storeName} · Collection</div>
                            <h1 className='hero-title'>The Art of <em>Everyday</em> Luxury</h1>
                            <hr className='lux-rule lux-rule-start' />
                            <p className='hero-lede mb-4'>
                                Discover a curated collection of fine technology —
                                considered design, honest prices, delivered with care across the UK.
                            </p>
                            <div className='input-group input-group-lg hero-search' style={{ maxWidth: '28rem' }}>
                                <span className='input-group-text'><i className='bi bi-search'></i></span>
                                <input
                                    className='form-control' placeholder='Search the collection…'
                                    value={search} onChange={(e) => setSearch(e.target.value)}
                                    aria-label='Search products'
                                />
                            </div>
                        </div>
                        <div className='col-lg-6'>
                            <div className='hero-image-wrap'>
                                <img src={HERO_IMAGE} alt='Luxury timepiece' className='hero-image' />
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            <div className='container pb-4'>
                <div className='text-center mb-4'>
                    <div className='lux-eyebrow mb-2'>Curated For You</div>
                    <h2 className='lux-heading display-6 mb-0'>The Collection</h2>
                    <hr className='lux-rule' />
                </div>

                <div className='d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4 pb-3 border-bottom'>
                    <div role='group' aria-label='Filter by category'>
                        {categories.map((c) => (
                            <button
                                key={c}
                                className={`lux-filter-btn ${category === c ? 'active' : ''}`}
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

                <div className='row g-4'>
                    {filtered.map((p) => (
                        <div className='col-6 col-md-4 col-lg-3' key={p.id}>
                            <div className='product-card h-100 d-flex flex-column'>
                                <button
                                    className='product-media'
                                    onClick={() => { setDetail(p); setQty(1); }}
                                    aria-label={`View ${p.name}`}
                                >
                                    <ProductImage product={p} />
                                </button>
                                <div className='pt-3 d-flex flex-column flex-grow-1 text-center'>
                                    <div className='product-category mb-1'>{p.category}</div>
                                    <h3 className='product-name mb-1'>{p.name}</h3>
                                    <Stars rating={p.rating} />
                                    <div className='mt-auto pt-2'>
                                        <div className='product-price mb-1'>{money(p.price)}</div>
                                        <div className='mb-3'>{stockNote(p)}</div>
                                        <button
                                            className='btn btn-primary w-100'
                                            disabled={p.stock === 0}
                                            onClick={() => add(p)}
                                        >
                                            {p.stock === 0 ? 'Out of Stock' : 'Add to Bag'}
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                    {filtered.length === 0 && (
                        <div className='col-12 text-center py-5'>
                            <div className='lux-eyebrow mb-3'>No Results</div>
                            <p className='text-secondary'>No pieces match your search.</p>
                        </div>
                    )}
                </div>
            </div>

            {detail && (
                <Modal title={detail.name} onClose={() => setDetail(null)} size='modal-lg'>
                    <ProductImage product={detail} className='product-detail-photo mb-4' emojiClassName='product-emoji product-emoji-lg mb-4' />
                    <div className='product-category mb-2'>{detail.category}</div>
                    <p className='text-secondary'>{detail.description}</p>
                    <div className='d-flex justify-content-between align-items-center mb-3'>
                        <span className='lux-total'>{money(detail.price)}</span>
                        <Stars rating={detail.rating} />
                    </div>
                    <p className='mb-4'>{stockNote(detail)}</p>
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
                            Add {qty} to Bag — {money(detail.price * qty)}
                        </button>
                    </div>
                </Modal>
            )}
        </>
    );
}
