import { useState } from 'react';
import { Plus, Trash2, Search, Upload, Image as ImageIcon } from 'lucide-react';

const ImagesManager = () => {
  const [images, setImages] = useState([
    {
      id: 1,
      name: 'criolla-special.jpg',
      type: 'product',
      size: '245 KB',
      uploadDate: '2024-01-15',
      url: 'https://images.pexels.com/photos/1279330/pexels-photo-1279330.jpeg?auto=compress&cs=tinysrgb&w=300'
    },
    {
      id: 2,
      name: 'chocolate-cake.jpg',
      type: 'product',
      size: '189 KB',
      uploadDate: '2024-01-14',
      url: 'https://images.pexels.com/photos/65882/chocolate-dark-coffee-confiserie-65882.jpeg?auto=compress&cs=tinysrgb&w=300'
    },
    {
      id: 3,
      name: 'restaurant-interior.jpg',
      type: 'restaurant',
      size: '432 KB',
      uploadDate: '2024-01-13',
      url: 'https://images.pexels.com/photos/302899/pexels-photo-302899.jpeg?auto=compress&cs=tinysrgb&w=300'
    },
    {
      id: 4,
      name: 'coffee-blend.jpg',
      type: 'product',
      size: '156 KB',
      uploadDate: '2024-01-12',
      url: 'https://images.pexels.com/photos/376464/pexels-photo-376464.jpeg?auto=compress&cs=tinysrgb&w=300'
    }
  ]);

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedType, setSelectedType] = useState('all');

  const filteredImages = images.filter(image => {
    const matchesSearch = image.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = selectedType === 'all' || image.type === selectedType;
    return matchesSearch && matchesType;
  });

  const getTypeColor = (type) => {
    switch (type) {
      case 'product':
        return 'bg-blue-100 text-blue-800';
      case 'restaurant':
        return 'bg-green-100 text-green-800';
      case 'logo':
        return 'bg-purple-100 text-purple-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold text-custom-black">Images Management</h2>
          <p className="text-custom-gray">Manage product and restaurant images</p>
        </div>
        <button className="bg-custom-gold hover:bg-custom-gold-light text-custom-brown px-4 py-2 rounded-lg font-medium flex items-center space-x-2 transition-colors">
          <Plus className="w-4 h-4" />
          <span>Upload Image</span>
        </button>
      </div>

      <div className="bg-custom-white rounded-lg shadow-md">
        <div className="p-6 border-b border-gray-200">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0">
            <div className="relative max-w-md">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-custom-gray w-5 h-5" />
              <input
                type="text"
                placeholder="Search images..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-custom-gold"
              />
            </div>
            
            <select
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-custom-gold"
            >
              <option value="all">All Types</option>
              <option value="product">Product Images</option>
              <option value="restaurant">Restaurant Images</option>
              <option value="logo">Logos</option>
            </select>
          </div>
        </div>

        <div className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredImages.map((image) => (
              <div key={image.id} className="bg-gray-50 rounded-lg overflow-hidden shadow-sm hover:shadow-md transition-shadow">
                <div className="aspect-w-16 aspect-h-9 bg-gray-200">
                  <img
                    src={image.url}
                    alt={image.name}
                    className="w-full h-48 object-cover"
                  />
                </div>
                
                <div className="p-4">
                  <div className="flex items-start justify-between mb-2">
                    <h3 className="text-sm font-medium text-custom-black truncate pr-2">
                      {image.name}
                    </h3>
                    <button className="text-custom-red hover:text-red-600 transition-colors flex-shrink-0">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getTypeColor(image.type)}`}>
                      {image.type}
                    </span>
                    <div className="text-xs text-custom-gray">
                      {image.size}
                    </div>
                  </div>
                  
                  <div className="text-xs text-custom-gray mt-2">
                    Uploaded: {image.uploadDate}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {filteredImages.length === 0 && (
            <div className="text-center py-12">
              <ImageIcon className="w-12 h-12 text-custom-gray mx-auto mb-4" />
              <h3 className="text-lg font-medium text-custom-black mb-2">No images found</h3>
              <p className="text-custom-gray">Try adjusting your search or upload new images.</p>
            </div>
          )}
        </div>
      </div>

      {/* Upload Area */}
      <div className="bg-custom-white rounded-lg shadow-md p-6">
        <h3 className="text-lg font-semibold text-custom-black mb-4">Upload New Images</h3>
        <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-custom-gold transition-colors">
          <Upload className="w-12 h-12 text-custom-gray mx-auto mb-4" />
          <h4 className="text-lg font-medium text-custom-black mb-2">Drop images here</h4>
          <p className="text-custom-gray mb-4">or click to browse files</p>
          <button className="bg-custom-gold hover:bg-custom-gold-light text-custom-brown px-6 py-2 rounded-lg font-medium transition-colors">
            Choose Files
          </button>
          <p className="text-xs text-custom-gray mt-2">
            Supported formats: JPG, PNG, WebP (max 5MB)
          </p>
        </div>
      </div>
    </div>
  );
};

export default ImagesManager;