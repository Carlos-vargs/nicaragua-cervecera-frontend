import { useState, useEffect } from 'react';
import RestaurantCard from './ProductCard';
import ProductCard from './ProductCard';
import { Search } from 'lucide-react';

const ProductGrid = ({ searchTerm, setSearchTerm }) => {
  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);

  useEffect(() => {
    // Mock product data
    const mockProducts = [
      {
        id: 1,
        name: 'Kute Gifts, Flowers & Event',
        rating: 5.0,
        deliveryTime: 41,
        price: '$$',
        description:
          'Merchant will fulfill on working hours. ¡Tenemos una impresionante selección de flores y arreglos para todas...',
        distance: 4.9,
        status: 'open',
        image:
          'https://images.pexels.com/photos/1395967/pexels-photo-1395967.jpeg?auto=compress&cs=tinysrgb&w=300',
        category: 'Floristería',
      },
      {
        id: 2,
        name: 'Loiza Dark',
        rating: 4.8,
        deliveryTime: 41,
        price: '$$',
        description:
          'Merchant will fulfill on working hours. Loiza Dark is Puerto Rico premier single-origin chocolate brand. It...',
        distance: 5.8,
        status: 'open',
        image:
          'https://images.pexels.com/photos/65882/chocolate-dark-coffee-confiserie-65882.jpeg?auto=compress&cs=tinysrgb&w=300',
        category: 'Chocolate',
      },
      {
        id: 3,
        name: 'Flor Studios',
        rating: 4.8,
        deliveryTime: 42,
        price: '$$',
        description: 'Merchant will fulfill on working hours. 🌺 Floristería Contemporánea',
        distance: 7.3,
        status: 'open',
        image:
          'https://images.pexels.com/photos/1231265/pexels-photo-1231265.jpeg?auto=compress&cs=tinysrgb&w=300',
        category: 'Floristería Contemporánea',
      },
      {
        id: 4,
        name: 'Sazonealo Comida Criolla',
        rating: 4.8,
        deliveryTime: 47,
        price: '$$',
        description: 'Restaurante Comida Típica Criolla',
        distance: 7.5,
        status: 'open',
        image:
          'https://images.pexels.com/photos/1279330/pexels-photo-1279330.jpeg?auto=compress&cs=tinysrgb&w=300',
        category: 'Comida Criolla',
      },
      {
        id: 5,
        name: 'Stop Cafe',
        rating: 4.8,
        deliveryTime: null,
        price: '$$',
        description: 'Calidad, Rapidez y Servicio es lo que nos hace únicos.',
        distance: null,
        status: 'schedule',
        scheduleTime: 26.2,
        image:
          'https://images.pexels.com/photos/302899/pexels-photo-302899.jpeg?auto=compress&cs=tinysrgb&w=300',
        category: 'Café',
      },
      {
        id: 6,
        name: "Denny's Bayamón",
        rating: 4.3,
        deliveryTime: null,
        price: '$$',
        description:
          "Denny's es un restaurante americano. Ofrece diversidad de platos americanos las 24 horas, los 7 días de la...",
        distance: null,
        status: 'schedule',
        scheduleTime: 28.2,
        image:
          'https://images.pexels.com/photos/958545/pexels-photo-958545.jpeg?auto=compress&cs=tinysrgb&w=300',
        category: 'Americano',
      },
      {
        id: 7,
        name: 'El Flaco Del Sabor',
        rating: 4.8,
        deliveryTime: null,
        price: '$$',
        description: 'Restaurante puertorriqueño especializado en comida criolla.',
        distance: 2.6,
        status: 'closed',
        image:
          'https://images.pexels.com/photos/1640777/pexels-photo-1640777.jpeg?auto=compress&cs=tinysrgb&w=300',
        category: 'Comida Criolla',
      },
      {
        id: 8,
        name: 'El Mañanero Inc.',
        rating: 3.3,
        deliveryTime: null,
        price: '$$',
        description: 'Desayunos y almuerzos tradicionales puertorriqueños.',
        distance: 5.1,
        status: 'closed',
        image:
          'https://images.pexels.com/photos/376464/pexels-photo-376464.jpeg?auto=compress&cs=tinysrgb&w=300',
        category: 'Desayunos',
      },
    ];

    setProducts(mockProducts);
  }, []);

  useEffect(() => {
    if (searchTerm) {
      const filtered = products.filter(
        (product) =>
          product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          product.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
          product.description.toLowerCase().includes(searchTerm.toLowerCase())
      );
      setFilteredProducts(filtered);
    } else {
      setFilteredProducts(products);
    }
  }, [searchTerm, products]);

  return (
    <div className="p-6">
      <div className="my-6">
        <h1 className="text-3xl font-bold text-custom-black mb-2">Productos</h1>
        <p className="text-custom-gray">{filteredProducts.length} opciones disponibles</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {filteredProducts.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </div>
  );
};

export default ProductGrid;
