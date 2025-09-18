import { useState } from 'react';
import Header from './Header';
import Sidebar from './Sidebar';
import ProductGrid from './ProductGrid';

const MainLayout = ({ isAdminAuthenticated }) => {
  const [activeSection, setActiveSection] = useState('food');
  const [searchTerm, setSearchTerm] = useState('');

  return (
    <div className="flex h-screen bg-gray-50">
      {/* <Sidebar 
        activeSection={activeSection} 
        setActiveSection={setActiveSection}
        isAdminAuthenticated={isAdminAuthenticated}
      /> */}
      <div className="flex-1 flex flex-col">
        <Header searchTerm={searchTerm} setSearchTerm={setSearchTerm} />
        <main className="flex-1 overflow-auto">
          <ProductGrid searchTerm={searchTerm} setSearchTerm={setSearchTerm} />
        </main>
      </div>
    </div>
  );
};

export default MainLayout;