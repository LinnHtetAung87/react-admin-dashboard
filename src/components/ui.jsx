import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';

export function Modal({ title, onClose, children, footer, size = '' }) {
    return (
        <>
            <div className='modal-backdrop fade show'></div>
            <div className='modal fade show d-block' tabIndex='-1' role='dialog'>
                <div className={`modal-dialog modal-dialog-centered ${size}`}>
                    <div className='modal-content'>
                        <div className='modal-header'>
                            <h5 className='modal-title'>{title}</h5>
                            <button type='button' className='btn-close' onClick={onClose} aria-label='Close'></button>
                        </div>
                        <div className='modal-body'>{children}</div>
                        {footer && <div className='modal-footer'>{footer}</div>}
                    </div>
                </div>
            </div>
        </>
    );
}

export function ConfirmModal({ title, message, confirmLabel = 'Delete', onConfirm, onClose }) {
    return (
        <Modal
            title={title}
            onClose={onClose}
            footer={(
                <>
                    <button className='btn btn-secondary' onClick={onClose}>Cancel</button>
                    <button className='btn btn-danger' onClick={onConfirm}>{confirmLabel}</button>
                </>
            )}
        >
            <p className='mb-0'>{message}</p>
        </Modal>
    );
}

export function Pagination({ page, totalPages, onPage }) {
    if (totalPages <= 1) return null;
    const pages = Array.from({ length: totalPages }, (_, i) => i + 1);
    return (
        <nav>
            <ul className='pagination pagination-sm mb-0'>
                <li className={`page-item ${page === 1 ? 'disabled' : ''}`}>
                    <button className='page-link' onClick={() => onPage(page - 1)}>Previous</button>
                </li>
                {pages.map((p) => (
                    <li key={p} className={`page-item ${p === page ? 'active' : ''}`}>
                        <button className='page-link' onClick={() => onPage(p)}>{p}</button>
                    </li>
                ))}
                <li className={`page-item ${page === totalPages ? 'disabled' : ''}`}>
                    <button className='page-link' onClick={() => onPage(page + 1)}>Next</button>
                </li>
            </ul>
        </nav>
    );
}

export function StatusBadge({ status }) {
    const map = {
        Active: 'success', Suspended: 'danger',
        Processing: 'warning', Shipped: 'primary', Delivered: 'success', Cancelled: 'danger',
    };
    return <span className={`badge bg-${map[status] || 'secondary'}`}>{status}</span>;
}

export function RoleBadge({ role }) {
    const map = { Admin: 'danger', Manager: 'warning', Staff: 'info', Customer: 'secondary' };
    return <span className={`badge bg-${map[role] || 'secondary'}`}>{role}</span>;
}

export function BarChart({ data, labels, height = 180, color = '#0d6efd', format = (v) => v }) {
    const max = Math.max(...data, 1);
    const barW = 100 / data.length;
    return (
        <svg viewBox={`0 0 100 ${height}`} className='w-100' style={{ height }} preserveAspectRatio='none'>
            {data.map((v, i) => {
                const h = (v / max) * (height - 30);
                return (
                    <g key={i}>
                        <rect x={i * barW + barW * 0.2} y={height - 20 - h} width={barW * 0.6} height={h} rx='1.5' fill={color}>
                            <title>{`${labels[i]}: ${format(v)}`}</title>
                        </rect>
                        <text x={i * barW + barW / 2} y={height - 6} textAnchor='middle' fontSize='4.5' fill='currentColor'>
                            {labels[i]}
                        </text>
                    </g>
                );
            })}
        </svg>
    );
}

