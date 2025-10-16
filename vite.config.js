import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  // Permitir acceso desde cualquier host tanto en desarrollo como en preview
  server: {
    host: true, // escucha en 0.0.0.0
    allowedHosts: true, // desactiva la verificación de host: permite cualquiera
  },
  preview: {
    host: true,
    allowedHosts: true,
  },
});
