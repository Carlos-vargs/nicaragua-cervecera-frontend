import { useState, useEffect } from 'react';
import api from '../services/axios';
import AuthService from '../services/auth';
import { useNavigate } from 'react-router-dom';
import { User, Lock, LogIn, Eye, EyeOff } from 'lucide-react';
import Logo from './Logo';

const LoginForm = ({ onLogin, isAuthenticated }) => {
  const [credentials, setCredentials] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const response = await api.post('/login', {
        email: credentials.email,
        password: credentials.password,
      });
      AuthService.saveAuthData(response.data);

      if (onLogin) onLogin(response.data.user);

      navigate('/admin');
    } catch (err) {
      console.error(err);
      setError('Credenciales inválidas o error de servidor.');
    }
  };

  // Redirect if already authenticated, but do it in an effect to avoid setState in render
  useEffect(() => {
    if (isAuthenticated) {
      navigate('/admin');
    }
  }, [isAuthenticated, navigate]);

  if (isAuthenticated) {
    return null;
  }

  return (
    <div className="bg-[url('/login-banner.png')] bg-repeat-x bg-cover xl:bg-contain bg-center min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div>
          <div className="flex justify-center">
            <div className="rounded-full size-44 p-2.5 bg-custom-red flex items-center justify-center">
              <Logo size={24} />
            </div>
          </div>
          <h2 className="mt-6 text-center text-3xl font-extrabold text-white">Inicio de sesión</h2>
          <p className="mt-2 text-center text-sm text-white">
            Inicia sesión para acceder al panel de administración
          </p>
        </div>

        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          {error && (
            <div className="flex justify-center mb-2">
              <span className="bg-red-500 text-white text-xs font-semibold px-4 py-2 rounded-full shadow">
                No pudimos iniciar sesión. Por favor, revisa tus datos.
              </span>
            </div>
          )}

          <div className="space-y-4">
            <div>
              <label htmlFor="email" className="sr-only">
                Correo electrónico
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <User className="h-5 w-5 text-custom-gray" />
                </div>
                <input
                  id="email"
                  name="email"
                  type="email"
                  inputMode="email"
                  required
                  className="block w-full bg-white pl-10 pr-3 py-3 border border-gray-300 placeholder-custom-gray text-custom-black rounded-lg focus:outline-none focus:ring-2 focus:ring-custom-gold focus:border-custom-gold"
                  placeholder="Correo electrónico"
                  value={credentials.email}
                  onChange={(e) => setCredentials({ ...credentials, email: e.target.value })}
                />
              </div>
            </div>

            <div>
              <label htmlFor="password" className="sr-only">
                Contraseña
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Lock className="h-5 w-5 text-custom-gray" />
                </div>
                <input
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  inputMode="text"
                  autoComplete="current-password"
                  required
                  className="block w-full bg-white pl-10 pr-10 py-3 border border-gray-300 placeholder-custom-gray text-custom-black rounded-lg focus:outline-none focus:ring-2 focus:ring-custom-gold focus:border-custom-gold"
                  placeholder="Contraseña"
                  value={credentials.password}
                  onChange={(e) => setCredentials({ ...credentials, password: e.target.value })}
                />
                <button
                  type="button"
                  tabIndex={-1}
                  title="Cambiar visibilidad de la contraseña"
                  className="absolute cursor-pointer inset-y-0 right-0 pr-3 flex items-center text-custom-gray focus:outline-none"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                >
                  {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
              </div>
            </div>
          </div>

          <div>
            <button
              type="submit"
              className="group relative w-full flex justify-center py-3 px-4 border border-transparent text-sm font-medium rounded-lg text-custom-white bg-custom-red hover:bg-red-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-custom-red transition-colors duration-200"
            >
              <span className="absolute left-0 inset-y-0 flex items-center pl-3">
                <LogIn className="h-5 w-5 text-red-300 group-hover:text-red-200" />
              </span>
              Iniciar sesión
            </button>
          </div>

          {/* Puedes eliminar este mensaje de demo si ya no es necesario */}
        </form>
      </div>
    </div>
  );
};

export default LoginForm;