export function DonutChart({ slices, size = 180 }) {
    const total = slices.reduce((s, x) => s + x.value, 0) || 1;
    const r = 70;
    const c = 2 * Math.PI * r;
    let offset = 0;
    return (
        <div className='d-flex align-items-center gap-3 flex-wrap'>
            <svg width={size} height={size} viewBox='0 0 180 180'>
                {slices.map((s, i) => {
                    const frac = s.value / total;
                    const dash = frac * c;
                    const el = (
                        <circle
                            key={i}
                            cx='90' cy='90' r={r} fill='none'
                            stroke={s.color} strokeWidth='26'
                            strokeDasharray={`${dash} ${c - dash}`}
                            strokeDashoffset={-offset}
                            transform='rotate(-90 90 90)'
                        >
                            <title>{`${s.label}: ${s.value}`}</title>
                        </circle>
                    );
                    offset += dash;
                    return el;
                })}
                <text x='90' y='86' textAnchor='middle' fontSize='22' fontWeight='700' fill='currentColor'>{total}</text>
                <text x='90' y='106' textAnchor='middle' fontSize='11' fill='currentColor'>orders</text>
            </svg>
            <ul className='list-unstyled mb-0'>
                {slices.map((s, i) => (
                    <li key={i} className='mb-1'>
                        <span className='legend-dot me-2' style={{ backgroundColor: s.color }}></span>
                        {s.label} — <strong>{s.value}</strong>
                    </li>
                ))}
            </ul>
        </div>
    );
}

export function Stars({ rating }) {
    return (
        <span className='stars' title={`${rating} / 5`}>
            {'★'.repeat(Math.round(rating))}{'☆'.repeat(5 - Math.round(rating))}
            <span className='text-secondary small ms-1'>{rating.toFixed(1)}</span>
        </span>
    );
}


// Real product photo with graceful fallback to the emoji placeholder.
export function ProductImage({ product, className = 'product-photo', emojiClassName = 'product-emoji' }) {
    const [failed, setFailed] = useState(false);
    useEffect(() => { setFailed(false); }, [product?.image]);
    if (!product?.image || failed) {
        return <span className={emojiClassName} aria-hidden='true'>{product?.emoji || '📦'}</span>;
    }
    return (
        <img
            src={product.image}
            alt={product.name}
            className={className}
            loading='lazy'
            onError={() => setFailed(true)}
        />
    );
}

// Read an image file, downscale to max 900px on the long edge and encode
// as a JPEG data URL so uploads stay small enough for localStorage.
export function fileToDataUrl(file, maxEdge = 900, quality = 0.82) {
    return new Promise((resolve, reject) => {
        const url = URL.createObjectURL(file);
        const img = new Image();
        img.onload = () => {
            URL.revokeObjectURL(url);
            const scale = Math.min(1, maxEdge / Math.max(img.naturalWidth, img.naturalHeight));
            const canvas = document.createElement('canvas');
            canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
            canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
            const ctx = canvas.getContext('2d');
            ctx.fillStyle = '#ffffff'; // JPEG has no transparency
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
            resolve(canvas.toDataURL('image/jpeg', quality));
        };
        img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('Could not read that image file.')); };
        img.src = url;
    });
}

// Upload (not link): drag-and-drop or click to browse, with preview and
// remove/replace. value is a data URL or an existing image URL.
export function ImageUpload({ value, onChange, label = 'Image', hint }) {
    const inputRef = useRef(null);
    const [dragging, setDragging] = useState(false);
    const [error, setError] = useState('');
    const [warning, setWarning] = useState('');
    const [busy, setBusy] = useState(false);

    const handleFile = async (file) => {
        setError(''); setWarning('');
        if (!file) return;
        if (!file.type.startsWith('image/')) {
            setError('Please choose an image file (JPG, PNG, WebP…).');
            return;
        }
        if (file.size > 15 * 1024 * 1024) {
            setError('That image is over 15 MB — please choose a smaller file.');
            return;
        }
        if (file.size > 4 * 1024 * 1024) {
            setWarning('Large file — it will be resized automatically before saving.');
        }
        setBusy(true);
        try {
            onChange(await fileToDataUrl(file));
        } catch (err) {
            setError(err.message);
        } finally {
            setBusy(false);
        }
    };

    const pick = () => inputRef.current?.click();

    return (
        <div>
            <label className='form-label'>{label}</label>
            <div
                className={`image-upload ${dragging ? 'dragging' : ''}`}
                role='button' tabIndex='0'
                aria-label={`Upload ${label.toLowerCase()}`}
                onClick={pick}
                onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(); } }}
                onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
                onDragLeave={() => setDragging(false)}
                onDrop={(e) => { e.preventDefault(); setDragging(false); handleFile(e.dataTransfer.files?.[0]); }}
            >
                {value ? (
                    <img src={value} alt={`${label} preview`} className='image-upload-preview' />
                ) : (
                    <div className='image-upload-empty'>
                        <i className='bi bi-cloud-arrow-up fs-2'></i>
                        <div>{busy ? 'Processing image…' : 'Drag & drop an image here, or click to browse'}</div>
                        <small className='text-secondary'>{hint || 'JPG or PNG — resized automatically'}</small>
                    </div>
                )}
                {busy && value && <div className='image-upload-busy'>Processing…</div>}
            </div>
            <input
                ref={inputRef} type='file' accept='image/*' className='d-none'
                onChange={(e) => { handleFile(e.target.files?.[0]); e.target.value = ''; }}
            />
            {value && (
                <div className='d-flex gap-2 mt-2'>
                    <button type='button' className='btn btn-sm btn-outline-primary' onClick={pick}>
                        <i className='bi bi-arrow-repeat me-1'></i>Replace
                    </button>
                    <button type='button' className='btn btn-sm btn-outline-danger'
                        onClick={() => { onChange(''); setError(''); setWarning(''); }}>
                        <i className='bi bi-trash me-1'></i>Remove
                    </button>
                </div>
            )}
            {warning && <div className='text-warning small mt-1'>{warning}</div>}
            {error && <div className='text-danger small mt-1'>{error}</div>}
        </div>
    );
}

