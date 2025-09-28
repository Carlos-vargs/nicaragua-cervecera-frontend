import React, { useState, useEffect } from 'react';
import PropTypes from 'prop-types';
import Modal from '../../Modal';
import { toast } from 'react-toastify';

const EditProductModal = ({ open, onClose, product, onSave }) => {
  const [form, setForm] = useState({
    name: '',
    description: '',
    price: '',
    stock: '',
    type: '',
    discount_type: '',
    discount_value: '',
  });

  useEffect(() => {
    if (product) {
      setForm({
        name: product.name || '',
        description: product.description || '',
        price: product.price || '',
        stock: product.stock || '',
        type: product.type || '',
        discount_type: product.discount_type || '',
        discount_value: product.discount_value || '',
      });
    } else {
      setForm({
        name: '',
        description: '',
        price: '',
        stock: '',
        type: '',
        discount_type: '',
        discount_value: '',
      });
    }
  }, [product, open]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    //  Validaciones de campos obligatorios
    if (!form.name.trim()) {
      toast.error('El nombre del producto es obligatorio.');
      return;
    }

    if (!form.price || isNaN(form.price) || Number(form.price) <= 0) {
      toast.error('El precio debe ser un número válido mayor que 0.');
      return;
    }

    if (!form.stock || isNaN(form.stock) || Number(form.stock) < 0) {
      toast.error('El stock debe ser un número válido mayor o igual a 0.');
      return;
    }

    if (!form.type) {
      toast.error('Debes seleccionar un tipo de producto (Comida o Bebida).');
      return;
    }

    if (form.discount_type && !form.discount_value) {
      toast.error('Debes ingresar un valor de descuento cuando seleccionas un tipo de descuento.');
      return;
    }

    if (!form.discount_type && form.discount_value) {
      toast.error('Debes seleccionar un tipo de descuento cuando ingresas un valor de descuento.');
      return;
    }

    // Si todo está bien
    onSave(form);
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={product ? 'Editar producto' : 'Añadir producto'}
      size="large"
    >
      <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="flex flex-col">
          <label className="block text-sm font-medium text-gray-700">Nombre</label>
          <input
            name="name"
            value={form.name}
            onChange={handleChange}
            placeholder="Nombre"
            className="border p-2 rounded"
          />
        </div>

        <div className="flex flex-col">
          <label className="block text-sm font-medium text-gray-700">Precio</label>
          <input
            name="price"
            value={form.price}
            onChange={handleChange}
            placeholder="Precio"
            type="number"
            step="0.01"
            className="border p-2 rounded"
          />
        </div>
        <div className="flex flex-col">
          <label className="block text-sm font-medium text-gray-700">Stock</label>
          <input
            name="stock"
            value={form.stock}
            onChange={handleChange}
            placeholder="Stock"
            type="number"
            className="border p-2 rounded"
          />
        </div>
        <div className="flex flex-col">
          <label className="block text-sm font-medium text-gray-700">Tipo</label>
          <select
            name="type"
            value={form.type}
            onChange={handleChange}
            placeholder="Tipo"
            className="border p-2 rounded"
          >
            <option value="">Selecciona tipo de producto</option>
            <option value="comida">Comida</option>
            <option value="bebida">Bebida</option>
          </select>
        </div>
        <div className="flex flex-col">
          <label className="block text-sm font-medium text-gray-700">Tipo de Descuento</label>
          <select
            name="discount_type"
            value={form.discount_type}
            onChange={handleChange}
            className="border p-2 rounded"
          >
            <option value="">Selecciona tipo</option>
            <option value="percentage">Porcentaje</option>
            <option value="fixed">Fijo</option>
          </select>
        </div>
        <div className="flex flex-col">
          <label className="block text-sm font-medium text-gray-700">Valor de Descuento</label>
          <input
            name="discount_value"
            value={form.discount_value}
            onChange={handleChange}
            placeholder="Valor de Descuento"
            type="number"
            step="0.01"
            className="border p-2 rounded"
          />
        </div>
        <div className="flex flex-col md:col-span-2">
          <label className="block text-sm font-medium text-gray-700">Descripción</label>
          <textarea
            name="description"
            value={form.description}
            onChange={handleChange}
            placeholder="Descripción"
            className="border p-2 rounded"
          />
        </div>
        <div className="md:col-span-3 flex justify-end gap-2 mt-4">
          <button type="button" onClick={onClose} className="px-4 py-2 rounded bg-gray-200">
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

export default EditProductModal;

EditProductModal.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  product: PropTypes.shape({
    name: PropTypes.string,
    description: PropTypes.string,
    price: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    stock: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    type: PropTypes.string,
    discount_type: PropTypes.string,
    discount_value: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  }),
  onSave: PropTypes.func.isRequired,
};
