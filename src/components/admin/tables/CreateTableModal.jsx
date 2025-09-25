import React, { useState } from 'react';
import Modal from '../../Modal';

const CreateTableModal = ({ open, onClose, onCreate }) => {
  const [code, setCode] = useState('');
  const [codeError, setCodeError] = useState('');
  const [state, setState] = useState('Disponible');

  const handleSubmit = (e) => {
    e.preventDefault();
    const codeRegex = /^T\d+$/;
    if (!codeRegex.test(code.trim())) {
      setCodeError('El código debe tener el formato T1, T10, T100...');
      return;
    }
    setCodeError('');
    onCreate({ code: code.trim(), state });
    setCode('');
    setState('Disponible');
  };

  return (
    <Modal open={open} onClose={onClose} title="Crear Mesa" size="small">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-custom-black mb-1">Código de mesa</label>
          <input
            type="text"
            value={code}
            onChange={e => {
              let value = e.target.value.toUpperCase();
              // Solo permitir que la primera letra sea T y el resto números
              if (value.length === 0) {
                setCode('');
                return;
              }
              // Si el primer caracter no es T, no permitir
              if (value[0] !== 'T') {
                return;
              }
              // Permitir solo T seguida de números
              if (!/^T\d*$/.test(value)) {
                return;
              }
              setCode(value);
            }}
            className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-custom-gold ${codeError ? 'border-red-500' : ''}`}
            required
            placeholder="Ejemplo: T1, T10, T100"
          />
          {codeError && <p className="text-red-500 text-xs mt-1">{codeError}</p>}
        </div>
        <div>
          <label className="block text-sm font-medium text-custom-black mb-1">Estado</label>
          <select
            value={state}
            onChange={e => setState(e.target.value)}
            className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-custom-gold"
          >
            <option value="Disponible">Disponible</option>
            <option value="Ocupada">Ocupada</option>
            <option value="Reservada">Reservada</option>
          </select>
        </div>
        <div className="flex justify-end">
          <button type="button" onClick={onClose} className="mr-2 px-4 py-2 rounded bg-gray-200 text-custom-black">Cancelar</button>
          <button type="submit" className="px-4 py-2 rounded bg-custom-gold text-custom-brown">Crear</button>
        </div>
      </form>
    </Modal>
  );
};

export default CreateTableModal;
