import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useStore, money } from '../../store';
import { BarChart, StatusBadge } from '../../components/ui';

export default function Dashboard() {
    const { users, products, orders } = useStore();

    const revenue = orders.filter((o) => o.status === 'Delivered').reduce((s, o) => s + o.total, 0);
    const stats = [
        { icon: 'bi-people', label: 'Total Users', value: users.length, color: 'primary', to: '/admin/users' },
        { icon: 'bi-cart3', label: 'Orders', value: orders.length, color: 'success', to: '/admin/orders' },
        { icon: 'bi-cash-stack', label: 'Revenue (Delivered)', value: money(revenue), color: 'warning', to: '/admin/analytics' },
        { icon: 'bi-box-seam', label: 'Products', value: products.length, color: 'info', to: '/admin/products' },
    ];

    const { labels, data } = useMemo(() => {
        const days = [];
        for (let i = 6; i >= 0; i--) {
            const d = new Date();
            d.setDate(d.getDate() - i);
            days.push(d);
        }
        return {
            labels: days.map((d) => d.toLocaleDateString('en-GB', { weekday: 'short' })),
            data: days.map((d) => {
                const key = d.toISOString().slice(0, 10);
                return orders
                    .filter((o) => o.date === key && o.status !== 'Cancelled')
                    .reduce((s, o) => s + o.total, 0);
            }),
        };
    }, [orders]);

    const recent = [...orders].sort((a, b) => b.id - a.id).slice(0, 5);
    const lowStock = products.filter((p) => p.stock <= 5);

    const topSelling = useMemo(() => {
        const byProduct = new Map();
        for (const o of orders) {
            if (o.status === 'Cancelled') continue;
            for (const i of o.items) {
                const entry = byProduct.get(i.name) || { name: i.name, qty: 0, revenue: 0 };
                entry.qty += i.qty;
                entry.revenue += i.price * i.qty;
                byProduct.set(i.name, entry);
            }
        }
        return [...byProduct.values()].sort((a, b) => b.qty - a.qty || b.revenue - a.revenue).slice(0, 5);
    }, [orders]);

    const activity = useMemo(() => {
        const dotFor = { Processing: '#a98a56', Shipped: '#6b7f8e', Delivered: '#4c7a57', Cancelled: '#9b2c2c' };
        const orderEvents = [...orders].sort((a, b) => b.id - a.id).slice(0, 4).map((o) => ({
            key: `order-${o.id}`,
            dot: dotFor[o.status] || '#a98a56',
            text: `Order #${o.id} — ${o.customer}`,
            detail: `${o.status} · ${money(o.total)} · ${o.date}`,
            to: `/admin/orders?q=${o.id}`,
        }));
        const stockEvents = lowStock.slice(0, 3).map((p) => ({
            key: `stock-${p.id}`,
            dot: p.stock === 0 ? '#b71234' : '#a98a56',
            text: p.stock === 0 ? `Out of stock — ${p.name}` : `Low stock — ${p.name}`,
            detail: `${p.stock} remaining`,
            to: `/admin/products?q=${encodeURIComponent(p.name)}`,
        }));
        return [...orderEvents, ...stockEvents].slice(0, 6);
    }, [orders, lowStock]);

    return (
        <>
            <h4 className='mb-3'>Dashboard</h4>
            <div className='row g-3 mb-4'>
                {stats.map((stat) => (
                    <div className='col-6 col-lg-3' key={stat.label}>
                        <Link to={stat.to} className='text-decoration-none'>
                            <div className='card border-0 shadow-sm h-100'>
                                <div className='card-body d-flex align-items-center'>
                                    <span className={`stat-icon bg-${stat.color} bg-opacity-10 text-${stat.color} me-3`}>
                                        <i className={`bi ${stat.icon} fs-4`}></i>
                                    </span>
                                    <div>
                                        <div className='text-secondary small'>{stat.label}</div>
                                        <div className='fs-4 fw-bold lh-1 text-body'>{stat.value}</div>
                                    </div>
                                </div>
                            </div>
                        </Link>
                    </div>
                ))}
            </div>

            {lowStock.length > 0 && (
                <div className='alert alert-warning'>
                    <i className='bi bi-exclamation-triangle me-2'></i>
                    Low stock: {lowStock.map((p) => `${p.name} (${p.stock} left)`).join(', ')}
                </div>
            )}

            <div className='row g-3'>
                <div className='col-lg-5'>
                    <div className='card border-0 shadow-sm h-100'>
                        <div className='card-body'>
                            <h6 className='card-title mb-3'>Sales — Last 7 Days</h6>
                            <BarChart data={data} labels={labels} format={(v) => money(v)} />
                        </div>
                    </div>
                </div>
                <div className='col-lg-7'>
                    <div className='card border-0 shadow-sm h-100'>
                        <div className='card-body'>
                            <div className='d-flex justify-content-between align-items-center mb-3'>
                                <h6 className='card-title mb-0'>Recent Orders</h6>
                                <Link to='/admin/orders' className='small'>View all</Link>
                            </div>
                            <div className='table-responsive'>
                                <table className='table table-hover align-middle mb-0'>
                                    <thead>
                                        <tr><th>Order</th><th>Customer</th><th>Date</th><th>Amount</th><th>Status</th></tr>
                                    </thead>
                                    <tbody>
                                        {recent.map((o) => (
                                            <tr key={o.id}>
                                                <td>#{o.id}</td>
                                                <td>{o.customer}</td>
                                                <td>{o.date}</td>
                                                <td>{money(o.total)}</td>
                                                <td><StatusBadge status={o.status} /></td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className='row g-3 mt-1'>
                <div className='col-lg-5'>
                    <div className='card border-0 shadow-sm h-100'>
                        <div className='card-body'>
                            <div className='d-flex justify-content-between align-items-center mb-3'>
                                <h6 className='card-title mb-0'>Top Selling Products</h6>
                                <Link to='/admin/products' className='small'>View all</Link>
                            </div>
                            {topSelling.length === 0 && <p className='text-secondary mb-0'>No sales yet.</p>}
                            {topSelling.map((t, i) => (
                                <div key={t.name} className='activity-item'>
                                    <span className='lux-serif fs-5' style={{ minWidth: '1.4rem' }}>{i + 1}</span>
                                    <div className='flex-grow-1'>
                                        <div className='fw-semibold'>{t.name}</div>
                                        <small className='text-secondary'>{t.qty} sold</small>
                                    </div>
                                    <span className='fw-semibold'>{money(t.revenue)}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
                <div className='col-lg-7'>
                    <div className='card border-0 shadow-sm h-100'>
                        <div className='card-body'>
                            <h6 className='card-title mb-3'>Recent Activity</h6>
                            {activity.length === 0 && <p className='text-secondary mb-0'>Nothing yet.</p>}
                            {activity.map((a) => (
                                <Link key={a.key} to={a.to} className='activity-item text-decoration-none text-body'>
                                    <span className='activity-dot' style={{ backgroundColor: a.dot }}></span>
                                    <div className='flex-grow-1'>
                                        <div className='fw-semibold'>{a.text}</div>
                                        <small className='text-secondary'>{a.detail}</small>
                                    </div>
                                    <i className='bi bi-chevron-right text-secondary'></i>
                                </Link>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}
