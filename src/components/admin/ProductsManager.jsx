import { useState } from 'react';
import { Plus, Edit2, Trash2, Search } from 'lucide-react';

const ProductsManager = () => {
  const [products, setProducts] = useState([
    {
      id: 1,
      name: 'Criolla Special',
      category: 'Main Course',
      price: 15.99,
      status: 'active',
      restaurant: 'Sazonealo',
      description: 'Traditional Puerto Rican dish'
    },
    {
      id: 2,
      name: 'Chocolate Cake',
      category: 'Dessert',
      price: 8.50,
      status: 'active',
      restaurant: 'Loiza Dark',
      description: 'Rich dark chocolate cake'
    },
    {
      id: 3,
      name: 'Coffee Blend',
      category: 'Beverage',
      price: 4.25,
      status: 'inactive',
      restaurant: 'Stop Cafe',
      description: 'Premium coffee blend'
    }
  ]);

  const [showAddForm, setShowAddForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [newProduct, setNewProduct] = useState({
    name: '',
    category: '',
    price: '',
    status: 'active',
    restaurant: '',
    description: ''
  });

  const handleAddProduct = (e) => {
    e.preventDefault();
    const product = {
      id: Date.now(),
      ...newProduct,
      price: parseFloat(newProduct.price)
    };
    setProducts([...products, product]);
    setNewProduct({
      name: '',
      category: '',
      price: '',
      status: 'active',
      restaurant: '',
      description: ''
    });
    setShowAddForm(false);
  };

  const handleEditProduct = (product) => {
    setEditingProduct(product.id);
    setNewProduct({
      name: product.name,
      category: product.category,
      price: product.price.toString(),
      status: product.status,
      restaurant: product.restaurant,
      description: product.description
    });
  };

  const handleUpdateProduct = (e) => {
    e.preventDefault();
    setProducts(products.map(product =>
      product.id === editingProduct
        ? { ...product, ...newProduct, price: parseFloat(newProduct.price) }
        : product
    ));
    setEditingProduct(null);
    setNewProduct({
      name: '',
      category: '',
      price: '',
      status: 'active',
      restaurant: '',
      description: ''
    });
  };

  const handleDeleteProduct = (id) => {
    if (confirm('Are you sure you want to delete this product?')) {
      setProducts(products.filter(product => product.id !== id));
    }
  };

  const filteredProducts = products.filter(product =>
    product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    product.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
    product.restaurant.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold text-custom-black">Products Management</h2>
          <p className="text-custom-gray">Manage your restaurant products</p>
        </div>
        <button
          onClick={() => setShowAddForm(true)}
          className="bg-custom-gold hover:bg-custom-gold-light text-custom-brown px-4 py-2 rounded-lg font-medium flex items-center space-x-2 transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span>Add Product</span>
        </button>
      </div>

      <div className="bg-custom-white rounded-lg shadow-md">
        <div className="p-6 border-b border-gray-200">
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-custom-gray w-5 h-5" />
            <input
              type="text"
              placeholder="Search products..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-custom-gold"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-custom-gray uppercase tracking-wider">
                  Product
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-custom-gray uppercase tracking-wider">
                  Category
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-custom-gray uppercase tracking-wider">
                  Price
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-custom-gray uppercase tracking-wider">
                  Restaurant
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-custom-gray uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-custom-gray uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-custom-white divide-y divide-gray-200">
              {filteredProducts.map((product) => (
                <tr key={product.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <div>
                      <div className="text-sm font-medium text-custom-black">{product.name}</div>
                      <div className="text-sm text-custom-gray">{product.description}</div>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-custom-gray">{product.category}</td>
                  <td className="px-6 py-4 text-sm font-medium text-custom-black">${product.price}</td>
                  <td className="px-6 py-4 text-sm text-custom-gray">{product.restaurant}</td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                      product.status === 'active' 
                        ? 'bg-green-100 text-green-800' 
                        : 'bg-red-100 text-red-800'
                    }`}>
                      {product.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right text-sm font-medium">
                    <button
                      onClick={() => handleEditProduct(product)}
                      className="text-custom-gold hover:text-custom-brown mr-4 transition-colors"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDeleteProduct(product.id)}
                      className="text-custom-red hover:text-red-600 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add/Edit Product Modal */}
      {(showAddForm || editingProduct) && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-custom-white rounded-lg p-6 w-full max-w-md">
            <h3 className="text-lg font-semibold text-custom-black mb-4">
              {editingProduct ? 'Edit Product' : 'Add New Product'}
            </h3>
            
            <form onSubmit={editingProduct ? handleUpdateProduct : handleAddProduct}>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-custom-black mb-1">Name</label>
                  <input
                    type="text"
                    required
                    value={newProduct.name}
                    onChange={(e) => setNewProduct({...newProduct, name: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-custom-gold"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-custom-black mb-1">Category</label>
                  <select
                    required
                    value={newProduct.category}
                    onChange={(e) => setNewProduct({...newProduct, category: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-custom-gold"
                  >
                    <option value="">Select Category</option>
                    <option value="Main Course">Main Course</option>
                    <option value="Dessert">Dessert</option>
                    <option value="Beverage">Beverage</option>
                    <option value="Appetizer">Appetizer</option>
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-custom-black mb-1">Price</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={newProduct.price}
                    onChange={(e) => setNewProduct({...newProduct, price: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-custom-gold"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-custom-black mb-1">Restaurant</label>
                  <input
                    type="text"
                    required
                    value={newProduct.restaurant}
                    onChange={(e) => setNewProduct({...newProduct, restaurant: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-custom-gold"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-custom-black mb-1">Description</label>
                  <textarea
                    required
                    value={newProduct.description}
                    onChange={(e) => setNewProduct({...newProduct, description: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-custom-gold"
                    rows="3"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-custom-black mb-1">Status</label>
                  <select
                    value={newProduct.status}
                    onChange={(e) => setNewProduct({...newProduct, status: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-custom-gold"
                  >
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                  </select>
                </div>
              </div>
              
              <div className="flex space-x-3 mt-6">
                <button
                  type="submit"
                  className="flex-1 bg-custom-gold hover:bg-custom-gold-light text-custom-brown py-2 px-4 rounded-lg font-medium transition-colors"
                >
                  {editingProduct ? 'Update' : 'Add'} Product
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowAddForm(false);
                    setEditingProduct(null);
                    setNewProduct({
                      name: '',
                      category: '',
                      price: '',
                      status: 'active',
                      restaurant: '',
                      description: ''
                    });
                  }}
                  className="flex-1 bg-gray-200 hover:bg-gray-300 text-custom-black py-2 px-4 rounded-lg font-medium transition-colors"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProductsManager;