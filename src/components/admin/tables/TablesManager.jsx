import { useState, useEffect, useCallback } from 'react';
import { toast } from 'react-toastify';
import { Plus, Search } from 'lucide-react';
import api from '../../../services/axios';
import EditTableModal from './EditTableModal';
import DeleteTableModal from './DeleteTableModal';
import CreateTableModal from './CreateTableModal';
import TablesTable from './TablesTable';

const TablesManager = () => {
  const [tables, setTables] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  // Estado para modales y mesa seleccionada
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [selectedTable, setSelectedTable] = useState(null);

  // Obtener mesas
  const getTables = useCallback(async () => {
    try {
      setLoading(true);
      const params = searchTerm ? { search: searchTerm } : {};
      const {
        data: { data: payload },
      } = await api.get('/tables', { params });
      setTables(payload || []);
      setError(null);
    } catch (err) {
      setError('Error al cargar las mesas');
    } finally {
      setLoading(false);
    }
  }, [searchTerm]);

  useEffect(() => {
    getTables();
  }, [searchTerm, getTables]);

  // Handlers para abrir/cerrar modales
  const handleEdit = (table) => {
    setSelectedTable(table);
    setEditModalOpen(true);
  };
  const handleDelete = (table) => {
    setSelectedTable(table);
    setDeleteModalOpen(true);
  };
  const handleCloseEdit = () => {
    setEditModalOpen(false);
    setSelectedTable(null);
  };
  const handleCloseDelete = () => {
    setDeleteModalOpen(false);
    setSelectedTable(null);
  };
  const handleCloseCreate = () => {
    setCreateModalOpen(false);
    setSelectedTable(null);
  };

  // Guardar mesa
  const handleSaveTable = async (table) => {
    if (!table) return;
    await toast.promise(
      (async () => {
        await api.put(`/tables/${table.id}`, {
          code: table.code,
          state: table.state
        });
        await getTables();
      })(),
      {
        pending: 'Actualizando mesa...',
        success: 'Mesa actualizada correctamente',
        error: 'Error actualizando mesa',
      }
    );
    handleCloseEdit();
  };

  // Eliminar mesa
  const handleDeleteTable = async () => {
    if (!selectedTable) return;
    await toast.promise(
      (async () => {
        await api.delete(`/tables/${selectedTable.id}`);
        await getTables();
      })(),
      {
        pending: 'Eliminando mesa...',
        success: 'Mesa eliminada correctamente',
        error: 'Error eliminando mesa',
      }
    );
    handleCloseDelete();
  };

  // Crear mesa
  const handleCreateTable = async (form) => {
    await toast.promise(
      (async () => {
        await api.post('/tables', form);
        await getTables();
      })(),
      {
        pending: 'Creando mesa...',
        success: 'Mesa creada correctamente',
        error: 'Error creando mesa',
      }
    );
    handleCloseCreate();
  };

  const filteredTables = tables.filter(table =>
    (table.code || table.number || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
    (table.state || table.status || '').toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold text-custom-black">Gestión de Mesas</h2>
          <p className="text-custom-gray">Gestiona las mesas del restaurante</p>
        </div>
        <button onClick={() => setCreateModalOpen(true)} className="bg-custom-gold hover:bg-custom-gold-light text-custom-brown px-4 py-2 rounded-lg font-medium flex items-center space-x-2 transition-colors">
          <Plus className="w-4 h-4" />
          <span>Añadir Mesa</span>
        </button>
      </div>

      <div className="bg-custom-white rounded-lg shadow-md">
        <div className="p-6 border-b border-gray-200">
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-custom-gray w-5 h-5" />
            <input
              type="text"
              placeholder="Buscar mesas..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-custom-gold"
            />
          </div>
        </div>
        <TablesTable
          tables={filteredTables}
          loading={loading}
          error={error}
          onEdit={handleEdit}
          onDelete={handleDelete}
        />
      </div>

      {/* Modal para crear mesa */}
      <CreateTableModal
        open={createModalOpen}
        onClose={handleCloseCreate}
        onCreate={handleCreateTable}
      />
      {/* Modal para editar mesa */}
      <EditTableModal
        open={editModalOpen}
        onClose={handleCloseEdit}
        table={selectedTable}
        onSave={handleSaveTable}
      />
      {/* Modal para eliminar mesa */}
      <DeleteTableModal
        open={deleteModalOpen}
        onClose={handleCloseDelete}
        table={selectedTable}
        onDelete={handleDeleteTable}
      />
    </div>
  );
};

export default TablesManager;