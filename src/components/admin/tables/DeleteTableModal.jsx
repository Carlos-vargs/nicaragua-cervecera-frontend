import React from 'react';
import { CircleAlert } from 'lucide-react';
import Modal from '../../Modal';

const DeleteTableModal = ({ open, onClose, table, onDelete }) => {
  const state = table?.state;
  return (
    <Modal open={open} onClose={onClose} title="Eliminar mesa" size="small">
      <div className="space-y-4">
        <div className="p-4 md:p-5 text-center">
          <CircleAlert className="mx-auto mb-4 text-gray-400 w-12 h-12" />
          <h3 className="mb-5 text-lg font-normal text-gray-500">
            ¿Estás seguro que deseas eliminar la mesa{' '}
            <span className="font-bold">{table?.code || 'desconocida'}</span>?
          </h3>
        </div>
        <div className="flex justify-end space-x-2">
          <button
            type="button"
            onClick={() => onDelete && onDelete(table)}
            className="text-white bg-red-600 hover:bg-red-800 focus:ring-4 focus:outline-none focus:ring-red-300 font-medium rounded-lg text-sm inline-flex items-center px-5 py-2.5 text-center"
          >
            Si, Estoy Seguro
          </button>
          <button
            type="button"
            onClick={onClose}
            className="py-2.5 px-5 ms-3 text-sm font-medium text-gray-900 focus:outline-none bg-white rounded-lg border border-gray-200 hover:bg-gray-100 hover:text-blue-700 focus:z-10 focus:ring-4 focus:ring-gray-100"
          >
            No, Cancelar
          </button>
        </div>
      </div>
    </Modal>
  );
};

export default DeleteTableModal;
