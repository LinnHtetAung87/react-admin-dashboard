import React, { useMemo } from 'react';
import { useStore, money } from '../../store';
import { BarChart, DonutChart } from '../../components/ui';

export default function Analytics() {
    const { orders, products, can } = useStore();

    const monthly = useMemo(() => {
        const months = [];
        const now = new Date();
        for (let i = 5; i >= 0; i--) {
            const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
            months.push({
                key: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`,
                label: d.toLocaleDateString('en-GB', { month: 'short' }),
            });
        }
        return {
            labels: months.map((m) => m.label),
            data: months.map((m) => orders
                .filter((o) => o.date.startsWith(m.key) && o.status === 'Delivered')
                .reduce((s, o) => s + o.total, 0)),
        };
    }, [orders]);

    const statusSlices = useMemo(() => {
        const colors = { Processing: '#ffc107', Shipped: '#0d6efd', Delivered: '#198754', Cancelled: '#dc3545' };
        return Object.keys(colors)
            .map((status) => ({
                label: status,
                color: colors[status],
                value: orders.filter((o) => o.status === status).length,
            }))
            .filter((s) => s.value > 0);
    }, [orders]);

    const topProducts = useMemo(() => {
        const tally = {};
        orders.filter((o) => o.status !== 'Cancelled').forEach((o) => {
            o.items.forEach((i) => {
                if (!tally[i.name]) tally[i.name] = { name: i.name, qty: 0, revenue: 0 };
                tally[i.name].qty += i.qty;
                tally[i.name].revenue += i.qty * i.price;
            });
        });
        return Object.values(tally).sort((a, b) => b.qty - a.qty).slice(0, 5);
    }, [orders]);

    const totalRevenue = orders.filter((o) => o.status === 'Delivered').reduce((s, o) => s + o.total, 0);
    const avgOrder = orders.length ? orders.reduce((s, o) => s + o.total, 0) / orders.length : 0;

    if (!can('analytics.view')) {
        return (
            <>
                <h4 className='mb-3'>Analytics</h4>
                <div className='alert alert-secondary'>Your role does not have permission to view analytics. Ask an Admin to update it in Roles.</div>
            </>
        );
    }

    return (
        <>
            <h4 className='mb-3'>Analytics</h4>
            <div className='row g-3 mb-4'>
                <div className='col-6 col-lg-3'>
                    <div className='card border-0 shadow-sm h-100'><div className='card-body'>
                        <div className='text-secondary small'>Total Revenue (Delivered)</div>
                        <div className='fs-4 fw-bold'>{money(totalRevenue)}</div>
                    </div></div>
                </div>
                <div className='col-6 col-lg-3'>
                    <div className='card border-0 shadow-sm h-100'><div className='card-body'>
                        <div className='text-secondary small'>Average Order Value</div>
                        <div className='fs-4 fw-bold'>{money(avgOrder)}</div>
                    </div></div>
                </div>
                <div className='col-6 col-lg-3'>
                    <div className='card border-0 shadow-sm h-100'><div className='card-body'>
                        <div className='text-secondary small'>Total Orders</div>
                        <div className='fs-4 fw-bold'>{orders.length}</div>
                    </div></div>
                </div>
                <div className='col-6 col-lg-3'>
                    <div className='card border-0 shadow-sm h-100'><div className='card-body'>
                        <div className='text-secondary small'>Products on Storefront</div>
                        <div className='fs-4 fw-bold'>{products.filter((p) => p.visible).length} / {products.length}</div>
                    </div></div>
                </div>
            </div>

            <div className='row g-3'>
                <div className='col-lg-7'>
                    <div className='card border-0 shadow-sm h-100'>
                        <div className='card-body'>
                            <h6 className='card-title mb-3'>Revenue by Month (Delivered)</h6>
                            <BarChart data={monthly.data} labels={monthly.labels} color='#198754' format={(v) => money(v)} />
                        </div>
                    </div>
                </div>
                <div className='col-lg-5'>
                    <div className='card border-0 shadow-sm h-100'>
                        <div className='card-body'>
                            <h6 className='card-title mb-3'>Orders by Status</h6>
                            <DonutChart slices={statusSlices} />
                        </div>
                    </div>
                </div>
                <div className='col-12'>
                    <div className='card border-0 shadow-sm'>
                        <div className='card-body'>
                            <h6 className='card-title mb-3'>Top Products</h6>
                            <div className='table-responsive'>
                                <table className='table table-hover align-middle mb-0'>
                                    <thead><tr><th>#</th><th>Product</th><th>Units Sold</th><th>Revenue</th></tr></thead>
                                    <tbody>
                                        {topProducts.map((p, i) => (
                                            <tr key={p.name}>
                                                <td>{i + 1}</td>
                                                <td>{p.name}</td>
                                                <td>{p.qty}</td>
                                                <td>{money(p.revenue)}</td>
                                            </tr>
                                        ))}
                                        {topProducts.length === 0 && (
                                            <tr><td colSpan='4' className='text-center text-secondary py-3'>No sales yet.</td></tr>
                                        )}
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