// *word* in a headline renders in italic accent, like the original hero.
export function renderHeadline(text) {
    return (text || '').split(/\*([^*]+)\*/g).map((part, i) =>
        i % 2 === 1 ? <em key={i}>{part}</em> : <React.Fragment key={i}>{part}</React.Fragment>
    );
}


function BannerButton({ banner }) {
    if (!banner.buttonText || !banner.buttonLink) return null;
    const style = { borderColor: banner.textColor || 'currentColor', color: banner.textColor || 'currentColor' };
    if (/^https?:\/\//i.test(banner.buttonLink)) {
        return <a href={banner.buttonLink} target='_blank' rel='noreferrer' className='btn promo-banner-btn' style={style}>{banner.buttonText}</a>;
    }
    return <Link to={banner.buttonLink} className='btn promo-banner-btn' style={style}>{banner.buttonText}</Link>;
}

export function PromoBanner({ banner, preview = false }) {
    if (!banner || banner.visible === false) return null;
    const hasImage = banner.type !== 'text' && banner.image;
    const hasText = banner.type !== 'image';
    const style = { backgroundColor: banner.bgColor || '#141414', color: banner.textColor || '#f2ede3' };

    if (banner.type === 'image' && hasImage) {
        return (
            <section className={`promo-banner promo-banner-image-only ${preview ? 'promo-banner-preview' : ''}`} style={style}>
                <img src={banner.image} alt={banner.title || 'Promotion'} className='promo-banner-full-image' />
                {banner.buttonText && banner.buttonLink && (
                    <div className='promo-banner-image-action'><BannerButton banner={banner} /></div>
                )}
            </section>
        );
    }

    return (
        <section className={`promo-banner ${preview ? 'promo-banner-preview' : ''}`} style={style}>
            <div className='container'>
                <div className={`row align-items-center g-4 ${hasImage ? '' : 'justify-content-center text-center'}`}>
                    {hasImage && (
                        <div className='col-md-6'>
                            <img src={banner.image} alt={banner.title || 'Promotion'} className='promo-banner-image' />
                        </div>
                    )}
                    {hasText && (
                        <div className={hasImage ? 'col-md-6' : 'col-lg-8'}>
                            <div className='lux-eyebrow mb-3' style={{ color: banner.textColor || 'inherit' }}>Maison Announcement</div>
                            {banner.title && <h2 className='promo-banner-title'>{banner.title}</h2>}
                            {banner.body && <p className='promo-banner-body'>{banner.body}</p>}
                            <BannerButton banner={banner} />
                        </div>
                    )}
                </div>
            </div>
        </section>
    );
}

export function PromoBanners({ banners, position }) {
    const visible = (Array.isArray(banners) ? banners : [])
        .filter((b) => b.visible !== false && (b.position || 'below-hero') === position);
    if (!visible.length) return null;
    return <>{visible.map((banner) => <PromoBanner key={banner.id} banner={banner} />)}</>;
}
