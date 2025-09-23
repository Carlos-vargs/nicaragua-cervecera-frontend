import { useState } from 'react';
import { Search, Eye, CheckCircle, Clock } from 'lucide-react';

const OrdersManager = () => {
  const [orders, setOrders] = useState([
    {
      id: 1,
      orderNumber: '#ORD-001',
      customer: 'John Doe',
      restaurant: 'Sazonealo',
      items: ['Criolla Special', 'Beverage'],
      total: 23.45,
      status: 'pending',
      createdAt: '2024-01-15 14:30',
      deliveryTime: '15-20 min'
    },
    {
      id: 2,
      orderNumber: '#ORD-002',
      customer: 'Jane Smith',
      restaurant: 'Loiza Dark',
      items: ['Chocolate Cake'],
      total: 8.50,
      status: 'completed',
      createdAt: '2024-01-15 13:45',
      deliveryTime: 'Delivered'
    },
    {
      id: 3,
      orderNumber: '#ORD-003',
      customer: 'Bob Johnson',
      restaurant: 'Stop Cafe',
      items: ['Coffee Blend', 'Pastry'],
      total: 12.75,
      status: 'in-progress',
      createdAt: '2024-01-15 15:15',
      deliveryTime: '10-15 min'
    }
  ]);

  const [searchTerm, setSearchTerm] = useState('');

  const filteredOrders = orders.filter(order =>
    order.orderNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
    order.customer.toLowerCase().includes(searchTerm.toLowerCase()) ||
    order.restaurant.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed':
        return 'bg-green-100 text-green-800';
      case 'in-progress':
        return 'bg-blue-100 text-blue-800';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'cancelled':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="w-3 h-3 mr-1" />;
      case 'in-progress':
      case 'pending':
        return <Clock className="w-3 h-3 mr-1" />;
      default:
        return null;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold text-custom-black">Orders Management</h2>
          <p className="text-custom-gray">Track and manage customer orders</p>
        </div>
      </div>

      <div className="bg-custom-white rounded-lg shadow-md">
        <div className="p-6 border-b border-gray-200">
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-custom-gray w-5 h-5" />
            <input
              type="text"
              placeholder="Search orders..."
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
                  Order
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-custom-gray uppercase tracking-wider">
                  Customer
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-custom-gray uppercase tracking-wider">
                  Restaurant
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-custom-gray uppercase tracking-wider">
                  Total
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-custom-gray uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-custom-gray uppercase tracking-wider">
                  Delivery
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-custom-gray uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-custom-white divide-y divide-gray-200">
              {filteredOrders.map((order) => (
                <tr key={order.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <div>
                      <div className="text-sm font-medium text-custom-black">{order.orderNumber}</div>
                      <div className="text-sm text-custom-gray">{order.createdAt}</div>
                      <div className="text-xs text-custom-gray mt-1">
                        {order.items.join(', ')}
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-custom-black">{order.customer}</td>
                  <td className="px-6 py-4 text-sm text-custom-gray">{order.restaurant}</td>
                  <td className="px-6 py-4 text-sm font-medium text-custom-black">${order.total}</td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(order.status)}`}>
                      {getStatusIcon(order.status)}
                      {order.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-custom-gray">{order.deliveryTime}</td>
                  <td className="px-6 py-4 text-right text-sm font-medium">
                    <button className="text-custom-gold hover:text-custom-brown transition-colors">
                      <Eye className="w-4 h-4" />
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

export default OrdersManager;