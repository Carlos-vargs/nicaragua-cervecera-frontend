import { useState } from 'react';
import AuthService from '../services/auth';
import { Routes, Route, useNavigate, useLocation } from 'react-router-dom';
import AdminSidebar from './AdminSidebar';
import ProductsManager from './admin/products/ProductsManager';
import UsersManager from './admin/users/UsersManager';
import OrdersManager from './admin/orders/OrdersManager';
import TablesManager from './admin/tables/TablesManager';
import InvoicesManager from './admin/invoices/InvoicesManager';
import ImagesManager from './admin/files/ImagesManager';
import AdminOverview from './admin/dashboard/AdminOverview';

const AdminDashboard = () => {
  const navigate = useNavigate();

  const handleLogout = () => {
    AuthService.clearAuthData();
    navigate('/login');
    window.location.reload();
  };

  return (
    <div className="flex h-screen bg-gray-50">
      <AdminSidebar onLogout={handleLogout} />

      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="bg-custom-white shadow-sm border-b border-gray-200">
          <div className="px-6 py-4">
            <h1 className="text-2xl font-bold text-custom-black">Panel de Administración</h1>
            <p className="text-custom-gray">Administra tu sistema de restaurante</p>
          </div>
        </header>

        <main className="flex-1 overflow-auto p-6">
          <Routes>
            <Route path="/" element={<AdminOverview />} />
            <Route path="/products" element={<ProductsManager />} />
            <Route path="/users" element={<UsersManager />} />
            <Route path="/orders" element={<OrdersManager />} />
            <Route path="/tables" element={<TablesManager />} />
            <Route path="/invoices" element={<InvoicesManager />} />
            <Route path="/images" element={<ImagesManager />} />
          </Routes>
        </main>
      </div>
    </div>
  );
};

export default AdminDashboard;
