import React from 'react';
import { Link } from 'react-router-dom';
import { useStore, money } from '../../store';
import { StatusBadge } from '../../components/ui';

export default function MyOrders() {
    const { orders, myOrderIds } = useStore();
    const mine = orders.filter((o) => myOrderIds.includes(o.id)).sort((a, b) => b.id - a.id);

    return (
        <div className='container py-4'>
            <h3 className='mb-3'>My Orders</h3>
            {mine.length === 0 ? (
                <div className='text-center py-5'>
                    <i className='bi bi-bag display-1 text-secondary'></i>
                    <h4 className='mt-4'>No orders yet</h4>
                    <p className='text-secondary'>Orders you place from this browser will appear here.</p>
                    <Link to='/shop' className='btn btn-primary'>Start Shopping</Link>
                </div>
            ) : (
                <div className='row g-3'>
                    {mine.map((o) => (
                        <div className='col-md-6 col-lg-4' key={o.id}>
                            <div className='card border-0 shadow-sm h-100'>
                                <div className='card-body'>
                                    <div className='d-flex justify-content-between align-items-start mb-2'>
                                        <strong>Order #{o.id}</strong>
                                        <StatusBadge status={o.status} />
                                    </div>
                                    <small className='text-secondary d-block mb-2'>{o.date} · {o.customer}</small>
                                    <ul className='list-unstyled mb-2'>
                                        {o.items.map((i, idx) => (
                                            <li key={idx} className='d-flex justify-content-between'>
                                                <span>{i.name} × {i.qty}</span>
                                                <span>{money(i.price * i.qty)}</span>
                                            </li>
                                        ))}
                                    </ul>
                                    <hr />
                                    <div className='d-flex justify-content-between fw-bold'>
                                        <span>Total</span><span>{money(o.total)}</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
