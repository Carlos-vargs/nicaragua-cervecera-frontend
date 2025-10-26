import React from 'react';

export default function Unauthorized() {
  return (
    <div className="flex flex-col items-center justify-center h-screen bg-gray-50">
      <h1 className="text-5xl font-bold text-red-600 mb-4">401 - No Autorizado</h1>
      <p className="text-lg text-gray-700 mb-2">No tienes permisos para acceder a esta sección.</p>
      <a
        href="/"
        className="mt-4 px-6 py-2 bg-blue-600 text-white rounded-lg shadow hover:bg-blue-700 transition"
      >
        Volver al inicio
      </a>
    </div>
  );
}
