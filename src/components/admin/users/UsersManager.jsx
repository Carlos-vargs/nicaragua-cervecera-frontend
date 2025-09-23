import { useState, useEffect, useCallback } from 'react';
import { toast } from 'react-toastify';
import { format, parseISO } from 'date-fns';
import { Plus, Edit2, Trash2, Search, Shield } from 'lucide-react';
import axiosClient from '../../../services/axios';
import { useDebounce } from 'use-debounce';
import Avatar from '../../Avatar';

import EditUserModal from './EditUserModal';
import DeleteUserModal from './DeleteUserModal';

const UsersTable = ({ users = [], loading, error, onEdit, onDelete }) => {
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
                    className="text-custom-gold hover:text-custom-brown mr-4 transition-colors"
                    onClick={() => onEdit(user)}
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button
                    className="text-custom-red hover:text-red-600 transition-colors"
                    onClick={() => onDelete(user)}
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

const UsersManager = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearchTerm] = useDebounce(searchTerm, 500);

  // Estado para modales y usuario seleccionado
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);

  /**
   * Función para obtener la lista de usuarios.
   * @returns {Promise<void>}
   */
  const getUsers = useCallback(async () => {
    try {
      setLoading(true);
      const params = debouncedSearchTerm ? { search: debouncedSearchTerm } : {};
      const {
        data: { data: payload },
      } = await axiosClient.get('/users', { params });
      setUsers(payload || []);
      setError(null);
    } catch (err) {
      console.error(err);
      setError('Error fetching users');
    } finally {
      setLoading(false);
    }
  }, [debouncedSearchTerm]);

  useEffect(() => {
    getUsers();
  }, [debouncedSearchTerm, getUsers]);

  // Handlers para abrir/cerrar modales
  const handleEdit = (user) => {
    setSelectedUser(user);
    setEditModalOpen(true);
  };
  const handleDelete = (user) => {
    setSelectedUser(user);
    setDeleteModalOpen(true);
  };
  const handleCloseEdit = () => {
    setEditModalOpen(false);
    setSelectedUser(null);
  };
  const handleCloseDelete = () => {
    setDeleteModalOpen(false);
    setSelectedUser(null);
  };

  // Placeholder para guardar y eliminar
  const handleSaveUser = () => {
    // Aquí lógica para guardar cambios
    handleCloseEdit();
  };

  const handleDeleteUser = async () => {
    if (!selectedUser) return;
    await toast.promise(
      (async () => {
        await axiosClient.delete(`/users/${selectedUser.id}`);
        await getUsers();
      })(),
      {
        pending: 'Eliminando usuario...',
        success: 'Usuario eliminado correctamente',
        error: 'Error eliminando usuario',
      }
    );
    handleCloseDelete();
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold text-custom-black">Gestión de Usuarios</h2>
          <p className="text-custom-gray">Gestiona los usuarios del sistema y sus roles</p>
        </div>
        <button className="bg-custom-gold hover:bg-custom-gold-light text-custom-brown px-4 py-2 rounded-lg font-medium flex items-center space-x-2 transition-colors">
          <Plus className="w-4 h-4" />
          <span>Añadir Usuario</span>
        </button>
      </div>

      <div className="bg-custom-white rounded-lg shadow-md">
        <div className="p-6 border-b border-gray-200">
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-custom-gray w-5 h-5" />
            <input
              type="text"
              placeholder="Buscar usuarios..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-custom-gold"
            />
          </div>
        </div>
        <UsersTable
          users={users}
          loading={loading}
          error={error}
          onEdit={handleEdit}
          onDelete={handleDelete}
        />
      </div>

      {/* Modal para editar usuario */}
      <EditUserModal
        open={editModalOpen}
        onClose={handleCloseEdit}
        user={selectedUser}
        onSave={handleSaveUser}
      />
      {/* Modal para eliminar usuario */}
      <DeleteUserModal
        open={deleteModalOpen}
        onClose={handleCloseDelete}
        user={selectedUser}
        onDelete={handleDeleteUser}
      />
    </div>
  );
};

export default UsersManager;
