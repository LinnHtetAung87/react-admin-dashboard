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
        </>
    );
}
