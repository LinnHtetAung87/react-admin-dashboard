import React, { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useStore, money } from '../../store';
import { Stars, ProductImage, renderHeadline, PromoBanners } from '../../components/ui';


export default function Shop() {
    const { products, addToCart, settings } = useStore();
    const [searchParams, setSearchParams] = useSearchParams();
    const [search, setSearch] = useState('');
    const [sort, setSort] = useState('featured');
    const category = searchParams.get('category') || 'All';

    const visible = useMemo(() => products.filter((p) => p.visible), [products]);
    const categories = useMemo(() => ['All', ...new Set(visible.map((p) => p.category))], [visible]);
    const activeCategory = categories.includes(category) ? category : 'All';

    // Scroll to the collection when arriving via a menu category link.
    useEffect(() => {
        if (searchParams.get('category')) {
            document.getElementById('collection')?.scrollIntoView({ behavior: 'smooth' });
        }
    }, [searchParams]);

    const pickCategory = (c) => {
        setSearchParams(c === 'All' ? {} : { category: c }, { replace: true });
    };

    const filtered = useMemo(() => {
        const q = search.toLowerCase();
        let list = visible.filter((p) =>
            (activeCategory === 'All' || p.category === activeCategory) &&
            (p.name.toLowerCase().includes(q) || (p.description || '').toLowerCase().includes(q))
        );
        if (sort === 'price-asc') list = [...list].sort((a, b) => a.price - b.price);
        if (sort === 'price-desc') list = [...list].sort((a, b) => b.price - a.price);
        if (sort === 'name') list = [...list].sort((a, b) => a.name.localeCompare(b.name));
        if (sort === 'rating') list = [...list].sort((a, b) => b.rating - a.rating);
        return list;
    }, [visible, search, activeCategory, sort]);

    const add = (product) => {
        addToCart(product.id, 1);
        toast.success(`${product.name} added to your bag.`);
    };

    const stockNote = (p) => {
        if (p.stock === 0) return <span className='stock-note out'>Out of Stock</span>;
        if (p.stock <= 5) return <span className='stock-note low'>Only {p.stock} Remaining</span>;
        return <span className='stock-note'>In Stock</span>;
    };

    const heroCentered = settings.heroAlign === 'center';
    const searchBox = (
        <div className={`input-group input-group-lg hero-search ${heroCentered ? 'mx-auto' : ''}`} style={{ maxWidth: '28rem' }}>
            <span className='input-group-text'><i className='bi bi-search'></i></span>
            <input
                className='form-control' placeholder='Search the collection…'
                value={search} onChange={(e) => setSearch(e.target.value)}
                aria-label='Search products'
            />
        </div>
    );

    return (
        <>
            {settings.showHero !== false && (
            <section className='hero-section'>
                <div className='container'>
                    <div className='row align-items-center g-5'>
                        <div className={`col-lg-6 ${heroCentered ? 'text-center' : ''}`}>
                            <div className='lux-eyebrow mb-3'>{settings.heroEyebrow || `${settings.storeName} · Collection`}</div>
                            <h1 className='hero-title'>{renderHeadline(settings.heroHeadline || 'The Art of *Everyday* Luxury')}</h1>
                            <hr className={`lux-rule ${heroCentered ? '' : 'lux-rule-start'}`} />
                            <p className={`hero-lede mb-4 ${heroCentered ? 'mx-auto' : ''}`}>{settings.heroSub}</p>
                            {searchBox}
                        </div>
                        {settings.heroImage && (
                            <div className='col-lg-6'>
                                <div className='hero-image-wrap'>
                                    <img src={settings.heroImage} alt={settings.storeName} className='hero-image' />
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </section>
            )}

            <PromoBanners banners={settings.banners} position='below-hero' />

            <div className={`container pb-4 ${settings.showHero === false ? 'pt-5' : ''}`} id='collection'>
                <div className='text-center mb-4'>
                    <div className='lux-eyebrow mb-2'>Curated For You</div>
                    <h2 className='lux-heading display-6 mb-0'>The Collection</h2>
                    <hr className='lux-rule' />
                </div>

                {settings.showHero === false && <div className='d-flex justify-content-center mb-4'>{searchBox}</div>}

                <div className='d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4 pb-3 border-bottom'>
                    {settings.showCategories !== false ? (
                    <div role='group' aria-label='Filter by category'>
                        {categories.map((c) => (
                            <button
                                key={c}
                                className={`lux-filter-btn ${activeCategory === c ? 'active' : ''}`}
                                onClick={() => pickCategory(c)}
                            >
                                {c}
                            </button>
                        ))}
                    </div>
                    ) : <span></span>}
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
                        <div className={`col-6 col-md-4 ${Number(settings.productsPerRow) === 3 ? 'col-lg-4' : 'col-lg-3'}`} key={p.id}>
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
            <PromoBanners banners={settings.banners} position='above-footer' />
        </>
    );
}
