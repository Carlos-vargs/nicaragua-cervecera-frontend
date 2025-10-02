import { format, parseISO } from 'date-fns';
import { Edit2, Trash2, Shield, RotateCcw } from 'lucide-react';
import Avatar from '../../Avatar';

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
  const getRoleColor = (badgeColor = 'gray') => {
    return `bg-${badgeColor}-100 text-${badgeColor}-800`;
  };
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
                <td className="px-6 py-4 whitespace-nowrap">{product.name}</td>
                <td className="px-6 py-4 whitespace-nowrap">{product.description}</td>
                <td className="px-6 py-4 whitespace-nowrap">${product.price}</td>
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

export default ProductsTable;
