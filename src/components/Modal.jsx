import { X } from 'lucide-react';
import PropTypes from 'prop-types';

const SIZE_MAP = {
  sm: 'max-w-sm',
  md: 'max-w-md',
  lg: 'max-w-lg',
  xl: 'max-w-xl',
  '2xl': 'max-w-2xl',
  '4xl': 'max-w-4xl',
  '7xl': 'max-w-7xl',
};

const Modal = ({
  open = () => {},
  onClose = () => {},
  size = 'md',
  title,
  children,
  footer,
  subtitle,
}) => {
  if (!open) return null;

  // Cierra el modal si el clic es en el overlay
  const handleOverlayClick = (e) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  return (
    <div
      className="fixed top-0 left-0 right-0 z-50 flex items-center justify-center w-full p-4 overflow-x-hidden overflow-y-auto md:inset-0 h-full max-h-full bg-black/40"
      onClick={handleOverlayClick}
    >
      <div className={`relative w-full ${SIZE_MAP[size] || SIZE_MAP.md} max-h-full`}>
        <div className="relative bg-white rounded-lg shadow-sm ">
          {/* Header */}
          <div className="flex rounded-t-lg items-center justify-between px-6 py-4 border-b border-slate-200 bg-gradient-to-r from-blue-50 to-slate-50">
            <div>
              <h2 className="text-2xl font-bold text-slate-800">{title}</h2>
              <p className="text-sm text-slate-600 mt-0.5">{subtitle}</p>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-slate-200 rounded-lg transition-colors"
              aria-label="Cerrar modal"
            >
              <X size={24} className="text-slate-600" />
            </button>
          </div>
          {/* Body */}
          <div className="p-4 md:p-5 space-y-4">{children}</div>
          {/* Footer */}
          {footer && (
            <div className="flex items-center p-4 md:p-5 border-t border-gray-200 rounded-b ">
              {footer}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
Modal.propTypes = {
  open: PropTypes.oneOfType([PropTypes.bool, PropTypes.func]),
  onClose: PropTypes.func,
  size: PropTypes.oneOf(['sm', 'md', 'lg', 'xl', '2xl', '4xl', '7xl']),
  title: PropTypes.node,
  children: PropTypes.node,
  footer: PropTypes.node,
  subtitle: PropTypes.node,
};

export default Modal;
