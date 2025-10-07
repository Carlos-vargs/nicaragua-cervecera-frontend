import React, { useState, useEffect, useCallback } from 'react';
import { Plus, Search } from 'lucide-react';
import OrdersTable from './OrdersTable';
import CreateOrderModal from './CreateOrderModal';
import DeleteOrderModal from './DeleteOrderModal';
import EditOrderModal from './EditOrderModal';
import api from '../../../services/axios';
import { toast } from 'react-toastify';
import { useDebounce } from 'use-debounce';

const OrdersManager = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearchTerm] = useDebounce(searchTerm, 500);
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);

  const getOrders = useCallback(async () => {
    try {
      setLoading(true);
      const params = debouncedSearchTerm ? { search: debouncedSearchTerm } : {};
      const { data } = await api.get('/orders', { params });
      setOrders(data.data || []);
      setError(null);
    } catch (err) {
      setError('Error al cargar las órdenes');
    } finally {
      setLoading(false);
    }
  }, [debouncedSearchTerm]);

  useEffect(() => {
    getOrders();
  }, [debouncedSearchTerm, getOrders]);

  const handleCloseCreate = () => setCreateModalOpen(false);
  const handleEdit = (order) => {
    setSelectedOrder(order);
    setEditModalOpen(true);
  };

  const handleDelete = (order) => {
    setSelectedOrder(order);
    setDeleteModalOpen(true);
  };
  const handleCloseEdit = () => {
    setEditModalOpen(false);
    setSelectedOrder(null);
  };
  const handleSaveOrder = async (form) => {
    await toast.promise(
      (async () => {
        await api.put(`/orders/${selectedOrder.id}`, form);
        await getOrders();
      })(),
      {
        pending: 'Actualizando orden...',
        success: 'Orden actualizada correctamente',
        error: 'Error actualizando orden',
      }
    );
    handleCloseEdit();
  };
  const handleDeleteOrder = async () => {
    await toast.promise(
      (async () => {
        await api.delete(`/orders/${selectedOrder.id}`);
        await getOrders();
      })(),
      {
        pending: 'Eliminando orden...',
        success: 'Orden eliminada correctamente',
        error: 'Error eliminando orden',
      }
    );
    setDeleteModalOpen(false);
    setSelectedOrder(null);
  };

  // Ya no se filtra en frontend, la API devuelve los resultados filtrados

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold text-custom-black">Gestión de Órdenes</h2>
          <p className="text-custom-gray">Rastrea y gestiona las órdenes de los clientes</p>
        </div>
        <button
          type="button"
          title="Crear Orden"
          onClick={() => setCreateModalOpen(true)}
          className="bg-custom-gold hover:bg-custom-gold-light text-custom-brown px-4 py-2 rounded-lg font-medium flex items-center space-x-2 transition-colors"
        >
          <span>Crear Orden</span>
          <Plus className="w-4 h-4" />
        </button>
      </div>
      <div className="bg-custom-white rounded-lg shadow-md">
        <div className="p-6 border-b border-gray-200">
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-custom-gray w-5 h-5" />
            <input
              type="text"
              placeholder="Buscar órdenes..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-custom-gold"
            />
          </div>
        </div>
        <OrdersTable
          orders={orders}
          loading={loading}
          error={error}
          onEdit={handleEdit}
          onDelete={handleDelete}
        />
        <EditOrderModal
          open={editModalOpen}
          onClose={handleCloseEdit}
          order={selectedOrder}
          onSave={handleSaveOrder}
        />
      </div>
      <CreateOrderModal
        open={createModalOpen}
        onClose={handleCloseCreate}
        onCreate={async (orderData) => {
          await toast.promise(
            (async () => {
              await api.post('/orders', orderData);
              await getOrders();
            })(),
            {
              pending: 'Creando orden...',
              success: 'Orden creada correctamente',
              error: 'Error creando orden',
            }
          );
          setCreateModalOpen(false);
        }}
      />
      <DeleteOrderModal
        open={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        order={selectedOrder}
        onDelete={handleDeleteOrder}
      />
    </div>
  );
};

export default OrdersManager;
