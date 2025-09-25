import React from 'react';
import Modal from '../../Modal';

const DeleteTableModal = ({ open, onClose, onDelete, table }) => {
  return (
    <Modal open={open} onClose={onClose} title="Eliminar Mesa" size="small">
      <div className="py-4 text-center">
        <p className="text-lg text-custom-black font-semibold mb-2">
          ¿Estás seguro que deseas eliminar la mesa <span className="font-bold">{table?.code}</span>?
        </p>
        <p className="text-custom-gray text-sm mb-4">Esta acción no se puede deshacer.</p>
        <div className="flex justify-center gap-4">
          <button onClick={onClose} className="px-4 py-2 rounded bg-gray-200 text-custom-black">Cancelar</button>
          <button onClick={() => onDelete(table)} className="px-4 py-2 rounded bg-custom-red text-white">Eliminar</button>
        </div>
      </div>
    </Modal>
  );
};

export default DeleteTableModal;
