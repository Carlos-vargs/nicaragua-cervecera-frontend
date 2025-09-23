import React from 'react';
import { CircleAlert } from 'lucide-react';
import Modal from '../../Modal';

const DeleteUserModal = ({ open, onClose, user, onDelete }) => {
  return (
    <Modal open={open} onClose={onClose} title="Eliminar usuario" size="small">
      <div className="space-y-4">
        <div className="p-4 md:p-5 text-center">
          <CircleAlert className="mx-auto mb-4 text-gray-400 w-12 h-12 dark:text-gray-200" />
          <h3 className="mb-5 text-lg font-normal text-gray-500 dark:text-gray-400">
            ¿Estás seguro que deseas eliminar al usuario{' '}
            <span className="font-bold">{user?.name || 'desconocido'}</span>?
          </h3>
        </div>
        <div className="flex justify-end space-x-2">
          <button
            type="button"
            onClick={() => onDelete && onDelete(user)}
            className="text-white bg-red-600 hover:bg-red-800 focus:ring-4 focus:outline-none focus:ring-red-300 dark:focus:ring-red-800 font-medium rounded-lg text-sm inline-flex items-center px-5 py-2.5 text-center"
          >
            Si, Estoy Seguro
          </button>
          <button
            type="button"
            onClick={onClose}
            className="py-2.5 px-5 ms-3 text-sm font-medium text-gray-900 focus:outline-none bg-white rounded-lg border border-gray-200 hover:bg-gray-100 hover:text-blue-700 focus:z-10 focus:ring-4 focus:ring-gray-100 dark:focus:ring-gray-700 dark:bg-gray-800 dark:text-gray-400 dark:border-gray-600 dark:hover:text-white dark:hover:bg-gray-700"
          >
            No, Cancelar
          </button>
        </div>
      </div>
    </Modal>
  );
};

export default DeleteUserModal;
