import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useStore, money, downloadCsv } from '../../store';
import { Modal, StatusBadge } from '../../components/ui';

const STATUSES = ['Processing', 'Shipped', 'Delivered', 'Cancelled'];

export default function Orders() {
    const { orders, updateOrderStatus, can, settings } = useStore();
    const [searchParams, setSearchParams] = useSearchParams();
    const [search, setSearch] = useState(searchParams.get('q') || '');
    const [filter, setFilter] = useState('All');
    const [viewing, setViewing] = useState(null);
    const canView = can('orders.view');
    const canChangeStatus = can('orders.status');
    const canExport = can('orders.export');

    useEffect(() => {
        setSearch(searchParams.get('q') || '');
    }, [searchParams]);

    const q = search.trim().toLowerCase();
    const filtered = orders
        .filter((o) => filter === 'All' || o.status === filter)
        .filter((o) => !q || String(o.id).includes(q) ||
            o.customer.toLowerCase().includes(q) || (o.email || '').toLowerCase().includes(q))
        .sort((a, b) => b.id - a.id);

    const changeStatus = (order, status) => {
        updateOrderStatus(order.id, status);
        toast.success(`Order #${order.id} marked as ${status}.`);
        if (viewing?.id === order.id) setViewing({ ...viewing, status });
    };

    const exportCsv = () => {
        downloadCsv('orders.csv', [
            ['Order', 'Customer', 'Email', 'Date', 'Items', 'Total', 'Status'],
            ...filtered.map((o) => [
                o.id, o.customer, o.email || '', o.date,
                o.items.map((i) => `${i.name} x${i.qty}`).join('; '),
                o.total.toFixed(2), o.status,
            ]),
        ]);
        toast.info('Orders exported to CSV.');
    };

    if (!canView) {
        return (
            <>
                <h4 className='mb-3'>Orders</h4>
                <div className='alert alert-secondary'>Your role does not have permission to view orders. Ask an Admin to update it in Roles.</div>
            </>
        );
    }

    return (
        <>
            <div className='d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3'>
                <h4 className='mb-0'>Orders</h4>
                {canExport && (
                    <button className='btn btn-outline-secondary' onClick={exportCsv}>
                        <i className='bi bi-download me-1'></i>CSV
                    </button>
                )}
            </div>

            <div className='d-flex flex-wrap gap-2 mb-3'>
                <div className='input-group' style={{ maxWidth: '320px' }}>
                    <span className='input-group-text'><i className='bi bi-search'></i></span>
                    <input
                        className='form-control' placeholder='Search order #, customer, email…'
                        value={search} aria-label='Search orders'
                        onChange={(e) => { setSearch(e.target.value); setSearchParams(e.target.value ? { q: e.target.value } : {}, { replace: true }); }}
                    />
                    {search && (
                        <button className='btn btn-outline-secondary' aria-label='Clear search'
                            onClick={() => { setSearch(''); setSearchParams({}, { replace: true }); }}>
                            <i className='bi bi-x-lg'></i>
                        </button>
                    )}
                </div>
            </div>

            <div className='btn-group mb-3 flex-wrap' role='group'>
                {['All', ...STATUSES].map((s) => (
                    <button
                        key={s}
                        className={`btn btn-sm ${filter === s ? 'btn-primary' : 'btn-outline-primary'}`}
                        onClick={() => setFilter(s)}
                    >
                        {s} ({s === 'All' ? orders.length : orders.filter((o) => o.status === s).length})
                    </button>
                ))}
            </div>

            <div className='card border-0 shadow-sm'>
                <div className='card-body'>
                    <div className='table-responsive'>
                        <table className='table table-hover align-middle'>
                            <thead>
                                <tr>
                                    <th>Order</th><th>Customer</th><th>Date</th><th>Items</th>
                                    <th>Total</th><th>Status</th><th className='text-end'>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filtered.map((o) => (
                                    <tr key={o.id}>
                                        <td>#{o.id}</td>
                                        <td>{o.customer}</td>
                                        <td>{o.date}</td>
                                        <td>{o.items.reduce((s, i) => s + i.qty, 0)}</td>
                                        <td>{money(o.total)}</td>
                                        <td><StatusBadge status={o.status} /></td>
                                        <td className='text-end'>
                                            <button className='btn btn-sm btn-outline-primary me-1' onClick={() => setViewing(o)}>
                                                <i className='bi bi-eye me-1'></i>View
                                            </button>
                                            {canChangeStatus && (
                                                <select
                                                    className='form-select form-select-sm d-inline-block w-auto'
                                                    value={o.status}
                                                    onChange={(e) => changeStatus(o, e.target.value)}
                                                    aria-label={`Change status of order ${o.id}`}
                                                >
                                                    {STATUSES.map((s) => <option key={s}>{s}</option>)}
                                                </select>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                                {filtered.length === 0 && (
                                    <tr><td colSpan='7' className='text-center text-secondary py-4'>No orders with this status.</td></tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            {viewing && (
                <Modal title={`Order #${viewing.id}`} onClose={() => setViewing(null)}>
                    <p className='mb-1'><strong>Customer:</strong> {viewing.customer}</p>
                    {viewing.email && <p className='mb-1'><strong>Email:</strong> {viewing.email}</p>}
                    {viewing.address && <p className='mb-1'><strong>Address:</strong> {viewing.address}</p>}
                    <p className='mb-3'><strong>Date:</strong> {viewing.date} · <StatusBadge status={viewing.status} /></p>
                    <table className='table table-sm'>
                        <thead><tr><th>Item</th><th>Qty</th><th className='text-end'>Price</th><th className='text-end'>Subtotal</th></tr></thead>
                        <tbody>
                            {viewing.items.map((i, idx) => (
                                <tr key={idx}>
                                    <td>{i.name}</td>
                                    <td>{i.qty}</td>
                                    <td className='text-end'>{money(i.price)}</td>
                                    <td className='text-end'>{money(i.price * i.qty)}</td>
                                </tr>
                            ))}
                        </tbody>
                        <tfoot>
                            <tr><th colSpan='3'>Total (incl. delivery)</th><th className='text-end'>{money(viewing.total)}</th></tr>
                        </tfoot>
                    </table>
                    <div className='d-flex flex-wrap align-items-center gap-2'>
                        <button className='btn btn-outline-primary' onClick={() => window.print()}>
                            <i className='bi bi-printer me-1'></i>Print Invoice
                        </button>
                    </div>
                    {canChangeStatus && (
                        <div className='d-flex align-items-center gap-2 mt-3'>
                            <label className='form-label mb-0'>Status:</label>
                            <select className='form-select w-auto' value={viewing.status}
                                onChange={(e) => changeStatus(viewing, e.target.value)}>
                                {STATUSES.map((s) => <option key={s}>{s}</option>)}
                            </select>
                        </div>
                    )}
                </Modal>
            )}

            {viewing && (
                <div className='invoice-print' aria-hidden='true'>
                    <div className='invoice-brand'>{settings.storeName}</div>
                    <div className='invoice-red-bar'></div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
                        <div>
                            <div style={{ textTransform: 'uppercase', letterSpacing: '0.24em', fontSize: '0.7rem', color: '#8c7143' }}>Invoice</div>
                            <div style={{ fontFamily: 'var(--lux-serif)', fontSize: '1.8rem' }}>#{viewing.id}</div>
                            <div>Date: {viewing.date}</div>
                            <div>Status: {viewing.status}</div>
                        </div>
                        <div style={{ textAlign: 'right' }}>
                            <div style={{ textTransform: 'uppercase', letterSpacing: '0.24em', fontSize: '0.7rem', color: '#8c7143' }}>Billed To</div>
                            <div style={{ fontWeight: 600 }}>{viewing.customer}</div>
                            {viewing.email && <div>{viewing.email}</div>}
                            {viewing.address && <div>{viewing.address}</div>}
                        </div>
                    </div>
                    <table>
                        <thead>
                            <tr><th>Item</th><th>Qty</th><th className='text-end'>Price</th><th className='text-end'>Subtotal</th></tr>
                        </thead>
                        <tbody>
                            {viewing.items.map((i, idx) => (
                                <tr key={idx}>
                                    <td>{i.name}</td>
                                    <td>{i.qty}</td>
                                    <td className='text-end'>{money(i.price)}</td>
                                    <td className='text-end'>{money(i.price * i.qty)}</td>
                                </tr>
                            ))}
                        </tbody>
                        <tfoot>
                            <tr>
                                <td colSpan='3'>Delivery</td>
                                <td className='text-end'>
                                    {money(Math.max(0, viewing.total - viewing.items.reduce((sum, i) => sum + i.price * i.qty, 0)))}
                                </td>
                            </tr>
                            <tr>
                                <th colSpan='3'>Total</th>
                                <th className='text-end'>{money(viewing.total)}</th>
                            </tr>
                        </tfoot>
                    </table>
                    <p style={{ textAlign: 'center', marginTop: '2.5rem', color: '#7a756c' }}>
                        Merci — thank you for shopping with {settings.storeName}.
                    </p>
                </div>
            )}
        </>
    );
}
