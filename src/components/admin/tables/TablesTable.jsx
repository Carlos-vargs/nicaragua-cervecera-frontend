
import { Edit2, Trash2 } from 'lucide-react';

const TablesTable = ({ tables = [], loading, error, onEdit, onDelete }) => {
  if (loading) {
    return <div className="p-6 text-center">Cargando mesas...</div>;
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
            <th className="px-6 py-3 text-left text-xs font-medium text-custom-gray uppercase tracking-wider">Código de mesa</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-custom-gray uppercase tracking-wider">Estado</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-custom-gray uppercase tracking-wider">Creado</th>
            <th className="px-6 py-3 text-right text-xs font-medium text-custom-gray uppercase tracking-wider">Acciones</th>
          </tr>
        </thead>
        <tbody className="bg-custom-white divide-y divide-gray-200">
          {tables.length === 0 ? (
            <tr>
              <td colSpan={5} className="px-6 py-8 text-center text-custom-gray">
                <span className="text-lg">Upss!... no encontramos ningún registro con lo que buscabas.</span>
              </td>
            </tr>
          ) : (
            tables.map((table) => (
              <tr key={table.id} className="hover:bg-gray-50">
                <td className="px-6 py-4 text-sm font-medium text-custom-black">{table.id}</td>
                <td className="px-6 py-4">
                  <div>
                    <div className="text-sm font-medium text-custom-black">{table.code || table.number}</div>
                    {table.description && (
                      <div className="text-sm text-custom-gray">{table.description}</div>
                    )}
                  </div>
                </td>
                <td className="px-6 py-4">
                  <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                    (table.state === 'Disponible' || table.state === 'active')
                      ? 'bg-green-100 text-green-800'
                      : (table.state === 'Ocupada' || table.state === 'inactive')
                      ? 'bg-red-100 text-red-800'
                      : (table.state === 'Reservada')
                      ? 'bg-blue-100 text-blue-800'
                      : 'bg-gray-100 text-gray-800'
                  }`}>
                    {table.state || table.status || '-'}
                  </span>
                </td>
                <td className="px-6 py-4 text-sm text-custom-gray">
                  {table.created_at ? new Date(table.created_at).toLocaleDateString('es-ES') : '-'}
                </td>
                <td className="px-6 py-4 text-right text-sm font-medium">
                  <button
                    onClick={() => onEdit(table)}
                    className="text-custom-gold hover:text-custom-brown mr-4 transition-colors"
                    title="Editar mesa"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => onDelete(table)}
                    className="text-custom-red hover:text-red-600 transition-colors"
                    title="Eliminar mesa"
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

export default TablesTable;
