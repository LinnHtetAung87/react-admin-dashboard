import React from 'react'
import Sidebar from './Sidebar'
import "bootstrap-icons/font/bootstrap-icons.css";

const stats = [
    { icon: 'bi-people', label: 'Total Users', value: '12,480', change: '+8.2%', color: 'primary' },
    { icon: 'bi-cart3', label: 'Orders', value: '3,214', change: '+12.5%', color: 'success' },
    { icon: 'bi-cash-stack', label: 'Revenue', value: '£48,290', change: '+5.1%', color: 'warning' },
    { icon: 'bi-box-seam', label: 'Products', value: '864', change: '+2.4%', color: 'info' },
];

const orders = [
    { id: '#1024', customer: 'Aung Khant', product: 'Wireless Headphones', amount: '£59.99', status: 'Delivered', badge: 'success' },
    { id: '#1023', customer: 'May Thazin', product: 'Smart Watch', amount: '£129.00', status: 'Shipped', badge: 'primary' },
    { id: '#1022', customer: 'Ko Zaw', product: 'Mechanical Keyboard', amount: '£74.50', status: 'Processing', badge: 'warning' },
    { id: '#1021', customer: 'Su Myat', product: 'USB-C Hub', amount: '£34.99', status: 'Delivered', badge: 'success' },
    { id: '#1020', customer: 'Thura Lin', product: 'Laptop Stand', amount: '£42.00', status: 'Cancelled', badge: 'danger' },
];

const weeklySales = [40, 65, 45, 80, 55, 90, 70];
const weekDays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

function App() {
    return (
        <div className='d-flex flex-column flex-md-row'>
            <Sidebar />
            <div className='flex-grow-1 bg-light min-vh-100'>
                <nav className='navbar bg-white border-bottom px-3 px-md-4 py-3'>
                    <span className='navbar-brand mb-0 h1 fs-5'>Dashboard</span>
                    <form className='d-flex ms-auto' role='search'>
                        <input className='form-control me-2' type='search' placeholder='Search' aria-label='Search' />
                        <button className='btn btn-outline-primary' type='submit'>Search</button>
                    </form>
                    <a href='#' className='text-dark ms-3 position-relative'>
                        <i className='bi bi-bell fs-5'></i>
                        <span className='position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger'>3</span>
                    </a>
                </nav>

                <div className='p-3 p-md-4'>
                    <div className='row g-3 mb-4'>
                        {stats.map((stat) => (
                            <div className='col-6 col-lg-3' key={stat.label}>
                                <div className='card border-0 shadow-sm h-100'>
                                    <div className='card-body d-flex align-items-center'>
                                        <span className={`stat-icon bg-${stat.color} bg-opacity-10 text-${stat.color} me-3`}>
                                            <i className={`bi ${stat.icon} fs-4`}></i>
                                        </span>
                                        <div>
                                            <div className='text-secondary small'>{stat.label}</div>
                                            <div className='fs-4 fw-bold lh-1'>{stat.value}</div>
                                            <small className='text-success'>{stat.change} this month</small>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>

                    <div className='row g-3'>
                        <div className='col-lg-5'>
                            <div className='card border-0 shadow-sm h-100'>
                                <div className='card-body'>
                                    <h6 className='card-title mb-3'>Weekly Sales</h6>
                                    <div className='d-flex align-items-end justify-content-between chart-area'>
                                        {weeklySales.map((value, i) => (
                                            <div className='text-center flex-fill' key={weekDays[i]}>
                                                <div className='chart-bar mx-auto' style={{ height: `${value}%` }}></div>
                                                <small className='text-secondary'>{weekDays[i]}</small>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className='col-lg-7'>
                            <div className='card border-0 shadow-sm h-100'>
                                <div className='card-body'>
                                    <h6 className='card-title mb-3'>Recent Orders</h6>
                                    <div className='table-responsive'>
                                        <table className='table table-hover align-middle mb-0'>
                                            <thead>
                                                <tr>
                                                    <th>Order</th>
                                                    <th>Customer</th>
                                                    <th>Product</th>
                                                    <th>Amount</th>
                                                    <th>Status</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {orders.map((order) => (
                                                    <tr key={order.id}>
                                                        <td>{order.id}</td>
                                                        <td>{order.customer}</td>
                                                        <td>{order.product}</td>
                                                        <td>{order.amount}</td>
                                                        <td><span className={`badge bg-${order.badge}`}>{order.status}</span></td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default App
