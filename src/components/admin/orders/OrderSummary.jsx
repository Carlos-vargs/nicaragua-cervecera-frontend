import { ShoppingCart } from 'lucide-react';
import PropTypes from 'prop-types';

function OrderSummary({
  orderItems,
  getItemTotal,
  total,
  updateQuantity,
  setEditingItem,
  setSelectedProduct,
  setSelectedVariants,
  setVariantQuantity,
  removeItem,
  handleSubmit,
  handleClose,
  loading,
  selectedTable,
  isEdit = false,
  isBilled = false,
}) {
  return (
    <div className="lg:col-span-1">
      <div className="sticky top-0 bg-slate-50 rounded-xl p-5 border border-slate-200">
        <div className="flex items-center gap-2 mb-4 pb-3 border-b border-slate-300">
          <ShoppingCart className="text-custom-gold" size={20} />
          <h3 className="text-lg font-bold text-slate-800">
            {isEdit ? 'Editar Orden' : 'Resumen de Orden'}
          </h3>
        </div>

        {orderItems.length === 0 ? (
          <div className="text-center py-8">
            <ShoppingCart className="mx-auto text-slate-300 mb-2" size={48} />
            <p className="text-slate-500 text-sm">No hay productos agregados</p>
          </div>
        ) : (
          <div className="space-y-3 mb-4 max-h-[400px] overflow-y-auto pr-2">
            {orderItems.map((item) => (
              <div key={item.itemId} className="p-3 bg-white rounded-lg border border-slate-200">
                <div className="flex items-start gap-3 mb-2">
                  {item.product.uploads?.[0]?.url ? (
                    <img
                      src={item.product.uploads[0]?.url || '/placeholder-image.png'}
                      alt={item.product.name}
                      className="w-12 h-12 rounded object-cover"
                    />
                  ) : null}
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-slate-800 text-sm truncate">
                      {item.product.name}
                    </p>
                    <p className="text-xs text-slate-600">
                      {item.product.currency_symbol} {item.product.price} × {item.quantity}
                    </p>
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        aria-label="Disminuir cantidad"
                        title="Disminuir cantidad"
                        onClick={() => updateQuantity(item.itemId, -1)}
                        className={`py-1 px-2 cursor-pointer bg-slate-100 rounded disabled:bg-slate-200 disabled:cursor-not-allowed`}
                        disabled={isBilled}
                      >
                        -
                      </button>
                      <span className="font-semibold">{item.quantity}</span>
                      <button
                        type="button"
                        aria-label="Aumentar cantidad"
                        title="Aumentar cantidad"
                        onClick={() => updateQuantity(item.itemId, 1)}
                        className={`py-1 px-2 cursor-pointer bg-custom-brown text-white rounded disabled:bg-slate-200 disabled:cursor-not-allowed`}
                        disabled={isBilled}
                      >
                        +
                      </button>
                    </div>
                    <div>
                      <button
                        type="button"
                        aria-label="Editar item"
                        title="Editar item"
                        onClick={() => {
                          setEditingItem(item);
                          setSelectedProduct(item.product);
                          setSelectedVariants(
                            new Set((item.selectedVariants || []).map((v) => v.id))
                          );
                          setVariantQuantity(item.quantity);
                        }}
                        className="text-xs cursor-pointer text-blue-600 hover:underline mr-2 disabled:text-slate-400 disabled:cursor-not-allowed"
                        disabled={isBilled}
                      >
                        Editar
                      </button>
                      <button
                        type="button"
                        aria-label="Eliminar item"
                        title="Eliminar item"
                        onClick={() => removeItem(item.itemId)}
                        className="text-xs cursor-pointer text-red-600 hover:underline disabled:text-slate-400 disabled:cursor-not-allowed"
                        disabled={isBilled}
                      >
                        Eliminar
                      </button>
                    </div>
                  </div>
                </div>
                {item.selectedVariants && item.selectedVariants.length > 0 && (
                  <div className="pl-3 mb-2 space-y-1">
                    {item.selectedVariants.map((variant) => (
                      <div key={variant.id} className="flex items-center justify-between text-xs">
                        <span className="text-slate-600">+ {variant.name}</span>
                        <span className="text-slate-700 font-medium">
                          {variant.currency_symbol} {variant.price_modifier.toFixed(2)}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
                <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                  <p className="text-sm font-bold text-custom-brown">
                    {item.product.currency_symbol} {getItemTotal(item).toFixed(2)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="border-t border-slate-300 pt-4 mt-4">
          <div className="flex justify-between items-center mb-4">
            <span className="text-lg font-bold text-slate-800">Total:</span>
            <span className="text-2xl font-bold text-custom-brown">
              {orderItems[0]?.product.currency_symbol}
              {total.toFixed(2)}
            </span>
          </div>

          <div className="space-y-2">
            <button
              type="button"
              title={isBilled ? 'Facturado' : isEdit ? 'Guardar Cambios' : 'Crear Orden'}
              onClick={handleSubmit}
              disabled={isBilled || !selectedTable || orderItems.length === 0 || loading}
              className={`w-full cursor-pointer px-4 py-3 font-medium rounded-lg transition-colors shadow-lg hover:shadow-xl disabled:shadow-none
                ${
                  isBilled
                    ? 'bg-green-600 text-white disabled:bg-green-600 disabled:text-white'
                    : 'bg-custom-gold hover:bg-custom-gold/70 text-white disabled:bg-slate-300 disabled:text-white'
                }
                disabled:cursor-not-allowed`}
            >
              {isBilled
                ? 'Facturado'
                : loading
                  ? isEdit
                    ? 'Guardando...'
                    : 'Creando...'
                  : isEdit
                    ? 'Guardar Cambios'
                    : 'Crear Orden'}
            </button>
            <button
              onClick={handleClose}
              className="w-full px-4 py-3 bg-white hover:bg-slate-100 text-slate-700 font-medium rounded-lg border border-slate-300 transition-colors"
            >
              Cancelar
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

OrderSummary.propTypes = {
  orderItems: PropTypes.array.isRequired,
  getItemTotal: PropTypes.func.isRequired,
  total: PropTypes.number.isRequired,
  updateQuantity: PropTypes.func.isRequired,
  setEditingItem: PropTypes.func.isRequired,
  setSelectedProduct: PropTypes.func.isRequired,
  setSelectedVariants: PropTypes.func.isRequired,
  setVariantQuantity: PropTypes.func.isRequired,
  removeItem: PropTypes.func.isRequired,
  handleSubmit: PropTypes.func.isRequired,
  handleClose: PropTypes.func.isRequired,
  loading: PropTypes.bool.isRequired,
  selectedTable: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  isEdit: PropTypes.bool,
  isBilled: PropTypes.bool,
};

export default OrderSummary;
