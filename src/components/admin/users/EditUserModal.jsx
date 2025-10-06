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
  const [errorBag, setErrorBag] = useState({});
  const [generalError, setGeneralError] = useState('');
  const [rolesOptions, setRolesOptions] = useState([]);

  useEffect(() => {
    if (!open) return;
    setForm({
      name: user?.name || '',
      email: user?.email || '',
      roles: user?.roles ? user.roles.map((r) => (typeof r === 'string' ? r : r.name)) : [],
    });
    setErrorBag({});
    setGeneralError('');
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
    setErrorBag({});
    setGeneralError('');
    try {
      await onSave(form);
      onClose();
    } catch (err) {
      // Espera que el error tenga la forma { message, errors }
      if (err.response && err.response.data && err.response.data.errors) {
        setErrorBag(err.response.data.errors);
        setGeneralError(err.response.data.message || 'Error al guardar usuario');
      } else {
        setGeneralError(err.message || 'Error al guardar usuario');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setErrorBag({});
    setGeneralError('');
    onClose();
  };

  return (
    <Modal open={open} onClose={handleClose} title="Editar usuario" size="4xl">
      <form onSubmit={handleSubmit} className="grid grid-cols-2 gap-4">
        {/* Nombre */}
        <div className="col-span-1">
          <label className="block text-sm font-medium">Nombre</label>
          <input
            type="text"
            name="name"
            value={form.name}
            onChange={handleChange}
            className={`form-input w-full rounded-lg border bg-transparent px-3 py-2 placeholder:text-slate-400/70 ${errorBag.name ? 'border-red-500' : form.name ? 'border-green-600' : 'border-gray-300'}`}
            placeholder="Nombre"
            required
          />
          {errorBag.name ? <span className="text-sm text-red-500">{errorBag.name[0]}</span> : null}
        </div>
        {/* Email */}
        <div className="col-span-1">
          <label className="block text-sm font-medium">Correo electrónico</label>
          <input
            type="email"
            name="email"
            value={form.email}
            onChange={handleChange}
            className={`form-input w-full rounded-lg border bg-transparent px-3 py-2 placeholder:text-slate-400/70 ${errorBag.email ? 'border-red-500' : form.email ? 'border-green-600' : 'border-gray-300'}`}
            placeholder="Correo electrónico"
            required
          />
          {errorBag.email ? (
            <span className="text-sm text-red-500">{errorBag.email[0]}</span>
          ) : null}
        </div>
        {/* Roles */}
        <div className="col-span-2">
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
            styles={{
              control: (base, state) => ({
                ...base,
                borderColor: errorBag.roles ? '#ef4444' : form.roles.length ? '#16a34a' : '#d1d5db', // border-red-500 or border-green-600
                boxShadow: 'none',
              }),
            }}
          />
          {errorBag.roles ? (
            <span className="text-sm text-red-500">{errorBag.roles[0]}</span>
          ) : null}
        </div>
        <div className="col-span-2 flex justify-end space-x-2">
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
