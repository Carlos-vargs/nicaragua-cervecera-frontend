import React from 'react';
import Modal from '../../Modal';

const RestoreUserModal = ({ open, onClose, user, onRestore }) => {
  if (!user) return null;
  return (
    <Modal open={open} title="Restaurar usuario" onClose={onClose}>
      <div>
        <h2 className="text-xl font-bold mb-4">Restaurar usuario</h2>
        <p className="mb-6">
          ¿Estás seguro que deseas restaurar al usuario{' '}
          <span className="font-semibold">{user.name}</span>?
        </p>
        <div className="flex justify-end space-x-3">
          <button
            className="px-4 py-2 rounded bg-gray-200 text-gray-700 hover:bg-gray-300"
            onClick={onClose}
          >
            Cancelar
          </button>
          <button
            className="px-4 py-2 rounded bg-custom-gold text-custom-brown hover:bg-custom-gold-light font-semibold"
            onClick={() => onRestore(user)}
          >
            Restaurar
          </button>
        </div>
      </div>
    </Modal>
  );
};

export default RestoreUserModal;
