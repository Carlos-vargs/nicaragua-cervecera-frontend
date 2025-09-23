import { useState } from 'react';
import { Search, Eye, Download, DollarSign } from 'lucide-react';

const InvoicesManager = () => {
  const [invoices, setInvoices] = useState([
    {
      id: 1,
      invoiceNumber: 'INV-2024-001',
      customer: 'John Doe',
      restaurant: 'Sazonealo',
      amount: 23.45,
      tax: 2.35,
      total: 25.80,
      status: 'paid',
      issueDate: '2024-01-15',
      dueDate: '2024-01-15'
    },
    {
      id: 2,
      invoiceNumber: 'INV-2024-002',
      customer: 'Jane Smith',
      restaurant: 'Loiza Dark',
      amount: 8.50,
      tax: 0.85,
      total: 9.35,
      status: 'paid',
      issueDate: '2024-01-15',
      dueDate: '2024-01-15'
    },
    {
      id: 3,
      invoiceNumber: 'INV-2024-003',
      customer: 'Bob Johnson',
      restaurant: 'Stop Cafe',
      amount: 12.75,
      tax: 1.28,
      total: 14.03,
      status: 'pending',
      issueDate: '2024-01-15',
      dueDate: '2024-01-20'
    }
  ]);

  const [searchTerm, setSearchTerm] = useState('');

  const filteredInvoices = invoices.filter(invoice =>
    invoice.invoiceNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
    invoice.customer.toLowerCase().includes(searchTerm.toLowerCase()) ||
    invoice.restaurant.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getStatusColor = (status) => {
    switch (status) {
      case 'paid':
        return 'bg-green-100 text-green-800';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'overdue':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold text-custom-black">Invoices Management</h2>
          <p className="text-custom-gray">Track payments and billing</p>
        </div>
        <div className="flex space-x-2">
          <button className="bg-custom-gold hover:bg-custom-gold-light text-custom-brown px-4 py-2 rounded-lg font-medium flex items-center space-x-2 transition-colors">
            <Download className="w-4 h-4" />
            <span>Export</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
        {[
          { label: 'Total Revenue', value: '$49.18', color: 'text-green-600' },
          { label: 'Pending Payments', value: '$14.03', color: 'text-yellow-600' },
          { label: 'Invoices This Month', value: '3', color: 'text-blue-600' },
          { label: 'Average Order', value: '$16.39', color: 'text-purple-600' }
        ].map((stat, index) => (
          <div key={index} className="bg-custom-white p-6 rounded-lg shadow-md">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-custom-gray text-sm font-medium">{stat.label}</p>
                <p className={`text-2xl font-bold ${stat.color} mt-1`}>{stat.value}</p>
              </div>
              <DollarSign className="w-8 h-8 text-custom-gold" />
            </div>
          </div>
        ))}
      </div>

      <div className="bg-custom-white rounded-lg shadow-md">
        <div className="p-6 border-b border-gray-200">
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-custom-gray w-5 h-5" />
            <input
              type="text"
              placeholder="Search invoices..."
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
                  Invoice
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-custom-gray uppercase tracking-wider">
                  Customer
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-custom-gray uppercase tracking-wider">
                  Restaurant
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-custom-gray uppercase tracking-wider">
                  Amount
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-custom-gray uppercase tracking-wider">
                  Total
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-custom-gray uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-custom-gray uppercase tracking-wider">
                  Due Date
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-custom-gray uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-custom-white divide-y divide-gray-200">
              {filteredInvoices.map((invoice) => (
                <tr key={invoice.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <div>
                      <div className="text-sm font-medium text-custom-black">{invoice.invoiceNumber}</div>
                      <div className="text-sm text-custom-gray">Issued: {invoice.issueDate}</div>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-custom-black">{invoice.customer}</td>
                  <td className="px-6 py-4 text-sm text-custom-gray">{invoice.restaurant}</td>
                  <td className="px-6 py-4">
                    <div className="text-sm text-custom-black">${invoice.amount}</div>
                    <div className="text-xs text-custom-gray">Tax: ${invoice.tax}</div>
                  </td>
                  <td className="px-6 py-4 text-sm font-medium text-custom-black">${invoice.total}</td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(invoice.status)}`}>
                      {invoice.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-custom-gray">{invoice.dueDate}</td>
                  <td className="px-6 py-4 text-right text-sm font-medium">
                    <button className="text-custom-gold hover:text-custom-brown mr-4 transition-colors">
                      <Eye className="w-4 h-4" />
                    </button>
                    <button className="text-custom-gray hover:text-custom-black transition-colors">
                      <Download className="w-4 h-4" />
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

export default InvoicesManager;