import React, { useState } from 'react';
import { toast } from 'react-toastify';
import { useStore, money, downloadCsv } from '../../store';
import { Modal, StatusBadge } from '../../components/ui';

const STATUSES = ['Processing', 'Shipped', 'Delivered', 'Cancelled'];

export default function Orders() {
    const { orders, updateOrderStatus, can } = useStore();
    const [filter, setFilter] = useState('All');
    const [viewing, setViewing] = useState(null);
    const canChangeStatus = can('orders.status');

    const filtered = orders
        .filter((o) => filter === 'All' || o.status === filter)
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

    return (
        <>
            <div className='d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3'>
                <h4 className='mb-0'>Orders</h4>
                <button className='btn btn-outline-secondary' onClick={exportCsv}>
                    <i className='bi bi-download me-1'></i>CSV
                </button>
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
                    {canChangeStatus && (
                        <div className='d-flex align-items-center gap-2'>
                            <label className='form-label mb-0'>Status:</label>
                            <select className='form-select w-auto' value={viewing.status}
                                onChange={(e) => changeStatus(viewing, e.target.value)}>
                                {STATUSES.map((s) => <option key={s}>{s}</option>)}
                            </select>
                        </div>
                    )}
                </Modal>
            )}
        </>
    );
}
