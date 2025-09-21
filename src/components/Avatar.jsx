import React from 'react';

// Paleta de colores personalizada
const COLORS = [
  'bg-custom-red',
  'bg-custom-gold',
  'bg-custom-brown',
  'bg-custom-gray',
];

// Genera un color random de la paleta
function getRandomColor(name) {
  if (!name) return COLORS[0];
  // Usa un hash simple del nombre para que el color sea consistente
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  const idx = Math.abs(hash) % COLORS.length;
  return COLORS[idx];
}

// Obtiene las iniciales del nombre
function getInitials(name) {
  if (!name) return 'U';
  const parts = name.trim().split(' ');
  if (parts.length === 1) return parts[0][0].toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

const Avatar = ({ name, size = 40 }) => {
  const colorClass = getRandomColor(name);
  const initials = getInitials(name);
  const style = { width: size, height: size };

  return (
    <div
      className={`rounded-full flex items-center justify-center font-bold text-lg text-custom-white ${colorClass}`}
      style={style}
    >
      <span>{initials}</span>
    </div>
  );
};

export default Avatar;
