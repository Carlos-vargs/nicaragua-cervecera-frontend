import React, { useState, useEffect } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import Select from 'react-select';
import axiosClient from '../../../services/axios';
import Modal from '../../Modal';
import { toast } from 'react-toastify';

const initialForm = {
  name: '',
  email: '',
  password: '',
  roles: [],
};

const CreateUserModal = ({ open, onClose, onCreate }) => {
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(false);
  const [errorBag, setErrorBag] = useState({});
  const [rolesOptions, setRolesOptions] = useState([]);
  const [showPassword, setShowPassword] = useState(false);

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

  // Cargar roles desde la API al abrir el modal
  useEffect(() => {
    if (!open) return;
    const fetchRoles = async () => {
      try {
        const { data: payload = [] } = await axiosClient.get('/roles');
        setRolesOptions(payload.map((role) => ({ value: role.name, label: role.name })));
      } catch (err) {
        console.error(err);
        setRolesOptions([]);
      }
    };
    fetchRoles();
  }, [open]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrorBag({});
    try {
      await onCreate(form);
      setForm(initialForm);
      onClose();
    } catch (err) {
      if (err.response && err.response.data && err.response.data.errors) {
        setErrorBag(err.response.data.errors);
        toast.error(err.response.data.message || 'Error al crear usuario');
      } else {
        toast.error(err.message || 'Error al crear usuario');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setForm(initialForm);
    setErrorBag({});
    onClose();
  };

  return (
    <Modal open={open} onClose={handleClose} title="Crear usuario" size="4xl">
      <form onSubmit={handleSubmit} className="grid grid-cols-2 gap-4">
        {/* Nombre */}
        <div>
          <label className="block text-sm font-medium">Nombre</label>
          <input
            type="text"
            name="name"
            value={form.name}
            onChange={handleChange}
            className={`form-input w-full rounded-lg border bg-transparent px-3 py-2 placeholder:text-slate-400/70 ${errorBag.name ? 'border-red-500' : form.name ? 'border-green-600' : 'border-gray-300'}`}
            required
            placeholder="Nombre"
            inputMode="text"
          />
          {errorBag.name ? <span className="text-sm text-red-500">{errorBag.name[0]}</span> : null}
        </div>
        {/* Email */}
        <div>
          <label className="block text-sm font-medium">Correo electrónico</label>
          <input
            type="email"
            name="email"
            value={form.email}
            onChange={handleChange}
            className={`form-input w-full rounded-lg border bg-transparent px-3 py-2 placeholder:text-slate-400/70 ${errorBag.email ? 'border-red-500' : form.email ? 'border-green-600' : 'border-gray-300'}`}
            placeholder="Correo electrónico"
            inputMode="email"
            required
          />
          {errorBag.email ? (
            <span className="text-sm text-red-500">{errorBag.email[0]}</span>
          ) : null}
        </div>
        {/* Contraseña */}
        <div>
          <label className="block text-sm font-medium">Contraseña</label>
          <div className="relative">
            <input
              type={showPassword ? 'text' : 'password'}
              name="password"
              value={form.password}
              onChange={handleChange}
              className={`form-input w-full rounded-lg border bg-transparent px-3 py-2 pr-10 placeholder:text-slate-400/70 ${errorBag.password ? 'border-red-500' : form.password ? 'border-green-600' : 'border-gray-300'}`}
              required
              placeholder="Contraseña"
              inputMode="text"
            />
            <button
              type="button"
              tabIndex={-1}
              className="absolute cursor-pointer right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
            >
              {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
            </button>
          </div>
          {errorBag.password ? (
            <span className="text-sm text-red-500">{errorBag.password[0]}</span>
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
                borderColor: errorBag.roles ? '#ef4444' : form.roles.length ? '#16a34a' : '#d1d5db',
                boxShadow: 'none',
              }),
            }}
          />
          {errorBag.roles ? (
            <span className="text-sm text-red-500">{errorBag.roles[0]}</span>
          ) : null}
        </div>
        <div className="flex col-span-2 justify-end">
          <button
            type="button"
            className="mr-2 px-4 py-2 rounded bg-gray-200 hover:bg-gray-300"
            onClick={handleClose}
            disabled={loading}
          >
            Cancelar
          </button>
          <button
            type="submit"
            className="px-4 py-2 rounded bg-custom-gold text-white hover:bg-custom-brown"
            disabled={loading}
          >
            {loading ? 'Creando...' : 'Crear'}
          </button>
        </div>
      </form>
    </Modal>
  );
};

export default CreateUserModal;
