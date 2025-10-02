import { Home, Package, Users, ShoppingCart, Table, FileText, LogOut } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
import AuthService from '../services/auth';
import Avatar from './Avatar';

const AdminSidebar = ({ onLogout }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const user = AuthService.getUser();

  const menuItems = [
    { path: '/admin', label: 'Inicio', icon: Home },
    { path: '/admin/users', label: 'Usuarios', icon: Users },
    { path: '/admin/tables', label: 'Mesas', icon: Table },
    { path: '/admin/products', label: 'Productos', icon: Package },
    { path: '/admin/orders', label: 'Ordenes', icon: ShoppingCart },
    { path: '/admin/invoices', label: 'Facturas', icon: FileText },
    // { path: '/admin/images', label: 'Imágenes', icon: Image },
  ];

  return (
    <aside className="w-64 flex flex-col justify-between bg-custom-white border-r border-gray-200">
      <div className="flex flex-col">
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center space-x-3">
            <Avatar name={user?.name} size={40} />
            <div>
              <h2 className="text-xl font-bold text-custom-black">
                {user?.name || 'Usuario Anónimo'}
              </h2>
              <p className="text-custom-gray text-sm">
                {user?.roles?.map((r) => r.name).join(', ') || 'Sin rol'}
              </p>
            </div>
          </div>
        </div>

        <nav className="flex-1 px-4 py-6 space-y-2">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;

            return (
              <button
                key={item.path}
                onClick={() => navigate(item.path)}
                className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${
                  isActive
                    ? 'bg-custom-gold text-custom-brown'
                    : 'text-custom-gray hover:bg-gray-100 hover:text-custom-black'
                }`}
              >
                <Icon
                  className={`w-5 h-5 ${isActive ? 'text-custom-brown' : 'text-custom-gray'}`}
                />
                <span className="font-medium">{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      <div className="p-4 border-t border-gray-200">
        <button
          onClick={onLogout}
          className="w-full flex items-center space-x-3 px-4 py-3 rounded-lg text-custom-red hover:bg-red-50 hover:text-red-600 transition-colors"
        >
          <LogOut className="w-5 h-5" />
          <span className="font-medium">Cerrar sesión</span>
        </button>
      </div>
    </aside>
  );
};

export default AdminSidebar;
