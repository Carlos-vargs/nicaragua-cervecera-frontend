import { Package, Users, ShoppingCart, DollarSign, Calendar } from 'lucide-react';
import UnderConstructionMessage from '../../UnderConstructionMessage';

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
        <h2 className="text-3xl font-bold text-custom-black mb-2">Resumen del Panel de Control</h2>
        <p className="text-custom-gray">Bienvenido a tu sistema de gestión de restaurantes</p>
      </div>

      <UnderConstructionMessage 
        title="Panel de Control en Construcción"
      />
    </div>
  );
};

export default AdminOverview;
