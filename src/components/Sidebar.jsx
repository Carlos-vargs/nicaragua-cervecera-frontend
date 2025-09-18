import { Home, Utensils, Shield, LogIn } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const Sidebar = ({ activeSection, setActiveSection, isAdminAuthenticated }) => {
  const navigate = useNavigate();

  const menuItems = [
    { id: 'all', label: 'All', icon: Home },
    { id: 'food', label: 'Food', icon: Utensils },
  ];

  const handleAdminClick = () => {
    if (isAdminAuthenticated) {
      navigate('/admin');
    } else {
      navigate('/login');
    }
  };

  return (
    <aside className="w-20 md:w-64 bg-custom-white border-r border-gray-200 flex flex-col">
      <nav className="flex-1 px-4 py-6 space-y-2">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeSection === item.id;
          
          return (
            <button
              key={item.id}
              onClick={() => setActiveSection(item.id)}
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors group ${
                isActive 
                  ? 'bg-custom-red text-custom-white' 
                  : 'text-custom-gray hover:bg-gray-100 hover:text-custom-black'
              }`}
            >
              <Icon className={`w-5 h-5 ${isActive ? 'text-custom-white' : 'text-custom-gray group-hover:text-custom-black'}`} />
              <span className="hidden md:block font-medium">{item.label}</span>
            </button>
          );
        })}

        <div className="border-t border-gray-200 pt-4 mt-4">
          <button
            onClick={handleAdminClick}
            className="w-full flex items-center space-x-3 px-4 py-3 rounded-lg text-custom-gray hover:bg-gray-100 hover:text-custom-black transition-colors group"
          >
            <Shield className="w-5 h-5 text-custom-gray group-hover:text-custom-black" />
            <span className="hidden md:block font-medium">Admin</span>
          </button>
          
          {!isAdminAuthenticated && (
            <button
              onClick={() => navigate('/login')}
              className="w-full flex items-center space-x-3 px-4 py-3 rounded-lg text-custom-gold hover:bg-custom-gold-light hover:text-custom-brown transition-colors group mt-2"
            >
              <LogIn className="w-5 h-5 text-custom-gold group-hover:text-custom-brown" />
              <span className="hidden md:block font-medium">Login</span>
            </button>
          )}
        </div>
      </nav>
    </aside>
  );
};

export default Sidebar;