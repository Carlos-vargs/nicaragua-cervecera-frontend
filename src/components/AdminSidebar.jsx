import { 
  Home, 
  Package, 
  Users, 
  ShoppingCart, 
  Table, 
  FileText, 
  Image, 
  LogOut 
} from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';

const AdminSidebar = ({ onLogout }) => {
  const navigate = useNavigate();
  const location = useLocation();

  const menuItems = [
    { path: '/admin', label: 'Overview', icon: Home },
    { path: '/admin/products', label: 'Products', icon: Package },
    { path: '/admin/users', label: 'Users', icon: Users },
    { path: '/admin/orders', label: 'Orders', icon: ShoppingCart },
    { path: '/admin/tables', label: 'Tables', icon: Table },
    { path: '/admin/invoices', label: 'Invoices', icon: FileText },
    { path: '/admin/images', label: 'Images', icon: Image },
  ];

  return (
    <aside className="w-64 bg-custom-white border-r border-gray-200">
      <div className="p-6 border-b border-gray-200">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-custom-red rounded-full flex items-center justify-center">
            <span className="text-custom-white font-bold text-lg">U</span>
          </div>
          <div>
            <h2 className="text-xl font-bold text-custom-black">Admin Panel</h2>
            <p className="text-custom-gray text-sm">Restaurant Management</p>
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
              <Icon className={`w-5 h-5 ${isActive ? 'text-custom-brown' : 'text-custom-gray'}`} />
              <span className="font-medium">{item.label}</span>
            </button>
          );
        })}
      </nav>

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