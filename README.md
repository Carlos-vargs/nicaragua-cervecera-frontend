<p align="center">
    <img src="src/assets/logo.png" width="250" alt="Nicaragua Cervecera Logo">
</p>

<p align="center">
<img src="https://img.shields.io/badge/node-21.1.0-339933?logo=node.js&logoColor=white" alt="Node.js">
  <img src="https://img.shields.io/badge/npm-10.2.0-CB3837?logo=npm&logoColor=white" alt="NPM">
  <img src="https://img.shields.io/badge/react-18.3.1-61DAFB?logo=react&logoColor=black" alt="React">
  <img src="https://img.shields.io/badge/tailwindcss-latest-06B6D4?logo=tailwindcss&logoColor=white" alt="TailwindCSS">
</p>

# Nicaragua Cervecera Frontend

Este es el **frontend** del proyecto de **automatización de atención al cliente** para el bar y restaurante **Nicaragua Cervecera**.  
El sistema está diseñado para mejorar la experiencia de los clientes al facilitar la gestión de pedidos, la visualización del menú y la interacción con el personal de manera rápida y eficiente.

### Tecnologías principales

- [React](https://react.dev/) + [Vite](https://vitejs.dev/) ⚡
- [TailwindCSS](https://tailwindcss.com/) 🎨
- [Axios](https://axios-http.com/) para comunicación con la API
- [React Router](https://reactrouter.com/) para la navegación
- [ESLint](https://eslint.org/) + [Prettier](https://prettier.io/) para buenas prácticas

## Pasos de instalación

1. Clonar el repositorio:

```bash
   git clone https://github.com/Carlos-vargs/nicaragua-cervecera-frontend
```

2. (Opcional pero recomendado) Usar nvm para gestionar Node.js
   Verifica que tienes nvm instalado: https://github.com/nvm-sh/nvm
   Si lo tienes, ejecuta:

```bash
  nvm use
```

Esto cargará automáticamente la versión de Node definida en el archivo .nvmrc del proyecto.

3. Nos ubicamos dentro del repositorio con el siguiente comando:

```bash
   cd nicaragua-cervecera-frontend
```

4. Instalar dependencias

```bash
  npm install
```

5. Configurar variables de entorno
   Copiar el archivo .env.example y renombrarlo como .env

Configurar la URL del backend/API en:

```bash
 VITE_API_URL=http://nicaragua-cervecera-api.test/api/
```

6. Levantar el servidor local

```bash
npm run dev
```

7. Abrir en el navegador:

```bash
http://localhost:5173
```

# Funcionalidades principales del frontend

📋 Visualización de menú interactivo con categorías y productos.

🛒 Gestión de pedidos (añadir, modificar, eliminar ítems).

👤 Autenticación de usuarios (login y registro con soporte de Sanctum).

🔔 Notificaciones en tiempo real sobre el estado del pedido.

📊 Panel de control básico para el personal (seguimiento de órdenes).

# Ejemplo de uso básico / Flujo de navegación

1. El cliente ingresa al sistema y visualiza el menú disponible.
2. Selecciona los productos deseados y los añade al carrito.
3. Confirma su pedido y lo envía al sistema.
4. El frontend muestra el estado del pedido en tiempo real (ej. en preparación, listo).
5. El cliente recibe notificación cuando el pedido está completado.
