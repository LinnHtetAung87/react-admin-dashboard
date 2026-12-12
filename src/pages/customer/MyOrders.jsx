import React from 'react';
import { Link } from 'react-router-dom';
import { useStore, money } from '../../store';
import { StatusBadge } from '../../components/ui';

export default function MyOrders() {
    const { orders, myOrderIds } = useStore();
    const mine = orders.filter((o) => myOrderIds.includes(o.id)).sort((a, b) => b.id - a.id);

    return (
        <div className='container py-4'>
            <div className='lux-eyebrow mb-2'>Client Care</div>
            <h3 className='lux-page-title mb-4'>My Orders</h3>
            {mine.length === 0 ? (
                <div className='text-center py-5'>
                    <div className='lux-eyebrow mb-3'>My Orders</div>
                    <h4 className='lux-heading display-6 mt-2'>No orders yet</h4>
                    <hr className='lux-rule' />
                    <p className='text-secondary'>Orders you place from this browser will appear here.</p>
                    <Link to='/shop' className='btn btn-primary'>Start Shopping</Link>
                </div>
            ) : (
                <div className='row g-3'>
                    {mine.map((o) => (
                        <div className='col-md-6 col-lg-4' key={o.id}>
                            <div className='lux-panel h-100'>
                                    <div className='d-flex justify-content-between align-items-start mb-2'>
                                        <span className='lux-serif fs-5'>Order #{o.id}</span>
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
                                    <div className='d-flex justify-content-between align-items-center lux-total'>
                                        <span>Total</span><span>{money(o.total)}</span>
                                    </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
