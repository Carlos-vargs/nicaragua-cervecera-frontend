import { useState, useEffect, useCallback } from 'react';
import { toast } from 'react-toastify';
import { Plus, Search } from 'lucide-react';
import axiosClient from '../../../services/axios';
import { useDebounce } from 'use-debounce';

import EditUserModal from './EditUserModal';
import DeleteUserModal from './DeleteUserModal';
import UsersTable from './UsersTable';

import RestoreUserModal from './RestoreUserModal';
import CreateUserModal from './CreateUserModal';

const UsersManager = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearchTerm] = useDebounce(searchTerm, 500);

  // Estado para modales y usuario seleccionado
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [restoreModalOpen, setRestoreModalOpen] = useState(false);
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [rolesOptions, setRolesOptions] = useState([]);

  // Obtener roles para el select del modal de creación
  useEffect(() => {
    const fetchRoles = async () => {
      try {
        const { data } = await axiosClient.get('/roles');
        setRolesOptions(data?.data || []);
      } catch (err) {
        setRolesOptions([]);
      }
    };
    fetchRoles();
  }, []);

  // Handler para crear usuario
  const handleCreateUser = async (form) => {
    await toast.promise(
      (async () => {
        await axiosClient.post('/users', {
          name: form.name,
          email: form.email,
          password: form.password,
          roles: form.roles,
        });
        await getUsers();
      })(),
      {
        pending: 'Creando usuario...',
        success: 'Usuario creado correctamente',
      }
    );
    setCreateModalOpen(false);
  };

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
  const handleRestore = (user) => {
    setSelectedUser(user);
    setRestoreModalOpen(true);
  };
  const handleCloseEdit = () => {
    setEditModalOpen(false);
    setSelectedUser(null);
  };
  const handleCloseDelete = () => {
    setDeleteModalOpen(false);
    setSelectedUser(null);
  };
  const handleCloseRestore = () => {
    setRestoreModalOpen(false);
    setSelectedUser(null);
  };

  // Placeholder para guardar y eliminar
  const handleSaveUser = async (form) => {
    if (!selectedUser) return;
    // Lógica para guardar usuario editado
    await toast.promise(
      (async () => {
        await axiosClient.put(`/users/${selectedUser.id}`, form);
        await getUsers();
      })(),
      {
        pending: 'Guardando usuario...',
        success: 'Usuario guardado correctamente',
        error: 'Error guardando usuario',
      }
    );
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

  const handleRestoreUser = async () => {
    if (!selectedUser) return;

    await toast.promise(
      (async () => {
        await axiosClient.put(`/users/${selectedUser.id}/restore`);
        await getUsers();
      })(),
      {
        pending: 'Restaurando usuario...',
        success: 'Usuario restaurado correctamente',
        error: 'Error restaurando usuario',
      }
    );

    handleCloseRestore();
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold text-custom-black">Gestión de Usuarios</h2>
          <p className="text-custom-gray">Gestiona los usuarios del sistema y sus roles</p>
        </div>
        <button
          type="button"
          title="Añadir Usuario"
          className="bg-custom-gold cursor-pointer hover:bg-custom-gold-light text-custom-brown px-4 py-2 rounded-lg font-medium flex items-center space-x-2 transition-colors"
          onClick={() => setCreateModalOpen(true)}
        >
          <span>Añadir Usuario</span>
          <Plus className="w-4 h-4" />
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
          onRestore={handleRestore}
        />
      </div>

      {/* Modal para crear usuario */}
      <CreateUserModal
        open={createModalOpen}
        onClose={() => setCreateModalOpen(false)}
        onCreate={handleCreateUser}
        rolesOptions={rolesOptions}
      />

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
      {/* Modal para restaurar usuario */}
      <RestoreUserModal
        open={restoreModalOpen}
        onClose={() => setRestoreModalOpen(false)}
        user={selectedUser}
        onRestore={handleRestoreUser}
      />
    </div>
  );
};

export default UsersManager;
