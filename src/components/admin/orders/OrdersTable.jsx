import { Edit2, Trash2 } from 'lucide-react';

function getStatusBadge(order) {
  const status = order.status;
  if (status === 'Facturado') return 'bg-green-100 text-green-800';
  if (status === 'Pendiente') return 'bg-yellow-100 text-yellow-800';
  if (status === 'Cancelado') return 'bg-red-100 text-red-800';
  return 'bg-gray-100 text-gray-800';
}

const OrdersTable = ({ orders = [], loading, error, onEdit, onDelete }) => {
  if (loading) {
    return <div className="p-6 text-center">Cargando órdenes...</div>;
  }
  if (error) {
    return <div className="p-6 text-center text-red-500">{error}</div>;
  }
  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-6 py-3 text-left text-xs font-medium text-custom-gray uppercase tracking-wider">ID</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-custom-gray uppercase tracking-wider">Usuario</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-custom-gray uppercase tracking-wider">Mesa</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-custom-gray uppercase tracking-wider">Estado</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-custom-gray uppercase tracking-wider">Notas</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-custom-gray uppercase tracking-wider">Creado</th>
            <th className="px-6 py-3 text-right text-xs font-medium text-custom-gray uppercase tracking-wider">Acciones</th>
          </tr>
        </thead>
        <tbody className="bg-custom-white divide-y divide-gray-200">
          {orders.length === 0 ? (
            <tr>
              <td colSpan={7} className="px-6 py-8 text-center text-custom-gray">
                <span className="text-lg">Upss!... no encontramos ningún registro con lo que buscabas.</span>
              </td>
            </tr>
          ) : (
            orders.map((order) => (
              <tr key={order.id} className="hover:bg-gray-50">
                <td className="px-6 py-4 text-sm font-medium text-custom-black">{order.id}</td>
                <td className="px-6 py-4">
                  <div className="text-sm font-medium text-custom-black">{order.user?.name || '-'}</div>
                </td>
                <td className="px-6 py-4">
                  <div className="text-sm font-medium text-custom-black">
                    {typeof order.table?.code === 'string' && order.table.code.trim() !== '' ? order.table.code : 'Sin mesa'}
                  </div>
                </td>
                <td className="px-6 py-4">
                  <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getStatusBadge(order)}`}>
                    {order.status || '-'}
                  </span>
                </td>
                <td className="px-6 py-4 text-sm text-custom-gray">
                  {order.notes || '-'}
                </td>
                <td className="px-6 py-4 text-sm text-custom-gray">
                  {order.created_at ? new Date(order.created_at).toLocaleDateString('es-ES') : '-'}
                </td>
                <td className="px-6 py-4 text-right text-sm font-medium">
                  <button
                    onClick={() => onEdit(order)}
                    className="text-custom-gold hover:text-custom-brown mr-4 transition-colors"
                    title="Editar orden"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => onDelete(order)}
                    className="text-custom-red hover:text-red-600 transition-colors"
                    title="Eliminar orden"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
};

export default OrdersTable;
