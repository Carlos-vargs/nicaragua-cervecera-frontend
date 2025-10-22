import { Eye, Download } from 'lucide-react';
import PropTypes from 'prop-types';

const InvoicesTable = ({ invoices, loading, onEdit, onDelete }) => {
  return (
    <div className="bg-custom-white rounded-lg shadow-md">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-custom-gray uppercase tracking-wider">
                ID
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-custom-gray uppercase tracking-wider">
                Orden
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-custom-gray uppercase tracking-wider">
                Subtotal
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-custom-gray uppercase tracking-wider">
                IVA
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-custom-gray uppercase tracking-wider">
                Total
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-custom-gray uppercase tracking-wider">
                Recibido
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-custom-gray uppercase tracking-wider">
                Cambio
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-custom-gray uppercase tracking-wider">
                Método
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-custom-gray uppercase tracking-wider">
                Moneda
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-custom-gray uppercase tracking-wider">
                Fecha
              </th>
              <th className="px-6 py-3 text-right text-xs font-medium text-custom-gray uppercase tracking-wider">
                Acciones
              </th>
            </tr>
          </thead>
          <tbody className="bg-custom-white divide-y divide-gray-200">
            {loading ? (
              <tr>
                <td colSpan={11} className="px-6 py-4 text-center text-custom-gray">
                  Cargando...
                </td>
              </tr>
            ) : invoices.length === 0 ? (
              <tr>
                <td colSpan={11} className="px-6 py-4 text-center text-custom-gray">
                  No hay facturas
                </td>
              </tr>
            ) : (
              invoices.map((invoice) => (
                <tr key={invoice.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 text-sm font-medium text-custom-black">{invoice.id}</td>
                  <td className="px-6 py-4 text-sm text-custom-black">{invoice.order_id}</td>
                  <td className="px-6 py-4 text-sm text-custom-black">
                    {invoice.subtotal_formatted}
                  </td>
                  <td className="px-6 py-4 text-sm text-custom-black">{invoice.iva_formatted}</td>
                  <td className="px-6 py-4 text-sm font-bold text-custom-black">
                    {invoice.total_formatted}
                  </td>
                  <td className="px-6 py-4 text-sm text-custom-black">
                    {invoice.amount_received_formatted ?? '-'}
                  </td>
                  <td className="px-6 py-4 text-sm text-custom-black">
                    {invoice.change_formatted ?? '-'}
                  </td>
                  <td className="px-6 py-4 text-sm text-custom-black">
                    {invoice.payment_method ?? '-'}
                  </td>
                  <td className="px-6 py-4 text-sm text-custom-black">{invoice.currency ?? '-'}</td>
                  <td className="px-6 py-4 text-sm text-custom-black">
                    {invoice.created_at ? new Date(invoice.created_at).toLocaleDateString() : '-'}
                  </td>
                  <td className="px-6 py-4 text-right text-sm font-medium">
                    <button
                      className="text-custom-gold hover:text-custom-brown mr-4 transition-colors"
                      onClick={() => onEdit(invoice)}
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                    {/* <button
                      className="text-custom-gray hover:text-custom-black transition-colors"
                      onClick={() => onDelete(invoice)}
                    >
                      <Download className="w-4 h-4" />
                    </button> */}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

InvoicesTable.propTypes = {
  invoices: PropTypes.array.isRequired,
  loading: PropTypes.bool.isRequired,
  onEdit: PropTypes.func.isRequired,
  onDelete: PropTypes.func.isRequired,
};

export default InvoicesTable;
