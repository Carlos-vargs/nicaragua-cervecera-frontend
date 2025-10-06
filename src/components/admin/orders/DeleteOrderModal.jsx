import React from 'react';
import Modal from '../../Modal';

const DeleteOrderModal = ({ open, onClose, order, onDelete }) => {
  if (!order) return null;
  return (
    <Modal open={open} onClose={onClose} title="Eliminar Orden" size="md">
      <div className="space-y-4">
        <p className="text-custom-black text-lg font-medium">
          ¿Estás seguro que deseas eliminar la orden <span className="font-bold">#{order.id}</span>?
        </p>
        <div className="flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="mr-2 px-4 py-2 rounded bg-gray-200 text-custom-black"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={() => onDelete(order)}
            className="px-4 py-2 rounded bg-custom-red text-white"
          >
            Eliminar
          </button>
        </div>
      </div>
    </Modal>
  );
};

export default DeleteOrderModal;
