import { Star, Clock, MapPin, Plus } from "lucide-react";

const ProductCard = ({ product }) => {
  return (
    <div className="bg-custom-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow duration-300 group">
      <div className="relative">
        <img
          src={product.image}
          alt={product.name}
          className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300"
        />
      </div>

      <div className="p-4 flex flex-col justify-between h-56">
        <div>
          <div className="flex items-start justify-between mb-2">
            <h3 className="font-semibold text-custom-black text-lg leading-tight">
              {product.name}
            </h3>
            <div className="flex items-center space-x-1 ml-2">
              <span className="text-sm text-custom-gray">{product.price}</span>
            </div>
          </div>

          <p className="text-custom-gray text-sm mb-3 line-clamp-2">
            {product.description}
          </p>

          <div className="flex items-center justify-between mb-3">
            {product.distance && (
              <div className="flex items-center space-x-1 text-custom-gray text-sm">
                <MapPin className="w-3 h-3" />
                <span>{product.distance} mi</span>
              </div>
            )}

            <div className="text-sm text-custom-gray">{product.category}</div>
          </div>
        </div>

        <button className="bg-custom-red w-full hover:bg-red-600 text-custom-white px-4 py-2 rounded-lg text-sm font-medium transition-colors duration-200">
          Agregar
        </button>
      </div>
    </div>
  );
};

export default ProductCard;
