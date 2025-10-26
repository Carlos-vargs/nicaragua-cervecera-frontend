import { useState } from 'react';
import AuthService from '../services/auth';
import { Routes, Route, useNavigate, useLocation, Navigate } from 'react-router-dom';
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
            <Route
              path="/products"
              element={
                AuthService.hasPermission('Ver Productos') ? (
                  <ProductsManager />
                ) : (
                  <Navigate to="/401" replace />
                )
              }
            />
            <Route
              path="/users"
              element={
                AuthService.hasPermission('Ver Usuarios') ? (
                  <UsersManager />
                ) : (
                  <Navigate to="/401" replace />
                )
              }
            />
            <Route
              path="/orders"
              element={
                AuthService.hasPermission('Ver Ordenes') ? (
                  <OrdersManager />
                ) : (
                  <Navigate to="/401" replace />
                )
              }
            />
            <Route
              path="/tables"
              element={
                AuthService.hasPermission('Ver Mesas') ? (
                  <TablesManager />
                ) : (
                  <Navigate to="/401" replace />
                )
              }
            />
            <Route
              path="/invoices"
              element={
                AuthService.hasPermission('Ver Facturas') ? (
                  <InvoicesManager />
                ) : (
                  <Navigate to="/401" replace />
                )
              }
            />
            <Route
              path="/images"
              element={
                AuthService.hasPermission('Ver Archivos') ? (
                  <ImagesManager />
                ) : (
                  <Navigate to="/401" replace />
                )
              }
            />
          </Routes>
        </main>
      </div>
    </div>
  );
};

export default AdminDashboard;
