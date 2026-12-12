import React from 'react'
import "bootstrap-icons/font/bootstrap-icons.css";

const menuItems = [
    { icon: 'bi-speedometer2', label: 'Dashboard', active: true },
    { icon: 'bi-people', label: 'User' },
    { icon: 'bi-box-seam', label: 'Products' },
    { icon: 'bi-cart3', label: 'Orders' },
    { icon: 'bi-graph-up', label: 'Analytics' },
    { icon: 'bi-gear', label: 'Settings' },
];

const Sidebar = () => {
    return (
        <div className='sidebar d-flex flex-column bg-dark text-white p-3'>
            <a href='#' className='text-white text-decoration-none d-flex align-items-center'>
                <i className='bi bi-code-slash fs-4 me-2'></i>
                <span className='fs-5 fw-semibold'>Code With Linn Htet Aung</span>
            </a>
            <hr className='text-secondary' />
            <ul className='nav nav-pills flex-column mb-auto'>
                {menuItems.map((item) => (
                    <li className='nav-item' key={item.label}>
                        <a
                            href='#'
                            className={`nav-link text-white ${item.active ? 'active' : ''}`}
                        >
                            <i className={`bi ${item.icon} me-3`}></i>
                            <strong>{item.label}</strong>
                        </a>
                    </li>
                ))}
            </ul>
            <hr className='text-secondary' />
            <div className='d-flex align-items-center'>
                <span className='avatar-circle me-2'>L</span>
                <div>
                    <div className='fw-semibold lh-1'>Linn Htet Aung</div>
                    <small className='text-secondary'>Admin</small>
                </div>
            </div>
        </div>
    )
}

export default Sidebar
