import React from 'react';
import PropTypes from 'prop-types';

const UnderConstructionMessage = ({ title, message }) => (
  <div className="text-center py-16">
    <div className="text-gray-400 mb-4">
      <div className="w-24 h-24 mx-auto bg-gray-100 rounded-full flex items-center justify-center">
        <span className="text-2xl">🚧</span>
      </div>
    </div>
    <h3 className="text-xl font-semibold text-gray-900 mb-2">{title}</h3>
    <p className="text-gray-600">
      {message || 'Esta sección está en desarrollo. ¡Esté atento a las actualizaciones!'}
    </p>
  </div>
);

UnderConstructionMessage.propTypes = {
  title: PropTypes.string,
  message: PropTypes.string,
};

export default UnderConstructionMessage;
