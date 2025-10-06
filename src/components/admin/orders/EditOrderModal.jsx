import React, { useState, useEffect } from 'react';
import Modal from '../../Modal';
import api from '../../../services/axios';

const EditOrderModal = ({ open, onClose, order, onSave }) => {
  const [users, setUsers] = useState([]);
  const [tables, setTables] = useState([]);
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState({
    user_id: order?.user?.id || '',
    table_id: order?.table?.id || '',
    status: order?.status || 'Pendiente',
    notes: order?.notes || '',
    products:
      order?.products?.map((p) => ({
        id: String(p.product_id),
        quantity: p.quantity,
      })) || [],
  });
  const [loading, setLoading] = useState(false);
  const [formError, setFormError] = useState('');

  useEffect(() => {
    if (open) {
      setLoading(true);
      Promise.all([api.get('/users'), api.get('/tables'), api.get('/products')])
        .then(([usersRes, tablesRes, productsRes]) => {
          setUsers(usersRes.data.data || []);
          setTables(tablesRes.data.data || []);
          setProducts(productsRes.data.data || []);
        })
        .catch(() => {
          setUsers([]);
          setTables([]);
          setProducts([]);
        })
        .finally(() => setLoading(false));
    }
  }, [open]);

  useEffect(() => {
    setForm({
      user_id: order?.user?.id || '',
      table_id: order?.table?.id || '',
      status: order?.status || 'Pendiente',
      notes: order?.notes || '',
      products:
        order?.products?.map((p) => ({
          id: String(p.product_id),
          quantity: p.quantity,
        })) || [],
    });
  }, [order]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleProductChange = (id, checked) => {
    if (checked) {
      setForm((prev) => ({
        ...prev,
        products: [...prev.products, { id, quantity: 1 }],
      }));
    } else {
      setForm((prev) => ({
        ...prev,
        products: prev.products.filter((p) => p.id !== id),
      }));
    }
  };

  const handleQuantityChange = (id, quantity) => {
    setForm((prev) => ({
      ...prev,
      products: prev.products.map((p) => (p.id === id ? { ...p, quantity } : p)),
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setFormError('');
    // El payload debe coincidir con el formato esperado por la API
    const productsPayload = form.products.map((p) => {
      const prod = products.find((prod) => String(prod.id) === p.id);
      const price = prod ? Number(prod.price) : 0;
      const quantity = Number(p.quantity);
      return {
        product_id: Number(p.id),
        price,
        quantity,
        total: price * quantity,
      };
    });
    onSave({
      user_id: parseInt(form.user_id, 10),
      table_id: parseInt(form.table_id, 10),
      status: form.status,
      notes: form.notes,
      products: productsPayload,
    });
    onClose();
  };

  return (
    <Modal open={open} onClose={onClose} title="Editar Orden" size="md">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-custom-black mb-1">Usuario</label>
          <select
            value={form.user_id}
            onChange={handleChange}
            name="user_id"
            className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-custom-gold"
            required
            disabled={loading}
          >
            <option value="">Selecciona un usuario</option>
            {users.map((user) => (
              <option key={user.id} value={user.id}>
                {user.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-custom-black mb-1">Mesa</label>
          <select
            value={form.table_id}
            onChange={handleChange}
            name="table_id"
            className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-custom-gold"
            required
            disabled={loading}
          >
            <option value="">Selecciona una mesa</option>
            {tables.map((table) => (
              <option key={table.id} value={table.id}>
                {table.code}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-custom-black mb-1">Estado</label>
          <select
            value={form.status}
            onChange={handleChange}
            name="status"
            className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-custom-gold"
          >
            <option value="Pendiente">Pendiente</option>
            <option value="Procesando">Procesando</option>
            <option value="Completado">Completado</option>
            <option value="Facturado">Facturado</option>
            <option value="Cancelado">Cancelado</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-custom-black mb-1">Productos</label>
          <div className="grid grid-cols-1 gap-2 max-h-64 overflow-y-auto border rounded-lg p-2 bg-white">
            {products.map((product) => {
              const selected = form.products.find((p) => p.id === String(product.id));
              return (
                <div key={product.id} className="flex items-center space-x-2 cursor-pointer">
                  <input
                    type="checkbox"
                    value={product.id}
                    checked={!!selected}
                    onChange={(e) => handleProductChange(String(product.id), e.target.checked)}
                    disabled={loading}
                  />
                  <span>
                    {product.name} <span className="text-xs text-gray-500">${product.price}</span>
                  </span>
                  {selected && (
                    <input
                      type="number"
                      min={1}
                      value={selected.quantity}
                      onChange={(e) => handleQuantityChange(String(product.id), e.target.value)}
                      className="w-16 px-2 py-1 border rounded focus:outline-none focus:ring-2 focus:ring-custom-gold"
                      style={{ marginLeft: '8px' }}
                      disabled={loading}
                    />
                  )}
                </div>
              );
            })}
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-custom-black mb-1">Notas</label>
          <textarea
            value={form.notes}
            onChange={handleChange}
            name="notes"
            className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-custom-gold"
            placeholder="Notas adicionales"
            rows={2}
          />
        </div>
        {formError && <p className="text-red-500 text-xs mt-1">{formError}</p>}
        <div className="flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="mr-2 px-4 py-2 rounded bg-gray-200 text-custom-black"
          >
            Cancelar
          </button>
          <button type="submit" className="px-4 py-2 rounded bg-custom-gold text-custom-brown">
            Guardar
          </button>
        </div>
      </form>
    </Modal>
  );
};

export default EditOrderModal;
