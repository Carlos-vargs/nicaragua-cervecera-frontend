import React, { useState, useEffect } from 'react';
import Modal from '../../Modal';
import { toast } from 'react-toastify';

const EditTableModal = ({ open, onClose, table, onSave }) => {
  const [code, setCode] = useState(table?.code || '');
  const [state, setState] = useState(table?.state || 'Disponible');

  useEffect(() => {
    setCode(table?.code || '');
    setState(table?.state || 'Disponible');
  }, [table]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (onSave) {
      onSave({ ...table, code, state });
    }
  };

  const handleSaveTable = async (form) => {
    await toast.promise(
      (async () => {
        await api.put(`/tables/${form.id}`, {
          code: form.code,
          state: form.state
        });
        await getTables();
      })(),
      {
        pending: 'Actualizando mesa...',
        success: 'Mesa actualizada correctamente',
        error: 'Error actualizando mesa',
      }
    );
    handleCloseEdit();
  };

  return (
    <Modal open={open} onClose={onClose} title={`Editar mesa`} size="medium">
      <form onSubmit={e => { e.preventDefault(); onSave({ id: table.id, code, state }); }}>
        <div>
          <label className="block text-sm font-medium text-gray-700">Código</label>
          <input
            type="text"
            className="mt-1 block w-full border border-gray-300 rounded-md p-2"
            value={code}
            onChange={e => setCode(e.target.value)}
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Estado</label>
          <select
            className="mt-1 block w-full border border-gray-300 rounded-md p-2"
            value={state}
            onChange={e => setState(e.target.value)}
            required
          >
            <option value="Disponible">Disponible</option>
            <option value="Ocupada">Ocupada</option>
            <option value="Reservada">Reservada</option>
          </select>
        </div>
        <div className="flex justify-end space-x-2">
          <button type="button" onClick={onClose} className="px-4 py-2 rounded bg-gray-200">
            Cancelar
          </button>
          <button type="submit" className="px-4 py-2 rounded bg-custom-gold text-custom-brown">
            Actualizar mesa
          </button>
        </div>
      </form>
    </Modal>
  );
};

export default EditTableModal;
