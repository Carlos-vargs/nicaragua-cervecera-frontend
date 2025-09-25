import { useState } from 'react';
import { Plus, Edit2, Trash2, Search, Users } from 'lucide-react';
import CreateTableModal from './CreateTableModal';
import FeedbackModal from './FeedbackModal';
import api from '../../../services/axios';

const TablesManager = () => {
  const [tables, setTables] = useState([
    {
      id: 1,
      number: 'T001',
      capacity: 4,
      location: 'Main Floor',
      status: 'available'
    },
    {
      id: 2,
      number: 'T002',
      capacity: 2,
      location: 'Window Side',
      status: 'occupied'
    },
    {
      id: 3,
      number: 'T003',
      capacity: 6,
      location: 'Private Room',
      status: 'reserved'
    }
  ]);

  const [searchTerm, setSearchTerm] = useState('');
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const [feedbackMsg, setFeedbackMsg] = useState('');
  const [feedbackType, setFeedbackType] = useState('success');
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

  const filteredTables = tables.filter(table =>
    table.number.toLowerCase().includes(searchTerm.toLowerCase()) ||
    table.location.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getStatusColor = (status) => {
    switch (status) {
      case 'available':
        return 'bg-green-100 text-green-800';
      case 'occupied':
        return 'bg-red-100 text-red-800';
      case 'reserved':
        return 'bg-blue-100 text-blue-800';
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
                <th className="px-6 py-3 text-left text-xs font-medium text-custom-gray uppercase tracking-wider">
                  Table
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-custom-gray uppercase tracking-wider">
                  Capacity
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-custom-gray uppercase tracking-wider">
                  Location
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-custom-gray uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-custom-gray uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-custom-white divide-y divide-gray-200">
              {filteredTables.map((table) => (
                <tr key={table.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <div className="text-sm font-medium text-custom-black">{table.number}</div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center text-sm text-custom-gray">
                      <Users className="w-4 h-4 mr-2" />
                      {table.capacity} people
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-custom-gray">{table.location}</td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(table.status)}`}>
                      {table.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right text-sm font-medium">
                    <button className="text-custom-gold hover:text-custom-brown mr-4 transition-colors">
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button className="text-custom-red hover:text-red-600 transition-colors">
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