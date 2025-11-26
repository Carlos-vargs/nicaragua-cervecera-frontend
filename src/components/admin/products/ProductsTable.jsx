import { Edit2, Trash2 } from 'lucide-react';
import PropTypes from 'prop-types';

const ProductsTable = ({
  products = [],
  loading,
  error,
  onEdit = () => {},
  onDelete = () => {},
}) => {
  if (loading) {
    return <div className="p-6 text-center">Cargando productos...</div>;
  }
  if (error) {
    return <div className="p-6 text-center text-red-500">{error}</div>;
  }

  return (
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
              Producto
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
              Descripción
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
              Precio
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
              Stock
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
              Tipo
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
              Descuento
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
              Acciones
            </th>
          </tr>
        </thead>
        <tbody className="bg-custom-white divide-y divide-gray-200">
          {products.length === 0 ? (
            <tr>
              <td colSpan={7} className="px-6 py-8 text-center text-custom-gray">
                <span className="text-lg">
                  Upss!... no encontramos ningún registro con lo que buscabas.
                </span>
              </td>
            </tr>
          ) : (
            products.map((product) => (
              <tr key={product.id}>
                <td className="px-6 py-4 whitespace-nowrap">
                  <img
                    src={product.uploads[0]?.url || '/placeholder-image.png'}
                    alt={product.uploads[0]?.name || 'Imagen del producto'}
                    className="inline-block w-10 h-10 mr-2"
                  />
                  {product.name}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">{product.description}</td>
                <td className="px-6 py-4 whitespace-nowrap">
                  {product.currency_symbol}
                  {product.price}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">{product.stock}</td>
                <td className="px-6 py-4 whitespace-nowrap">{product.type}</td>
                <td className="px-6 py-4 whitespace-nowrap">
                  {product.discount_type && product.discount_value != null
                    ? `${product.discount_type === 'fixed' ? 'C$ ' : ''}${product.discount_value}${product.discount_type === 'percentage' ? '%' : ''}`
                    : '—'}
                </td>
                <td className="px-6 py-4 text-right text-sm font-medium ">
                  <div className="flex items-center">
                    <button
                      className="text-custom-gold cursor-pointer hover:text-custom-brown mr-4 transition-colors"
                      onClick={() => onEdit(product)}
                      title="Editar producto"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      className="text-custom-red cursor-pointer hover:text-red-600 transition-colors"
                      onClick={() => onDelete(product)}
                      title="Eliminar producto"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
};
ProductsTable.propTypes = {
  products: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
      name: PropTypes.string,
      description: PropTypes.string,
      price: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
      stock: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
      type: PropTypes.string,
      discount_type: PropTypes.string,
      discount_value: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    })
  ),
  loading: PropTypes.bool,
  error: PropTypes.oneOfType([PropTypes.string, PropTypes.object]),
  onEdit: PropTypes.func,
  onDelete: PropTypes.func,
};

export default ProductsTable;
