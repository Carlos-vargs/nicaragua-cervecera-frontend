import { useState } from 'react';

const initialState = {
  invoiceNumber: '',
  amount: '',
  tax: '',
  total: '',
  issueDate: '',
};

const CreateInvoiceModal = ({ onClose, onCreate }) => {
  const [form, setForm] = useState(initialState);
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    await onCreate(form);
    setLoading(false);
    setForm(initialState);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-lg p-6 w-full max-w-md">
        <h3 className="text-lg font-bold mb-4">Crear Factura</h3>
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
              {loading ? 'Creando...' : 'Crear'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateInvoiceModal;
