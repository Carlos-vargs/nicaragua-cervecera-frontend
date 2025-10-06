import React, { useState, useEffect } from 'react';
import Modal from '../../Modal';
import api from '../../../services/axios';

const CreateOrderModal = ({ open, onClose, onCreate }) => {
  const [state, setState] = useState('Pendiente');
  const [users, setUsers] = useState([]);
  const [tables, setTables] = useState([]);
  const [products, setProducts] = useState([]);
  const [userId, setUserId] = useState('');
  const [tableId, setTableId] = useState('');
  const [selectedProducts, setSelectedProducts] = useState([]);
  const [notes, setNotes] = useState('');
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

  const handleSubmit = (e) => {
    e.preventDefault();
    setFormError('');
    const productsPayload = selectedProducts.map((p) => {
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
    onCreate({
      user_id: parseInt(userId, 10),
      table_id: parseInt(tableId, 10),
      status: state,
      notes: notes || '',
      products: productsPayload,
    });
    setState('Pendiente');
    setUserId('');
    setTableId('');
    setSelectedProducts([]);
    setNotes('');
    onClose();
  };

  return (
    <Modal open={open} onClose={onClose} title="Crear Orden" size="md">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-custom-black mb-1">Usuario</label>
          <select
            value={userId}
            onChange={(e) => setUserId(e.target.value)}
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
            value={tableId}
            onChange={(e) => setTableId(e.target.value)}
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
            value={state}
            onChange={(e) => setState(e.target.value)}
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
              const selected = selectedProducts.find((p) => p.id === String(product.id));
              return (
                <div key={product.id} className="flex items-center space-x-2 cursor-pointer">
                  <input
                    type="checkbox"
                    value={product.id}
                    checked={!!selected}
                    onChange={(e) => {
                      const id = String(product.id);
                      if (e.target.checked) {
                        setSelectedProducts((prev) => [...prev, { id, quantity: 1 }]);
                      } else {
                        setSelectedProducts((prev) => prev.filter((p) => p.id !== id));
                      }
                    }}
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
                      onChange={(e) => {
                        const value = e.target.value;
                        setSelectedProducts((prev) =>
                          prev.map((p) =>
                            p.id === String(product.id) ? { ...p, quantity: value } : p
                          )
                        );
                      }}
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
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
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
            Crear
          </button>
        </div>
      </form>
    </Modal>
  );
};

export default CreateOrderModal;
