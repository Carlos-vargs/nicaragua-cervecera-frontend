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
  size = 'medium',
  title,
  children,
  footer,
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
      <div className={`relative w-full ${SIZE_MAP[size] || SIZE_MAP.medium} max-h-full`}>
        <div className="relative bg-white rounded-lg shadow-sm ">
          {/* Header */}
          <div className="flex items-center justify-between p-4 md:p-5 border-b rounded-t border-gray-200">
            <h3 className="text-xl font-medium text-gray-900 ">{title}</h3>
            <button
              type="button"
              onClick={onClose}
              className="text-gray-400 bg-transparent hover:bg-gray-200 hover:text-gray-900 rounded-lg text-sm w-8 h-8 ms-auto inline-flex justify-center items-center "
              aria-label="Cerrar modal"
            >
              <svg
                className="w-3 h-3"
                aria-hidden="true"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 14 14"
              >
                <path
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="m1 1 6 6m0 0 6 6M7 7l6-6M7 7l-6 6"
                />
              </svg>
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
  size: PropTypes.oneOf(['small', 'medium', 'large', 'extralarge']),
  title: PropTypes.node,
  children: PropTypes.node,
  footer: PropTypes.node,
};

export default Modal;
