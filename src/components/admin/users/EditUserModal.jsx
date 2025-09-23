import React from 'react';
import Modal from '../../Modal';

const EditUserModal = ({ open, onClose, user, onSave }) => {
  return (
    <Modal open={open} onClose={onClose} title={`Editar usuario`} size="medium">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          onSave && onSave(user);
        }}
        className="space-y-4"
      >
        <div>
          <label className="block text-sm font-medium text-gray-700">Nombre</label>
          <input
            type="text"
            className="mt-1 block w-full border border-gray-300 rounded-md p-2"
            value={user?.name || ''}
            readOnly
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Email</label>
          <input
            type="email"
            className="mt-1 block w-full border border-gray-300 rounded-md p-2"
            value={user?.email || ''}
            readOnly
          />
        </div>
        {/* Agrega aquí más campos según lo necesario */}
        <div className="flex justify-end space-x-2">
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

export default EditUserModal;
