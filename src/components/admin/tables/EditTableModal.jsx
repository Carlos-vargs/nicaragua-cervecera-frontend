import React, { useState, useEffect } from 'react';
import Modal from '../../Modal';
import Select from 'react-select';
import { toast } from 'react-toastify';

const stateOptions = [
  { value: 'Disponible', label: 'Disponible' },
  { value: 'Ocupada', label: 'Ocupada' },
  { value: 'Reservada', label: 'Reservada' },
];

const initialForm = {
  code: '',
  state: stateOptions[0].value,
};

const EditTableModal = ({ open, onClose, table, onSave }) => {
  const [form, setForm] = useState(initialForm);
  const [errorBag, setErrorBag] = useState({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (table) {
      setForm({
        code: table.code || '',
        state: table.state || stateOptions[0].value,
      });
      setErrorBag({});
    }
  }, [table, open]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === 'code') {
      let val = value.toUpperCase().slice(0, 4);
      setForm((prev) => ({ ...prev, [name]: val }));
      // Validación reactiva
      if (val.length === 0 || /^T\d{0,3}$/.test(val)) {
        setErrorBag((prev) => {
          const { code, ...rest } = prev;
          return rest;
        });
      } else {
        setErrorBag((prev) => ({
          ...prev,
          code: ['El código debe tener el formato T001, T002, T123'],
        }));
      }
      return;
    }
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleStateChange = (selectedOption) => {
    setForm((prev) => ({ ...prev, state: selectedOption ? selectedOption.value : '' }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrorBag({});
    try {
      await onSave({ ...table, code: form.code.trim(), state: form.state });
      setErrorBag({});
      onClose();
    } catch (err) {
      if (err.response && err.response.data && err.response.data.errors) {
        setErrorBag(err.response.data.errors);
        toast.error(err.response.data.message || 'Error al actualizar mesa');
      } else {
        toast.error(err.message || 'Error al actualizar mesa');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setErrorBag({});
    onClose();
  };

  return (
    <Modal open={open} onClose={handleClose} title="Editar mesa" size="lg">
      <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-4">
        {/* Código de mesa */}
        <div className="col-span-1">
          <label className="block">
            <span className="text-sm font-medium text-slate-500 after:content-['*'] after:ml-0.5 after:text-red-500">
              Código de mesa
            </span>
            <span className="relative mt-1.5 flex">
              <input
                className={`peer w-full rounded-lg border bg-transparent px-3 py-2 placeholder:text-slate-400/70 hover:border-slate-400 ${errorBag.code ? 'border-red-500' : form.code ? 'border-green-600' : 'border-slate-300'}`}
                placeholder="T000"
                type="text"
                name="code"
                value={form.code}
                onChange={handleChange}
                maxLength={4}
                inputMode="text"
                autoComplete="off"
              />
            </span>
          </label>
          {errorBag.code ? <span className="text-sm text-red-500">{errorBag.code[0]}</span> : null}
        </div>
        {/* Estado */}
        <div className="col-span-1">
          <label className="block text-slate-500 text-sm font-medium after:content-['*'] after:ml-0.5 after:text-red-500">
            Estado
          </label>
          <Select
            name="state"
            options={stateOptions}
            value={stateOptions.find((opt) => opt.value === form.state) || null}
            onChange={handleStateChange}
            className="mt-1"
            classNamePrefix="select"
            placeholder="Selecciona el estado"
            isClearable={false}
            styles={{
              control: (base) => ({
                ...base,
                borderColor: errorBag.state ? '#ef4444' : form.state ? '#16a34a' : '#d1d5db',
                boxShadow: 'none',
              }),
            }}
            noOptionsMessage={() => 'No hay estados disponibles'}
          />
          {errorBag.state ? (
            <span className="text-sm text-red-500">{errorBag.state[0]}</span>
          ) : null}
        </div>
        <div className="flex col-span-1 justify-end">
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
            {loading ? 'Actualizando...' : 'Actualizar mesa'}
          </button>
        </div>
      </form>
    </Modal>
  );
};

export default EditTableModal;
