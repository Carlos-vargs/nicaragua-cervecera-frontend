import React from 'react';
import Modal from '../../Modal';

const FeedbackModal = ({ open, onClose, message, type = 'success' }) => {
  return (
    <Modal open={open} onClose={onClose} title={type === 'success' ? '¡Éxito!' : 'Error'} size="small">
      <div className={`text-center py-4 ${type === 'success' ? 'text-green-600' : 'text-red-600'}`}>
        <p className="text-lg font-semibold">{message}</p>
      </div>
      <div className="flex justify-center mt-4">
        <button onClick={onClose} className="px-4 py-2 rounded bg-custom-gold text-custom-brown">Aceptar</button>
      </div>
    </Modal>
  );
};

export default FeedbackModal;
