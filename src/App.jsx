import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useStore } from './store';
import Login from './pages/Login';
import AdminLayout from './pages/admin/AdminLayout';
import Dashboard from './pages/admin/Dashboard';
import Users from './pages/admin/Users';
import Products from './pages/admin/Products';
import Orders from './pages/admin/Orders';
import Customers from './pages/admin/Customers';
import Analytics from './pages/admin/Analytics';
import Settings from './pages/admin/Settings';
import Roles from './pages/admin/Roles';
import Design from './pages/admin/Design';
import StorefrontLayout from './pages/customer/StorefrontLayout';
import Shop from './pages/customer/Shop';
import ProductDetail from './pages/customer/ProductDetail';
import Cart from './pages/customer/Cart';
import Checkout from './pages/customer/Checkout';
import MyOrders from './pages/customer/MyOrders';
import { CustomerLogin, CustomerRegister, AccountProfile } from './pages/customer/Account';

function RequireAuth({ children }) {
    const { session } = useStore();
    if (!session) return <Navigate to='/login' replace />;
    return children;
}

export default function App() {
    return (
        <Routes>
            <Route element={<StorefrontLayout />}>
                <Route index element={<Shop />} />
                <Route path='shop' element={<Shop />} />
                <Route path='product/:id' element={<ProductDetail />} />
                <Route path='cart' element={<Cart />} />
                <Route path='checkout' element={<Checkout />} />
                <Route path='my-orders' element={<MyOrders />} />
                <Route path='account' element={<AccountProfile />} />
                <Route path='account/login' element={<CustomerLogin />} />
                <Route path='account/register' element={<CustomerRegister />} />
            </Route>
            <Route path='login' element={<Login />} />
            <Route path='admin' element={<RequireAuth><AdminLayout /></RequireAuth>}>
                <Route index element={<Dashboard />} />
                <Route path='users' element={<Users />} />
                <Route path='products' element={<Products />} />
                <Route path='orders' element={<Orders />} />
                <Route path='customers' element={<Customers />} />
                <Route path='analytics' element={<Analytics />} />
                <Route path='settings' element={<Settings />} />
                <Route path='roles' element={<Roles />} />
                <Route path='design' element={<Design />} />
            </Route>
            <Route path='*' element={<Navigate to='/' replace />} />
        </Routes>
    );
}
