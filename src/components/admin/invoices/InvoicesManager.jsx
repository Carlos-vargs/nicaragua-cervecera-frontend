import React, { useEffect, useState, useCallback } from 'react';
import { Search, Eye, Download, DollarSign } from 'lucide-react';
import { useDebounce } from 'use-debounce';
import {
  fetchInvoices,
  createInvoice,
  updateInvoice,
  deleteInvoice,
} from '../../../services/invoices.js';
import InvoicesTable from './InvoicesTable';
import CreateInvoiceModal from './CreateInvoiceModal';
import EditInvoiceModal from './EditInvoiceModal';
import DeleteInvoiceModal from './DeleteInvoiceModal';

const InvoicesManager = () => {
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedInvoice, setSelectedInvoice] = useState(null);
  const [showCreate, setShowCreate] = useState(false);
  const [showEdit, setShowEdit] = useState(false);
  const [showDelete, setShowDelete] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearchTerm] = useDebounce(searchTerm, 500);

  const loadInvoices = useCallback(async () => {
    setLoading(true);
    try {
      const params = debouncedSearchTerm ? { search: debouncedSearchTerm } : {};
      const {
        data: { data: payload = [] },
      } = await fetchInvoices(params);

      setInvoices(payload);
    } catch (e) {
      // Manejar error
    }
    setLoading(false);
  }, [debouncedSearchTerm]);

  useEffect(() => {
    loadInvoices();
  }, [debouncedSearchTerm, loadInvoices]);

  const handleCreate = async (invoiceData) => {
    await createInvoice(invoiceData);
    setShowCreate(false);
    loadInvoices();
  };

  const handleEdit = async (invoiceData) => {
    if (!selectedInvoice) return;
    await updateInvoice(selectedInvoice.id, invoiceData);
    setShowEdit(false);
    loadInvoices();
  };

  const handleDelete = async (id) => {
    await deleteInvoice(id);
    setShowDelete(false);
    loadInvoices();
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold text-custom-black">Gestión de Facturas</h2>
          <p className="text-custom-gray">Rastrea y gestiona las facturas de los clientes</p>
        </div>
      </div>
      <div className="bg-custom-white rounded-lg shadow-md">
        <div className="p-6 border-b border-gray-200">
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-custom-gray w-5 h-5" />
            <input
              type="text"
              placeholder="Buscar facturas..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-custom-gold"
            />
          </div>
        </div>
        <InvoicesTable
          invoices={invoices}
          loading={loading}
          onEdit={(invoice) => {
            setSelectedInvoice(invoice);
            setShowEdit(true);
          }}
          onDelete={(invoice) => {
            setSelectedInvoice(invoice);
            setShowDelete(true);
          }}
        />
        {selectedInvoice && (
          <EditInvoiceModal
            open={showEdit}
            invoiceId={selectedInvoice?.id}
            onClose={() => setShowEdit(false)}
            onSave={handleEdit}
          />
        )}
      </div>
      {showCreate && (
        <CreateInvoiceModal onClose={() => setShowCreate(false)} onCreate={handleCreate} />
      )}
      {showDelete && selectedInvoice && (
        <DeleteInvoiceModal
          invoice={selectedInvoice}
          onClose={() => setShowDelete(false)}
          onDelete={handleDelete}
        />
      )}
    </div>
  );
};

export default InvoicesManager;
