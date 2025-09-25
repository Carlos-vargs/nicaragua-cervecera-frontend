import React, { useState, useEffect } from 'react';
import Modal from '../../Modal';

const EditTableModal = ({ open, onClose, onEdit, table }) => {
  const [code, setCode] = useState(table?.code || '');
  const [codeError, setCodeError] = useState('');
  const [state, setState] = useState(table?.state || 'Disponible');

  useEffect(() => {
    setCode(table?.code || '');
    setState(table?.state || 'Disponible');
  }, [table]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const codeRegex = /^T\d+$/;
    if (!codeRegex.test(code.trim())) {
      setCodeError('El código debe tener el formato T1, T10, T100...');
      return;
    }
    setCodeError('');
    onEdit({ ...table, code: code.trim(), state });
  };

  return (
    <Modal open={open} onClose={onClose} title="Editar Mesa" size="small">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-custom-black mb-1">Código de mesa</label>
          <input
            type="text"
            value={code}
            onChange={e => {
              let value = e.target.value.toUpperCase();
              if (value.length === 0) {
                setCode('');
                return;
              }
              if (value[0] !== 'T') {
                return;
              }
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
          <button type="submit" className="px-4 py-2 rounded bg-custom-gold text-custom-brown">Actualizar</button>
        </div>
      </form>
    </Modal>
  );
};

export default EditTableModal;
