import { Package, Users, ShoppingCart, DollarSign } from 'lucide-react';

const AdminOverview = () => {
  const stats = [
    { label: 'Total Products', value: '124', icon: Package, color: 'bg-blue-500' },
    { label: 'Active Users', value: '1,847', icon: Users, color: 'bg-green-500' },
    { label: 'Orders Today', value: '89', icon: ShoppingCart, color: 'bg-yellow-500' },
    { label: 'Revenue', value: '$12,450', icon: DollarSign, color: 'bg-purple-500' },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold text-custom-black mb-2">Dashboard Overview</h2>
        <p className="text-custom-gray">Welcome to your restaurant management system</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <div key={index} className="bg-custom-white p-6 rounded-lg shadow-md">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-custom-gray text-sm font-medium">{stat.label}</p>
                  <p className="text-2xl font-bold text-custom-black mt-1">{stat.value}</p>
                </div>
                <div className={`${stat.color} p-3 rounded-lg`}>
                  <Icon className="w-6 h-6 text-white" />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-custom-white p-6 rounded-lg shadow-md">
          <h3 className="text-xl font-semibold text-custom-black mb-4">Recent Orders</h3>
          <div className="space-y-3">
            {[1, 2, 3, 4, 5].map((order) => (
              <div key={order} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                <div>
                  <p className="font-medium text-custom-black">Order #{order}001</p>
                  <p className="text-sm text-custom-gray">Customer {order}</p>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-custom-black">${(Math.random() * 100 + 20).toFixed(2)}</p>
                  <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                    Completed
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-custom-white p-6 rounded-lg shadow-md">
          <h3 className="text-xl font-semibold text-custom-black mb-4">Top Products</h3>
          <div className="space-y-3">
            {[
              { name: 'Criolla Special', sales: 45 },
              { name: 'Chocolate Cake', sales: 38 },
              { name: 'Coffee Blend', sales: 32 },
              { name: 'Flower Arrangement', sales: 28 },
              { name: 'Traditional Meal', sales: 24 }
            ].map((product, index) => (
              <div key={index} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                <p className="font-medium text-custom-black">{product.name}</p>
                <p className="text-custom-gold font-semibold">{product.sales} sold</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminOverview;