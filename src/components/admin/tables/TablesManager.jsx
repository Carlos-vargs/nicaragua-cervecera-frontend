import { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, Search, Users } from 'lucide-react';
import { format, parseISO } from 'date-fns';
import CreateTableModal from './CreateTableModal';
import FeedbackModal from './FeedbackModal';
import EditTableModal from './EditTableModal';
import DeleteTableModal from './DeleteTableModal';
import api from '../../../services/axios';

const TablesManager = () => {
  const [tables, setTables] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Consumir la API al montar el componente
  useEffect(() => {
    const fetchTables = async () => {
      setLoading(true);
      setError('');
      try {
        const res = await api.get('/tables');
        if (Array.isArray(res.data)) {
          setTables(res.data);
        } else if (Array.isArray(res.data.data)) {
          setTables(res.data.data);
        } else {
          setTables([]);
        }
      } catch (err) {
        setError('Error al cargar las mesas');
        setTables([]);
      }
      setLoading(false);
    };
    fetchTables();
  }, []);

  const [searchTerm, setSearchTerm] = useState('');
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [selectedTable, setSelectedTable] = useState(null);
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const [feedbackMsg, setFeedbackMsg] = useState('');
  const [feedbackType, setFeedbackType] = useState('success');
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [tableToDelete, setTableToDelete] = useState(null);

  // Función para crear mesa vía API y mostrar feedback
  const handleCreateTable = async (form) => {
    try {
      await api.post('/tables', {
        code: form.code,
        state: form.state
      });
      setFeedbackMsg('Mesa creada exitosamente');
      setFeedbackType('success');
      setFeedbackOpen(true);
      // Recargar lista tras crear
      const res = await api.get('/tables');
      if (Array.isArray(res.data)) {
        setTables(res.data);
      } else if (Array.isArray(res.data.data)) {
        setTables(res.data.data);
      }
    } catch (err) {
      let apiMsg = 'Error al crear la mesa';
      if (err.response?.data) {
        if (typeof err.response.data === 'string') {
          apiMsg = err.response.data;
        } else if (err.response.data.message) {
          apiMsg = err.response.data.message;
        } else if (err.response.data.detail) {
          apiMsg = err.response.data.detail;
        } else {
          apiMsg = JSON.stringify(err.response.data);
        }
      }
      setFeedbackMsg(apiMsg);
      setFeedbackType('error');
      setFeedbackOpen(true);
    }
    setCreateModalOpen(false);
  };


  const handleEditTable = async (form) => {
    try {
      await api.put(`/tables/${form.id}`, {
        code: form.code,
        state: form.state
      });
      setFeedbackMsg('Mesa actualizada exitosamente');
      setFeedbackType('success');
      setFeedbackOpen(true);
      // Recargar lista tras editar
      const res = await api.get('/tables');
      if (Array.isArray(res.data)) {
        setTables(res.data);
      } else if (Array.isArray(res.data.data)) {
        setTables(res.data.data);
      }
    } catch (err) {
      let apiMsg = 'Error al actualizar la mesa';
      if (err.response?.data) {
        if (typeof err.response.data === 'string') {
          apiMsg = err.response.data;
        } else if (err.response.data.message) {
          apiMsg = err.response.data.message;
        } else if (err.response.data.detail) {
          apiMsg = err.response.data.detail;
        } else {
          apiMsg = JSON.stringify(err.response.data);
        }
      }
      setFeedbackMsg(apiMsg);
      setFeedbackType('error');
      setFeedbackOpen(true);
    }
    setEditModalOpen(false);
    setSelectedTable(null);
  };

  // Función para eliminar mesa y mostrar feedback
  const handleDeleteTable = async (table) => {
    try {
      await api.delete(`/tables/${table.id}`);
      setFeedbackMsg('Mesa eliminada exitosamente');
      setFeedbackType('success');
      setFeedbackOpen(true);
      // Recargar lista tras eliminar
      const res = await api.get('/tables');
      if (Array.isArray(res.data)) {
        setTables(res.data);
      } else if (Array.isArray(res.data.data)) {
        setTables(res.data.data);
      }
    } catch (err) {
      let apiMsg = 'Error al eliminar la mesa';
      if (err.response?.data) {
        if (typeof err.response.data === 'string') {
          apiMsg = err.response.data;
        } else if (err.response.data.message) {
          apiMsg = err.response.data.message;
        } else if (err.response.data.detail) {
          apiMsg = err.response.data.detail;
        } else {
          apiMsg = JSON.stringify(err.response.data);
        }
      }
      setFeedbackMsg(apiMsg);
      setFeedbackType('error');
      setFeedbackOpen(true);
    }
    setDeleteModalOpen(false);
    setTableToDelete(null);
  };

  const filteredTables = tables.filter(table => {
    const code = table.code || '';
    const state = table.state || table.status || '';
    return (
      code.toLowerCase().includes(searchTerm.toLowerCase()) ||
      state.toLowerCase().includes(searchTerm.toLowerCase())
    );
  });

  const getStatusColor = (status) => {
    if (!status) return 'bg-gray-100 text-gray-800';
    const normalized = String(status).trim().toLowerCase();
    switch (normalized) {
      case 'disponible':
      case 'available':
      case 'active':
        return 'bg-green-100 text-green-800';
      case 'ocupada':
      case 'occupied':
      case 'inactive':
        return 'bg-red-100 text-red-800';
      case 'reservada':
      case 'reserved':
        return 'bg-blue-100 text-blue-800';
      case 'mantenimiento':
      case 'maintenance':
        return 'bg-yellow-100 text-yellow-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold text-custom-black">Tables Management</h2>
          <p className="text-custom-gray">Manage restaurant tables and seating</p>
        </div>
        <button onClick={() => setCreateModalOpen(true)} className="bg-custom-gold hover:bg-custom-gold-light text-custom-brown px-4 py-2 rounded-lg font-medium flex items-center space-x-2 transition-colors">
          <Plus className="w-4 h-4" />
          <span>Agregar mesa</span>
        </button>
        <CreateTableModal open={createModalOpen} onClose={() => setCreateModalOpen(false)} onCreate={handleCreateTable} />
        <FeedbackModal open={feedbackOpen} onClose={() => setFeedbackOpen(false)} message={feedbackMsg} type={feedbackType} />
        <EditTableModal
          open={editModalOpen}
          onClose={() => { setEditModalOpen(false); setSelectedTable(null); }}
          onEdit={handleEditTable}
          table={selectedTable}
        />
        <DeleteTableModal
          open={deleteModalOpen}
          onClose={() => { setDeleteModalOpen(false); setTableToDelete(null); }}
          onDelete={handleDeleteTable}
          table={tableToDelete}
        />
      </div>

      <div className="bg-custom-white rounded-lg shadow-md">
        <div className="p-6 border-b border-gray-200">
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-custom-gray w-5 h-5" />
            <input
              type="text"
              placeholder="Search tables..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-custom-gold"
            />
          </div>
        </div>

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
              {filteredTables.map((table) => (
                <tr key={table.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4">{table.id}</td>
                  <td className="px-6 py-4">{table.code || table.number}</td>
                  <td className="px-6 py-4">
                    <span
                      className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(table.state || table.status)}`}
                    >
                      {(() => {
                        const value = table.state || table.status;
                        switch (String(value).trim().toLowerCase()) {
                          case 'disponible': return 'Disponible';
                          case 'ocupada': return 'Ocupada';
                          case 'reservada': return 'Reservada';
                          case 'mantenimiento': return 'Mantenimiento';
                          case 'available': return 'Disponible';
                          case 'occupied': return 'Ocupada';
                          case 'reserved': return 'Reservada';
                          case 'maintenance': return 'Mantenimiento';
                          case 'active': return 'Activa';
                          case 'inactive': return 'Inactiva';
                          default: return value || '-';
                        }
                      })()}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    {table.created_at ? format(parseISO(table.created_at), 'dd/MM/yyyy') : '-'}
                  </td>
                  <td className="px-6 py-4 text-right text-sm font-medium">
                    <button
                      className="text-custom-gold hover:text-custom-brown mr-4 transition-colors"
                      onClick={() => {
                        setSelectedTable(table);
                        setEditModalOpen(true);
                      }}
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      className="text-custom-red hover:text-red-600 transition-colors"
                      onClick={() => {
                        setTableToDelete(table);
                        setDeleteModalOpen(true);
                      }}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default TablesManager;