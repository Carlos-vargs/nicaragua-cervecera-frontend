import React, { useState, useEffect } from 'react';
import Select from 'react-select';
import axiosClient from '../../../services/axios';
import Modal from '../../Modal';

const initialForm = {
  name: '',
  email: '',
  roles: [],
};

const EditUserModal = ({ open, onClose, user, onSave }) => {
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [rolesOptions, setRolesOptions] = useState([]);

  useEffect(() => {
    if (!open) return;
    setForm({
      name: user?.name || '',
      email: user?.email || '',
      roles: user?.roles ? user.roles.map((r) => (typeof r === 'string' ? r : r.name)) : [],
    });
    const fetchRoles = async () => {
      try {
        const { data: payload = [] } = await axiosClient.get('/roles');
        setRolesOptions(payload.map((role) => ({ value: role.name, label: role.name })));
      } catch (err) {
        setRolesOptions([]);
      }
    };
    fetchRoles();
  }, [open, user]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleRoleChange = (selectedOptions) => {
    setForm((prev) => ({
      ...prev,
      roles: selectedOptions ? selectedOptions.map((opt) => opt.value) : [],
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await onSave(form);
      onClose();
    } catch (err) {
      setError(err.message || 'Error al guardar usuario');
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setError('');
    onClose();
  };

  return (
    <Modal open={open} onClose={handleClose} title="Editar usuario" size="medium">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium">Nombre</label>
          <input
            type="text"
            name="name"
            value={form.name}
            onChange={handleChange}
            className="mt-1 block w-full border rounded px-3 py-2"
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium">Correo electrónico</label>
          <input
            type="email"
            name="email"
            value={form.email}
            onChange={handleChange}
            className="mt-1 block w-full border rounded px-3 py-2"
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium">Roles</label>
          <Select
            isMulti
            name="roles"
            options={rolesOptions}
            value={rolesOptions.filter((opt) => form.roles.includes(opt.value))}
            onChange={handleRoleChange}
            className="mt-1"
            classNamePrefix="select"
            placeholder="Selecciona uno o más roles"
            isLoading={rolesOptions.length === 0}
            noOptionsMessage={() => 'No hay roles disponibles'}
          />
        </div>
        {error && <div className="text-red-500 text-sm">{error}</div>}
        <div className="flex justify-end space-x-2">
          <button
            type="button"
            onClick={handleClose}
            className="px-4 py-2 rounded bg-gray-200"
            disabled={loading}
          >
            Cancelar
          </button>
          <button
            type="submit"
            className="px-4 py-2 rounded bg-custom-gold text-custom-brown"
            disabled={loading}
          >
            {loading ? 'Guardando...' : 'Guardar'}
          </button>
        </div>
      </form>
    </Modal>
  );
};

export default EditUserModal;
