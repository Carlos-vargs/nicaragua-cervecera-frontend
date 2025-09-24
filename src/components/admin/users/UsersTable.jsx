import { format, parseISO } from 'date-fns';
import { Edit2, Trash2, Shield, RotateCcw } from 'lucide-react';
import Avatar from '../../Avatar';

const UsersTable = ({
  users = [],
  loading,
  error,
  onEdit = () => {},
  onDelete = () => {},
  onRestore = () => {},
}) => {
  if (loading) {
    return <div className="p-6 text-center">Cargando usuarios...</div>;
  }
  if (error) {
    return <div className="p-6 text-center text-red-500">{error}</div>;
  }
  const getRoleColor = (badgeColor = 'gray') => {
    return `bg-${badgeColor}-100 text-${badgeColor}-800`;
  };
  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-6 py-3 text-left text-xs font-medium text-custom-gray uppercase tracking-wider">
              Usuario
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-custom-gray uppercase tracking-wider">
              Rol
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-custom-gray uppercase tracking-wider">
              Estado
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-custom-gray uppercase tracking-wider">
              Creado
            </th>
            <th className="px-6 py-3 text-right text-xs font-medium text-custom-gray uppercase tracking-wider">
              Acciones
            </th>
          </tr>
        </thead>
        <tbody className="bg-custom-white divide-y divide-gray-200">
          {users.length === 0 ? (
            <tr>
              <td colSpan={5} className="px-6 py-8 text-center text-custom-gray">
                <span className="text-lg">
                  Upss!... no encontramos ningún registro con lo que buscabas.
                </span>
              </td>
            </tr>
          ) : (
            users.map((user) => (
              <tr key={user.id} className="hover:bg-gray-50">
                <td className="px-6 py-4">
                  <div className="flex items-center">
                    <Avatar name={user.name} size={40} />
                    <div className="ml-4">
                      <div className="text-sm font-medium text-custom-black">{user.name}</div>
                      <div className="text-sm text-custom-gray">{user.email}</div>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <span
                    className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getRoleColor(user.roles[0]?.color_badge)} `}
                  >
                    <Shield className="w-3 h-3 mr-1" />
                    {user.roles.map((r) => r.name).join(', ')}
                  </span>
                </td>
                <td className="px-6 py-4">
                  <span
                    className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${user.is_active ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}
                  >
                    {user.is_active ? 'Activo' : 'Inactivo'}
                  </span>
                </td>
                <td className="px-6 py-4 text-sm text-custom-gray">
                  {user.created_at ? format(parseISO(user.created_at), 'dd/MM/yyyy') : ''}
                </td>
                <td className="px-6 py-4 text-right text-sm font-medium">
                  <button
                    className="text-custom-gold cursor-pointer hover:text-custom-brown mr-4 transition-colors"
                    onClick={() => onEdit(user)}
                    title="Editar usuario"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  {user.is_active ? (
                    <button
                      className="text-custom-red cursor-pointer hover:text-red-600 transition-colors"
                      onClick={() => onDelete(user)}
                      title="Eliminar usuario"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  ) : (
                    <button
                      className="text-gray-400 cursor-pointer hover:text-gray-600 transition-colors"
                      onClick={() => onRestore && onRestore(user)}
                      title="Restaurar usuario"
                    >
                      <RotateCcw className="w-4 h-4" />
                    </button>
                  )}
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
};

export default UsersTable;
