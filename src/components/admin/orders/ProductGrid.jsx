import { Search, Plus } from 'lucide-react';
import PropTypes from 'prop-types';

function ProductGrid({
  products,
  searchTerm,
  setSearchTerm,
  addToOrder,
  setSelectedProduct,
  setSelectedVariants,
  setVariantQuantity,
  errorBag,
}) {
  return (
    <>
      {/* Search Bar */}
      <div className="relative mb-4">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
        <input
          type="text"
          placeholder="Buscar productos..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full pl-10 pr-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-custom-gold focus:border-transparent outline-none transition-all"
        />
      </div>

      {/* Products Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 max-h-96 overflow-y-auto pr-2 rounded-lg p-2 bg-white mt-1.5">
        {products.map((product) => (
          <div
            key={product.id}
            onClick={() => {
              if (product.variants && product.variants.length > 0) {
                setSelectedProduct(product);
                setSelectedVariants(new Set());
                setVariantQuantity(1);
              } else {
                addToOrder(product, 1, []);
              }
            }}
            className="border border-slate-200 rounded-xl overflow-hidden hover:border-custom-gold hover:shadow-lg transition-all cursor-pointer bg-white group"
          >
            <div className="relative h-40 overflow-hidden bg-slate-100">
              <img
                src={product.uploads?.[0]?.url || '/placeholder-image.png'}
                alt={product.name}
                onError={(e) => {
                  e.currentTarget.src = '/placeholder-image.png';
                }}
                className="w-full h-full object-contain bg-white group-hover:scale-105 transition-transform duration-300"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
            </div>

            <div className="p-4">
              <div className="h-14">
                <h4 className="font-semibold text-slate-800 mb-1 line-clamp-1">{product.name}</h4>
                {product.description && (
                  <p className="text-xs h-8 text-slate-600 mb-2 line-clamp-2">
                    {product.description}
                  </p>
                )}
              </div>

              <div className="flex h-11 flex-col items-start justify-between my-3">
                <span className="text-xl font-bold text-custom-brown">
                  {product.currency_symbol}
                  {product.price}
                </span>
                {product.variants && product.variants.length > 0 && (
                  <span className="text-xs text-custom-brown font-medium">
                    {product.variants.length} variante{product.variants.length > 1 ? 's' : ''}{' '}
                    disponible{product.variants.length > 1 ? 's' : ''}
                  </span>
                )}
              </div>
              <button
                title="Agregar producto"
                onClick={(e) => {
                  e.stopPropagation();
                  if (product.variants && product.variants.length > 0) {
                    setSelectedProduct(product);
                    setSelectedVariants(new Set());
                    setVariantQuantity(1);
                  } else {
                    addToOrder(product, 1, []);
                  }
                }}
                className="flex cursor-pointer w-full justify-center items-center gap-1.5 px-3 py-1.5 bg-custom-gold hover:bg-custom-gold/80 text-white rounded-lg transition-colors text-sm font-medium"
              >
                <Plus size={16} />
                Agregar
              </button>
            </div>
          </div>
        ))}
      </div>
      {errorBag.products ? (
        <span className="text-sm text-red-500 block mt-2">{errorBag.products[0]}</span>
      ) : null}
    </>
  );
}

ProductGrid.propTypes = {
  products: PropTypes.arrayOf(PropTypes.object).isRequired,
  searchTerm: PropTypes.string,
  setSearchTerm: PropTypes.func.isRequired,
  addToOrder: PropTypes.func.isRequired,
  setSelectedProduct: PropTypes.func.isRequired,
  setSelectedVariants: PropTypes.func.isRequired,
  setVariantQuantity: PropTypes.func.isRequired,
  errorBag: PropTypes.object,
};

export default ProductGrid;
