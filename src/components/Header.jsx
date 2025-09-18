import { Search, ShoppingCart } from 'lucide-react';

const Header = ({ searchTerm, setSearchTerm }) => {
  return (
    <header className="bg-white/80 backdrop-blur-md border-b border-gray-100 sticky top-0 z-10">
      <div className="px-2 sm:px-4 lg:px-6 py-4">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-8">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-custom-red rounded-full flex items-center justify-center">
                <span className="text-custom-white font-bold text-lg">NC</span>
              </div>
              <span className="text-2xl font-bold text-custom-black">Nicaragua Cervecera</span>
            </div>
          </div>

          <div className="flex items-center space-x-4">
            <button className="relative p-2 text-custom-gray hover:text-custom-black transition-colors">
              <ShoppingCart className="w-6 h-6" />
              <span className="absolute -top-2 -right-2 bg-custom-red text-custom-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                0
              </span>
            </button>
          </div>
        </div>
        <div className="relative flex-1 w-full">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-custom-silver w-5 h-5" />
          <input
            type="text"
            placeholder="¿Qué estás buscando hoy?"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-custom-gold focus:border-custom-gold"
          />
        </div>
      </div>
    </header>
  );
};

export default Header;
