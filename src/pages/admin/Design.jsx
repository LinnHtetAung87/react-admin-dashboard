import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useStore, money, seedSettings } from '../../store';
import { ImageUpload, Stars, renderHeadline } from '../../components/ui';

const FONTS = ['Cormorant Garamond', 'Playfair Display', 'EB Garamond'];

function ColorField({ label, value, onChange }) {
    return (
        <div>
            <label className='form-label'>{label}</label>
            <div className='d-flex align-items-center gap-2'>
                <input
                    type='color' className='form-control form-control-color design-color-input'
                    value={value} onChange={(e) => onChange(e.target.value)}
                    aria-label={label}
                />
                <input
                    className='form-control' value={value}
                    onChange={(e) => onChange(e.target.value)}
                    aria-label={`${label} hex value`}
                />
            </div>
        </div>
    );
}

export default function Design() {
    const { settings, updateSettings, can, products } = useStore();
    const navigate = useNavigate();
    const allowed = can('settings.design');

    useEffect(() => {
        if (!allowed) {
            toast.error('Your role does not have permission to change the frontend design.');
            navigate('/admin', { replace: true });
        }
    }, [allowed, navigate]);

    const [form, setForm] = useState(() => ({
        storeName: settings.storeName,
        logoText: settings.logoText || '',
        announcement: settings.announcement || '',
        announcementOn: settings.announcementOn !== false,
        heroEyebrow: settings.heroEyebrow || '',
        heroHeadline: settings.heroHeadline || seedSettings.heroHeadline,
        heroSub: settings.heroSub || '',
        heroImage: settings.heroImage || '',
        showHero: settings.showHero !== false,
        accentColor: settings.accentColor || seedSettings.accentColor,
        redColor: settings.redColor || seedSettings.redColor,
        bgColor: settings.bgColor || seedSettings.bgColor,
        displayFont: settings.displayFont || seedSettings.displayFont,
        footerText: settings.footerText || '',
        showCategories: settings.showCategories !== false,
        productsPerRow: Number(settings.productsPerRow) || 4,
        maintenance: Boolean(settings.maintenance),
    }));

    const set = (key, value) => setForm((f) => ({ ...f, [key]: value }));
    const previewProduct = useMemo(
        () => products.find((p) => p.visible) || products[0],
        [products]
    );

    if (!allowed) return null;

    const save = (e) => {
        e.preventDefault();
        updateSettings({ ...form, productsPerRow: Number(form.productsPerRow) });
        toast.success('Design saved — live on the customer site now.');
    };

    const resetDefaults = () => {
        setForm((f) => ({
            ...f,
            logoText: '', announcementOn: true, heroEyebrow: '',
            heroHeadline: seedSettings.heroHeadline, heroSub: seedSettings.heroSub,
            heroImage: seedSettings.heroImage, showHero: true,
            accentColor: seedSettings.accentColor, redColor: seedSettings.redColor,
            bgColor: seedSettings.bgColor, displayFont: seedSettings.displayFont,
            footerText: seedSettings.footerText, showCategories: true, productsPerRow: 4,
        }));
        toast.info('Design defaults restored in the form — press Save to apply.');
    };

    const serif = { fontFamily: `'${form.displayFont}', Georgia, serif` };

    return (
        <>
            <div className='d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3'>
                <h4 className='mb-0'>Frontend Design</h4>
                <div className='d-flex gap-2'>
                    <Link to='/' className='btn btn-outline-secondary'>
                        <i className='bi bi-shop me-1'></i>View Storefront
                    </Link>
                    <button type='button' className='btn btn-outline-secondary' onClick={resetDefaults}>
                        <i className='bi bi-arrow-counterclockwise me-1'></i>Reset Defaults
                    </button>
                </div>
            </div>
            <p className='text-secondary'>
                Control how the customer site looks. The preview updates as you edit;
                press <strong>Save Design</strong> to publish. Colours and font also carry into dark mode
                (the background colour applies in light mode).
            </p>

            <form onSubmit={save}>
                <div className='row g-3'>
                    <div className='col-lg-7'>
                        <div className='card border-0 shadow-sm mb-3'>
                            <div className='card-body'>
                                <h6 className='card-title mb-3'><i className='bi bi-gem me-2'></i>Brand</h6>
                                <div className='row g-3'>
                                    <div className='col-md-6'>
                                        <label className='form-label'>Store name</label>
                                        <input className='form-control' value={form.storeName} required
                                            onChange={(e) => set('storeName', e.target.value)} />
                                    </div>
                                    <div className='col-md-6'>
                                        <label className='form-label'>Logo script text</label>
                                        <input className='form-control' value={form.logoText}
                                            placeholder={form.storeName}
                                            onChange={(e) => set('logoText', e.target.value)} />
                                        <small className='text-secondary'>Shown in the full-screen menu. Blank = store name.</small>
                                    </div>
                                    <div className='col-12'>
                                        <label className='form-label'>Announcement banner</label>
                                        <input className='form-control' value={form.announcement}
                                            onChange={(e) => set('announcement', e.target.value)} />
                                    </div>
                                    <div className='col-12'>
                                        <div className='form-check form-switch'>
                                            <input className='form-check-input' type='checkbox' id='announcementOn'
                                                checked={form.announcementOn}
                                                onChange={(e) => set('announcementOn', e.target.checked)} />
                                            <label className='form-check-label' htmlFor='announcementOn'>Show announcement banner</label>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className='card border-0 shadow-sm mb-3'>
                            <div className='card-body'>
                                <h6 className='card-title mb-3'><i className='bi bi-image me-2'></i>Hero</h6>
                                <div className='form-check form-switch mb-3'>
                                    <input className='form-check-input' type='checkbox' id='showHero'
                                        checked={form.showHero}
                                        onChange={(e) => set('showHero', e.target.checked)} />
                                    <label className='form-check-label' htmlFor='showHero'>Show hero section</label>
                                </div>
                                <div className='row g-3'>
                                    <div className='col-12'>
                                        <label className='form-label'>Eyebrow text</label>
                                        <input className='form-control' value={form.heroEyebrow}
                                            placeholder={`${form.storeName} · Collection`}
                                            onChange={(e) => set('heroEyebrow', e.target.value)} />
                                        <small className='text-secondary'>Small line above the headline. Blank = store name · Collection.</small>
                                    </div>
                                    <div className='col-12'>
                                        <label className='form-label'>Headline</label>
                                        <input className='form-control' value={form.heroHeadline}
                                            onChange={(e) => set('heroHeadline', e.target.value)} />
                                        <small className='text-secondary'>Wrap a word in *asterisks* for italic accent, e.g. The Art of *Everyday* Luxury.</small>
                                    </div>
                                    <div className='col-12'>
                                        <label className='form-label'>Sub-headline</label>
                                        <textarea className='form-control' rows='2' value={form.heroSub}
                                            onChange={(e) => set('heroSub', e.target.value)} />
                                    </div>
                                    <div className='col-12'>
                                        <ImageUpload
                                            label='Hero image'
                                            value={form.heroImage}
                                            onChange={(image) => set('heroImage', image)}
                                            hint='Upload a hero photo — removed = no hero image'
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className='card border-0 shadow-sm mb-3'>
                            <div className='card-body'>
                                <h6 className='card-title mb-3'><i className='bi bi-palette me-2'></i>Colours &amp; Font</h6>
                                <div className='row g-3'>
                                    <div className='col-md-4'>
                                        <ColorField label='Accent (gold)' value={form.accentColor}
                                            onChange={(v) => set('accentColor', v)} />
                                    </div>
                                    <div className='col-md-4'>
                                        <ColorField label='Red accent' value={form.redColor}
                                            onChange={(v) => set('redColor', v)} />
                                    </div>
                                    <div className='col-md-4'>
                                        <ColorField label='Background (ivory)' value={form.bgColor}
                                            onChange={(v) => set('bgColor', v)} />
                                    </div>
                                    <div className='col-12'>
                                        <label className='form-label'>Display serif font</label>
                                        <select className='form-select' value={form.displayFont}
                                            onChange={(e) => set('displayFont', e.target.value)}>
                                            {FONTS.map((f) => <option key={f} value={f}>{f}</option>)}
                                        </select>
                                        <div className='mt-2' style={{ ...serif, fontSize: '1.6rem' }}>
                                            The Art of Everyday Luxury
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className='card border-0 shadow-sm mb-3'>
                            <div className='card-body'>
                                <h6 className='card-title mb-3'><i className='bi bi-layout-text-window me-2'></i>Layout &amp; Footer</h6>
                                <div className='mb-3'>
                                    <label className='form-label'>Footer text</label>
                                    <textarea className='form-control' rows='2' value={form.footerText}
                                        onChange={(e) => set('footerText', e.target.value)} />
                                </div>
                                <div className='row g-3 align-items-end'>
                                    <div className='col-md-6'>
                                        <div className='form-check form-switch mb-2'>
                                            <input className='form-check-input' type='checkbox' id='showCategories'
                                                checked={form.showCategories}
                                                onChange={(e) => set('showCategories', e.target.checked)} />
                                            <label className='form-check-label' htmlFor='showCategories'>Show category filter</label>
                                        </div>
                                        <div className='form-check form-switch'>
                                            <input className='form-check-input' type='checkbox' id='designMaintenance'
                                                checked={form.maintenance}
                                                onChange={(e) => set('maintenance', e.target.checked)} />
                                            <label className='form-check-label' htmlFor='designMaintenance'>
                                                Maintenance mode <span className='text-secondary'>(same switch as Settings)</span>
                                            </label>
                                        </div>
                                    </div>
                                    <div className='col-md-6'>
                                        <label className='form-label'>Products per row (desktop)</label>
                                        <select className='form-select' value={form.productsPerRow}
                                            onChange={(e) => set('productsPerRow', Number(e.target.value))}>
                                            <option value={3}>3 per row</option>
                                            <option value={4}>4 per row</option>
                                        </select>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <button type='submit' className='btn btn-primary btn-lg w-100 mb-4'>
                            <i className='bi bi-check-lg me-1'></i>Save Design
                        </button>
                    </div>

                    <div className='col-lg-5'>
                        <div className='design-preview-sticky'>
                            <div className='lux-eyebrow mb-2'>Live Preview</div>
                            <div
                                className='design-preview'
                                style={{
                                    background: form.bgColor,
                                    '--lux-gold': form.accentColor,
                                    '--lux-gold-dark': form.accentColor,
                                    '--lux-red': form.redColor,
                                    '--lux-serif': `'${form.displayFont}', Georgia, serif`,
                                }}
                            >
                                {form.announcementOn && form.announcement && (
                                    <div className='announcement-bar'>{form.announcement}</div>
                                )}
                                <div className='design-preview-header'>
                                    <i className='bi bi-list'></i>
                                    <span style={{ ...serif, letterSpacing: '0.22em', textTransform: 'uppercase', fontWeight: 600 }}>
                                        {form.storeName || 'Store Name'}
                                    </span>
                                    <i className='bi bi-bag'></i>
                                </div>
                                <div className='design-preview-script' style={{ color: '#141414' }}>
                                    {form.logoText || form.storeName || 'Store Name'}
                                </div>
                                {form.showHero && (
                                    <div className='design-preview-hero'>
                                        <div>
                                            <div className='lux-eyebrow mb-2' style={{ color: form.accentColor }}>
                                                {form.heroEyebrow || `${form.storeName} · Collection`}
                                            </div>
                                            <div className='hero-title design-preview-title' style={serif}>
                                                {renderHeadline(form.heroHeadline)}
                                            </div>
                                            <hr className='lux-rule lux-rule-start' style={{ background: form.accentColor }} />
                                            <p className='hero-lede mb-0'>{form.heroSub}</p>
                                        </div>
                                        {form.heroImage && (
                                            <img src={form.heroImage} alt='Hero preview' className='design-preview-hero-img' />
                                        )}
                                    </div>
                                )}
                                {form.showCategories && (
                                    <div className='design-preview-cats'>
                                        <span className='lux-filter-btn active' style={{ borderBottomColor: form.accentColor }}>All</span>
                                        <span className='lux-filter-btn'>Audio</span>
                                        <span className='lux-filter-btn'>Gaming</span>
                                    </div>
                                )}
                                {previewProduct && (
                                    <div className='design-preview-card'>
                                        {previewProduct.image
                                            ? <img src={previewProduct.image} alt='' className='product-photo' />
                                            : <span className='product-emoji'>{previewProduct.emoji}</span>}
                                        <div className='pt-3 text-center'>
                                            <div className='product-category mb-1' style={{ color: form.accentColor }}>
                                                {previewProduct.category}
                                            </div>
                                            <div className='product-name mb-1' style={serif}>{previewProduct.name}</div>
                                            <Stars rating={previewProduct.rating} />
                                            <div className='product-price my-2'>{money(previewProduct.price)}</div>
                                            <span className='btn btn-primary w-100'>Add to Bag</span>
                                        </div>
                                    </div>
                                )}
                                <div className='design-preview-footer'>
                                    <div className='lux-red-bar' style={{ background: form.redColor }}></div>
                                    <div className='p-3'>
                                        <div style={{ ...serif, letterSpacing: '0.22em', textTransform: 'uppercase', color: '#f2ede3' }}>
                                            {form.storeName}
                                        </div>
                                        <p className='mb-0 mt-2 small'>{form.footerText}</p>
                                    </div>
                                </div>
                            </div>
                            <small className='text-secondary d-block mt-2'>
                                Scaled mock of the storefront — save to publish to the real site.
                            </small>
                        </div>
                    </div>
                </div>
            </form>
        </>
    );
}
