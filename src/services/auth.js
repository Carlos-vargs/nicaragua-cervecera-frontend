const TOKEN_KEY = 'access_token';
const USER_KEY = 'user';
const TOKEN_TYPE = 'token_type';

const AuthService = {
  // Guarda token y usuario en localStorage
  saveAuthData: ({ access_token, user, token_type }) => {
    localStorage.setItem(TOKEN_KEY, access_token);
    localStorage.setItem(USER_KEY, JSON.stringify(user));
    localStorage.setItem(TOKEN_TYPE, token_type);
  },

  // Obtiene el token del localStorage
  getToken: () => {
    return localStorage.getItem(TOKEN_KEY);
  },

  // Obtiene el tipo de token del localStorage
  getTokenType: () => {
    return localStorage.getItem(TOKEN_TYPE);
  },

  // Obtiene el usuario del localStorage
  getUser: () => {
    const user = localStorage.getItem(USER_KEY);
    return user ? JSON.parse(user) : null;
  },

  // Limpia los datos de autenticación
  clearAuthData: () => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
  },

  // Verifica si el usuario está autenticado
  isAuthenticated: () => {
    return !!localStorage.getItem(TOKEN_KEY);
  },

  // Verifica si el usuario tiene rol de admin
  isAdmin: () => {
    const user = AuthService.getUser();

    return Array.isArray(user?.roles) && user.roles.some((r) => r.name === 'Administrador');
  },

  isWaiter: () => {
    const user = AuthService.getUser();

    return Array.isArray(user?.roles) && user.roles.some((r) => r.name === 'Mesero');
  },

  // Verifica si el usuario tiene un permiso específico
  hasPermission: (permission) => {
    const user = AuthService.getUser();
    return user?.permissions?.includes(permission);
  },
};

export default AuthService;
