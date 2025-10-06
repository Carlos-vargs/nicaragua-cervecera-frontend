import React, { useState } from 'react';
import Modal from '../../Modal';

const CreateTableModal = ({ open, onClose, onCreate }) => {
  const [code, setCode] = useState('');
  const [codeError, setCodeError] = useState('');
  const [state, setState] = useState('Disponible');

  const handleCodeChange = (e) => {
    let value = e.target.value.toUpperCase();
    if (value.length === 0) {
      setCode('');
      return;
    }
    // Solo permitir formato T y hasta 3 dígitos
    if (!/^T\d{0,3}$/.test(value)) {
      return;
    }
    setCode(value);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const codeRegex = /^T\d{3}$/;
    if (!codeRegex.test(code.trim())) {
      setCodeError('El código debe tener el formato T001, T002, T123');
      return;
    }
    setCodeError('');
    onCreate({ code: code.trim(), state });
    setCode('');
    setState('Disponible');
  };

  return (
    <Modal open={open} onClose={onClose} title="Crear Mesa" size="md">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-custom-black mb-1">Código de mesa</label>
          <input
            type="text"
            value={code}
            onChange={handleCodeChange}
            className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-custom-gold ${codeError ? 'border-red-500' : ''}`}
            required
            placeholder="Ejemplo: T001, T002, T123"
          />
          {codeError && <p className="text-red-500 text-xs mt-1">{codeError}</p>}
        </div>
        <div>
          <label className="block text-sm font-medium text-custom-black mb-1">Estado</label>
          <select
            value={state}
            onChange={(e) => setState(e.target.value)}
            className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-custom-gold"
          >
            <option value="Disponible">Disponible</option>
            <option value="Ocupada">Ocupada</option>
            <option value="Reservada">Reservada</option>
          </select>
        </div>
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

export default CreateTableModal;
