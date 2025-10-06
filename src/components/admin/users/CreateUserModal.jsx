import React, { useState, useEffect } from 'react';
import { Eye, EyeOff, User, Mail } from 'lucide-react';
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
      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Nombre */}
        <div className="col-span-1">
          <label className="block">
            <span className="text-sm font-medium text-slate-500 after:content-['*'] after:ml-0.5 after:text-red-500">
              Nombre
            </span>
            <span className="relative mt-1.5 flex">
              <input
                className={`peer w-full rounded-lg border bg-transparent px-3 py-2 placeholder:text-slate-400/70 hover:border-slate-400 ${errorBag.name ? 'border-red-500' : form.name ? 'border-green-600' : 'border-slate-300'}`}
                placeholder="Nombre"
                type="text"
                name="name"
                value={form.name}
                onChange={handleChange}
                required
                inputMode="text"
                autoComplete="name"
              />
            </span>
          </label>
          {errorBag.name ? <span className="text-sm text-red-500">{errorBag.name[0]}</span> : null}
        </div>
        {/* Email */}
        <div className="col-span-1">
          <label className="block">
            <span className="text-sm font-medium text-slate-500 after:content-['*'] after:ml-0.5 after:text-red-500">
              Correo electrónico
            </span>
            <span className="relative mt-1.5 flex">
              <input
                className={`peer w-full rounded-lg border bg-transparent px-3 py-2 placeholder:text-slate-400/70 hover:border-slate-400 ${errorBag.email ? 'border-red-500' : form.email ? 'border-green-600' : 'border-slate-300'}`}
                placeholder="Correo electrónico"
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                required
                inputMode="email"
                autoComplete="email"
              />
            </span>
          </label>
          {errorBag.email ? (
            <span className="text-sm text-red-500">{errorBag.email[0]}</span>
          ) : null}
        </div>
        {/* Contraseña */}
        <div className="col-span-1">
          <label className="block">
            <span className="text-sm font-medium text-slate-500 after:content-['*'] after:ml-0.5 after:text-red-500">
              Contraseña
            </span>
            <span className="relative mt-1.5 flex">
              <input
                className={`peer w-full rounded-lg border bg-transparent px-3 py-2 pr-10 placeholder:text-slate-400/70 hover:border-slate-400 ${errorBag.password ? 'border-red-500' : form.password ? 'border-green-600' : 'border-slate-300'}`}
                placeholder="Contraseña"
                type={showPassword ? 'text' : 'password'}
                name="password"
                value={form.password}
                onChange={handleChange}
                required
                inputMode="text"
                autoComplete="new-password"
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
            </span>
          </label>
          {errorBag.password ? (
            <span className="text-sm text-red-500">{errorBag.password[0]}</span>
          ) : null}
        </div>
        {/* Roles */}
        <div className="col-span-1 lg:col-span-2">
          <label className="block text-slate-500 text-sm font-medium after:content-['*'] after:ml-0.5 after:text-red-500">
            Roles
          </label>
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
        <div className="flex col-span-1 lg:col-span-2 justify-end">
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
