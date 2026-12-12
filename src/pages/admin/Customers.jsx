import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useStore, money, downloadCsv } from '../../store';

const SORTS = [
    { key: 'spent', label: 'Total Spent' },
    { key: 'orders', label: 'Order Count' },
    { key: 'lastOrder', label: 'Last Order' },
    { key: 'name', label: 'Name' },
    { key: 'joined', label: 'Joined' },
];

export default function Customers() {
    const { orders, customers: registeredCustomers, can } = useStore();
    const [search, setSearch] = useState('');
    const [sortKey, setSortKey] = useState('spent');
    const [sortDir, setSortDir] = useState(-1);

    const customers = useMemo(() => {
        const byKey = new Map();
        for (const c of registeredCustomers) {
            byKey.set(c.email.toLowerCase(), {
                key: c.email.toLowerCase(), name: c.name, email: c.email,
                orders: 0, spent: 0, lastOrder: '—', lastId: 0,
                registered: true, joined: c.joined || '—',
            });
        }
        for (const o of orders) {
            const key = (o.email || o.customer).toLowerCase();
            const existing = byKey.get(key);
            const spent = o.status === 'Cancelled' ? 0 : o.total;
            if (!existing) {
                byKey.set(key, {
                    key, name: o.customer, email: o.email || '—',
                    orders: 1, spent, lastOrder: o.date, lastId: o.id,
                    registered: false, joined: '—',
                });
            } else {
                existing.orders += 1;
                existing.spent += spent;
                if (o.id > existing.lastId) {
                    existing.lastId = o.id;
                    if (!existing.registered) existing.name = o.customer;
                    existing.lastOrder = o.date;
                }
            }
        }
        return [...byKey.values()];
    }, [orders, registeredCustomers]);

    const filtered = useMemo(() => {
        const q = search.toLowerCase();
        const list = customers.filter((c) =>
            c.name.toLowerCase().includes(q) || c.email.toLowerCase().includes(q)
        );
        return list.sort((a, b) => {
            const av = a[sortKey];
            const bv = b[sortKey];
            const cmp = typeof av === 'string' ? av.localeCompare(bv) : av - bv;
            return cmp * sortDir;
        });
    }, [customers, search, sortKey, sortDir]);

    const repeat = customers.filter((c) => c.orders > 1).length;
    const registeredCount = customers.filter((c) => c.registered).length;
    const totalSpent = customers.reduce((s, c) => s + c.spent, 0);
    const avgSpend = customers.length ? totalSpent / customers.length : 0;

    const toggleSort = (key) => {
        if (key === sortKey) setSortDir((d) => -d);
        else { setSortKey(key); setSortDir(key === 'name' ? 1 : -1); }
    };

    const exportCsv = () => {
        downloadCsv('customers.csv', [
            ['Customer', 'Email', 'Type', 'Joined', 'Orders', 'Total Spent', 'Last Order'],
            ...filtered.map((c) => [c.name, c.email, c.registered ? 'Registered' : 'Guest', c.joined, c.orders, c.spent.toFixed(2), c.lastOrder]),
        ]);
        toast.info('Customers exported to CSV.');
    };

    const stats = [
        { icon: 'bi-people-fill', label: 'Customers', value: customers.length, color: 'primary' },
        { icon: 'bi-person-check', label: 'Registered Customers', value: registeredCount, color: 'success' },
        { icon: 'bi-arrow-repeat', label: 'Repeat Customers', value: repeat, color: 'warning' },
        { icon: 'bi-cash-stack', label: 'Lifetime Spend', value: money(totalSpent), color: 'warning' },
        { icon: 'bi-graph-up', label: 'Avg Spend / Customer', value: money(avgSpend), color: 'info' },
    ];

    const sortIcon = (key) => (sortKey === key
        ? <i className={`bi ${sortDir === 1 ? 'bi-caret-up-fill' : 'bi-caret-down-fill'} ms-1`}></i>
        : null);

    if (!can('customers.view')) {
        return (
            <>
                <h4 className='mb-3'>Customers</h4>
                <div className='alert alert-secondary'>Your role does not have permission to view customers. Ask an Admin to update it in Roles.</div>
            </>
        );
    }

    return (
        <>
            <div className='d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3'>
                <h4 className='mb-0'>Customers</h4>
                <button className='btn btn-outline-secondary' onClick={exportCsv}>
                    <i className='bi bi-download me-1'></i>CSV
                </button>
            </div>

            <div className='row g-3 mb-4'>
                {stats.map((stat) => (
                    <div className='col-6 col-md-4 col-xl' key={stat.label}>
                        <div className='card border-0 shadow-sm h-100'>
                            <div className='card-body d-flex align-items-center'>
                                <span className={`stat-icon bg-${stat.color} bg-opacity-10 text-${stat.color} me-3`}>
                                    <i className={`bi ${stat.icon} fs-4`}></i>
                                </span>
                                <div>
                                    <div className='text-secondary small'>{stat.label}</div>
                                    <div className='fs-4 fw-bold lh-1'>{stat.value}</div>
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            <div className='card border-0 shadow-sm'>
                <div className='card-body'>
                    <div className='row g-2 mb-3'>
                        <div className='col-md-6'>
                            <input
                                className='form-control' placeholder='Search name or email…'
                                value={search} onChange={(e) => setSearch(e.target.value)}
                                aria-label='Search customers'
                            />
                        </div>
                        <div className='col-md-6 d-flex justify-content-md-end align-items-center gap-2'>
                            <span className='text-secondary small'>Sort by</span>
                            <select
                                className='form-select w-auto' value={sortKey}
                                onChange={(e) => toggleSort(e.target.value)}
                                aria-label='Sort customers'
                            >
                                {SORTS.map((s) => <option key={s.key} value={s.key}>{s.label}</option>)}
                            </select>
                        </div>
                    </div>
                    <div className='table-responsive'>
                        <table className='table table-hover align-middle mb-0'>
                            <thead>
                                <tr>
                                    <th role='button' onClick={() => toggleSort('name')}>Customer{sortIcon('name')}</th>
                                    <th>Email</th>
                                    <th>Type</th>
                                    <th role='button' onClick={() => toggleSort('joined')}>Joined{sortIcon('joined')}</th>
                                    <th role='button' onClick={() => toggleSort('orders')}>Orders{sortIcon('orders')}</th>
                                    <th role='button' onClick={() => toggleSort('spent')}>Total Spent{sortIcon('spent')}</th>
                                    <th role='button' onClick={() => toggleSort('lastOrder')}>Last Order{sortIcon('lastOrder')}</th>
                                    <th className='text-end'>History</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filtered.map((c) => (
                                    <tr key={c.key}>
                                        <td>
                                            <span className='avatar-circle avatar-sm me-2'>{c.name.charAt(0)}</span>
                                            <span className='fw-semibold'>{c.name}</span>
                                            {c.orders > 1 && <span className='badge bg-warning ms-2'>Repeat</span>}
                                        </td>
                                        <td>{c.email}</td>
                                        <td><span className={`badge ${c.registered ? 'bg-success' : 'bg-secondary'}`}>{c.registered ? 'Registered' : 'Guest'}</span></td>
                                        <td>{c.joined}</td>
                                        <td>{c.orders}</td>
                                        <td>{money(c.spent)}</td>
                                        <td>{c.lastOrder}</td>
                                        <td className='text-end'>
                                            <Link
                                                to={`/admin/orders?q=${encodeURIComponent(c.email !== '—' ? c.email : c.name)}`}
                                                className='btn btn-sm btn-outline-primary'
                                            >
                                                <i className='bi bi-receipt me-1'></i>Orders
                                            </Link>
                                        </td>
                                    </tr>
                                ))}
                                {filtered.length === 0 && (
                                    <tr><td colSpan='8' className='text-center text-secondary py-4'>No customers match your search.</td></tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                    <small className='text-secondary d-block mt-3'>
                        Registered accounts are merged with order history by email. Cancelled orders do not count towards spend.
                    </small>
                </div>
            </div>
        </>
    );
}
