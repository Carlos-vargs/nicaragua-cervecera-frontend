import { useState, useEffect } from 'react';

const EditInvoiceModal = ({ invoice, onClose, onEdit }) => {
  const [form, setForm] = useState({
    invoiceNumber: '',
    amount: '',
    tax: '',
    total: '',
    issueDate: '',
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (invoice) {
      setForm({
        invoiceNumber: invoice.invoiceNumber || '',
        amount: invoice.amount || '',
        tax: invoice.tax || '',
        total: invoice.total || '',
        issueDate: invoice.issueDate || '',
      });
    }
  }, [invoice]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    await onEdit(invoice.id, form);
    setLoading(false);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-lg p-6 w-full max-w-md">
        <h3 className="text-lg font-bold mb-4">Editar Factura</h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            name="invoiceNumber"
            value={form.invoiceNumber}
            onChange={handleChange}
            placeholder="Número de factura"
            className="w-full border rounded px-3 py-2"
            required
          />
          <input
            name="amount"
            type="number"
            value={form.amount}
            onChange={handleChange}
            placeholder="Monto"
            className="w-full border rounded px-3 py-2"
            required
          />
          <input
            name="tax"
            type="number"
            value={form.tax}
            onChange={handleChange}
            placeholder="Impuesto"
            className="w-full border rounded px-3 py-2"
            required
          />
          <input
            name="total"
            type="number"
            value={form.total}
            onChange={handleChange}
            placeholder="Total"
            className="w-full border rounded px-3 py-2"
            required
          />
          <input
            name="issueDate"
            type="date"
            value={form.issueDate}
            onChange={handleChange}
            className="w-full border rounded px-3 py-2"
            required
          />
          <div className="flex justify-end space-x-2 mt-4">
            <button
              type="button"
              className="px-4 py-2 bg-gray-200 rounded"
              onClick={onClose}
              disabled={loading}
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-blue-600 text-white rounded"
              disabled={loading}
            >
              {loading ? 'Guardando...' : 'Guardar'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditInvoiceModal;
