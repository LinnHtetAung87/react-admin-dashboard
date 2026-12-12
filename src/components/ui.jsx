import React, { useState } from 'react';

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
