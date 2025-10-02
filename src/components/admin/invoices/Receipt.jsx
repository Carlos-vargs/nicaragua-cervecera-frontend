const Receipt = () => {
  const order = {
    subtotal: 35.23,
    deliveryFee: 3.5,
    taxes: 2.1,
    tip: 4.0,
    total: 44.83,
    orderNumber: 987654,
    createdAt: '2025-09-30T18:45:00Z',
    isDelivery: false,
    isScheduledOrder: false,
    scheduledAt: '2025-10-01T12:00:00Z',
    id: 'fake-order-id-123',
  };

  const items = [
    {
      id: '1',
      name: 'Pizza Margarita',
      quantity: 2,
      price: 12.99,
      notes: 'Sin cebolla',
      selectedVariants: [
        { groupName: 'Tamaño', optionName: 'Grande', variant: { price: 2.0 } },
        { groupName: 'Masa', optionName: 'Delgada', variant: { price: 0 } },
      ],
    },
    {
      id: '2',
      name: 'Refresco Cola',
      quantity: 1,
      price: 2.5,
      notes: 'Con hielo',
      selectedVariants: [],
    },
    {
      id: '3',
      name: 'Ensalada César',
      quantity: 1,
      price: 6.75,
      notes: 'Sin crutones',
      selectedVariants: [{ groupName: 'Aderezo', optionName: 'Extra', variant: { price: 0.5 } }],
    },
  ];

  return (
    <div
      className={`min-h-screen print:bg-white flex items-center justify-center p-6 font-sans bg-gradient-to-br from-[rgba(var(--color-custom-gold-rgb),0.15)] to-[rgba(var(--color-custom-gold-rgb),0.05)]`}
    >
      <div className="bg-white print:bg-white w-full max-w-md rounded-3xl shadow-[0_20px_50px_rgba(0,0,0,0.1)] p-8">
        <div className="text-center mb-10">
          <div className="mb-6">
            <div className="inline-block mb-4">
              <div className="w-24 h-24 bg-white ">
                <div className="w-full h-full ">
                  <div
                    onClick={() => {}}
                    role="button"
                    className="w-full h-full flex items-center justify-center"
                  >
                    <div className="w-full h-full relative">
                      <img
                        src={'/logo.png'}
                        alt={` logo`}
                        className="w-full h-full object-contain"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <h1 className="text-3xl font-bold mb-2 text-[var(--color-custom-gold)]">
              Nicaragua Cervecera
            </h1>
            <div className="h-0.5 w-16 mx-auto rounded-full bg-[var(--color-custom-gold)]"></div>
          </div>

          <div className="space-y-2 text-gray-500">
            <p className="text-sm">
              Masaya, calle el calvario, iglesia el calvario 100 mts al oeste, Masaya, Nicaragua
            </p>
            <p className="text-sm">(+505) 8684 0497</p>
          </div>
        </div>
        <div className="space-y-4 mb-2">
          {/* Encabezado del recibo con número de orden y fecha */}
          <div className="flex flex-wrap justify-between items-center mb-4">
            <div className="px-4 py-2 bg-[rgba(var(--color-custom-gold-rgb),0.15)] text-[var(--color-custom-gold)] rounded-full text-sm font-semibold shadow-sm">
              Orden #{order.orderNumber}
            </div>
            <span className="text-sm text-gray-500">{order.createdAt}</span>
          </div>
        </div>
        <div className="mb-8">
          <h2 className="text-sm font-medium text-gray-500 mb-4">DETALLES DEL PEDIDO</h2>
          <div className="space-y-4">
            {items.map((item) => (
              <div key={item.id} className="flex justify-between items-center">
                <div className="flex gap-3 items-center">
                  <span className="px-2 py-1 text-[var(--color-custom-gold)] bg-[rgba(var(--color-custom-gold-rgb),0.15)] rounded-lg text-sm font-medium">
                    {item.quantity}x
                  </span>
                  <div>
                    <span className="text-gray-700">{item.name}</span>
                    {item.notes && <p className="text-sm text-gray-500 mt-1">{item.notes}</p>}
                    {item.selectedVariants.length > 0 && (
                      <div className="text-sm text-gray-500 mt-1">
                        {item.selectedVariants.map((variant, idx) => (
                          <div key={`${item.id}-${variant.groupName}-${idx}`} className="ml-1">
                            • {variant.groupName}: {variant.optionName}
                            {variant.variant?.price > 0 &&
                              ` (+C$${variant.variant.price.toFixed(2)})`}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
                <span className="font-medium text-gray-800">
                  C${(item.price * item.quantity).toFixed(2)}
                </span>
              </div>
            ))}
          </div>
        </div>
        <div className="border-t border-gray-100 pt-6">
          <div className="space-y-3 mb-4">
            <div className="flex justify-between text-sm text-gray-500">
              <span>Subtotal</span>
              <span>C${order.subtotal}</span>
            </div>
            <div className="flex justify-between text-sm text-gray-500">
              <span>Envío</span>
              <span>C${order.deliveryFee}</span>
            </div>
            <div className="flex justify-between text-sm text-gray-500">
              <span>I.V.A</span>
              <span>C${order.taxes}</span>
            </div>
            {order.isDelivery && (
              <div className="flex justify-between text-sm text-gray-500">
                <span>Propina</span>
                <span>C${order.tip}</span>
              </div>
            )}
          </div>
          <div className="flex justify-between items-center pt-4 border-t border-gray-100">
            <span className="font-medium text-gray-700">Total</span>
            <span className="text-xl font-bold text-[var(--color-custom-gold)]">
              C${order.total}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Receipt;
