import { X, Check, Minus, Plus } from 'lucide-react';
import PropTypes from 'prop-types';

/**
 * VariantModal Component
 * Props:
 * - product: objeto del producto seleccionado (puede ser null)
 * - isOpen: boolean para controlar visibilidad
 * - editingItem: item que se está editando (o null)
 * - selectedVariants: Set con ids de variantes seleccionadas
 * - onToggleVariant: (variantId: string|number) => void
 * - quantity: number (cantidad seleccionada)
 * - onIncrease: () => void
 * - onDecrease: () => void
 * - onClose: () => void (cerrar y limpiar)
 * - onConfirm: () => void (confirmar selección)
 * - getModalTotal: () => number (calcula total dinámico)
 */
export default function VariantModal({
  product,
  isOpen,
  editingItem,
  selectedVariants,
  onToggleVariant,
  quantity,
  onIncrease,
  onDecrease,
  onClose,
  onConfirm,
  getModalTotal,
}) {
  if (!isOpen || !product) return null;

  const hasVariants = product.variants && product.variants.length > 0;

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-[60] p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[85vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="relative">
          <img
            src={product.uploads[0]?.url || '/placeholder-image.png'}
            alt={product.name}
            className="w-full h-48 object-contain bg-white"
          />
          <button
            onClick={onClose}
            className="absolute cursor-pointer z-10 top-3 right-3 p-2 bg-white/90 hover:bg-white rounded-lg transition-colors shadow-lg"
            aria-label="Cerrar"
            type="button"
            title="Cerrar"
          >
            <X size={20} className="text-slate-700" />
          </button>
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
          <div className="absolute bottom-0 left-0 right-0 p-5 text-white">
            <h3 className="text-2xl font-bold mb-1">{product.name}</h3>
            {product.description && <p className="text-sm text-white/90">{product.description}</p>}
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {hasVariants && (
            <div className="mb-6">
              <h4 className="font-semibold text-slate-800 mb-3 flex items-center gap-2">
                Personaliza tu pedido{' '}
                <span className="text-xs font-normal text-slate-500">(Opcional)</span>
              </h4>
              <div className="space-y-2">
                {product.variants.map((variant) => {
                  const isSelected = selectedVariants.has(variant.id);
                  return (
                    <button
                      key={variant.id}
                      type="button"
                      onClick={() => onToggleVariant(variant.id)}
                      className={`w-full flex items-center justify-between p-3 rounded-lg border-2 transition-all ${
                        isSelected
                          ? 'border-custom-gold bg-custom-gold/5'
                          : 'border-slate-200 hover:border-custom-gold bg-white'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-colors ${
                            isSelected ? 'bg-custom-gold border-custom-gold' : 'border-slate-300'
                          }`}
                        >
                          {isSelected && <Check size={14} className="text-white" />}
                        </div>
                        <span className="font-medium text-slate-800">{variant.name}</span>
                      </div>
                      <span className="text-sm font-semibold text-slate-700">
                        {variant.price_modifier > 0 ? '+' : ''} {variant.currency_symbol}
                        {variant.price_modifier}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="border-t border-slate-200 p-6 bg-slate-50">
          <div className="flex items-center justify-between mb-4">
            <span className="text-slate-700 font-medium">Total:</span>
            <span className="text-2xl font-bold text-custom-brown">
              {product.currency_symbol}
              {getModalTotal().toFixed(2)}
            </span>
          </div>
          <div className="flex items-center justify-between gap-4">
            <button
              type="button"
              title={editingItem ? 'Actualizar Item' : 'Agregar a la orden'}
              onClick={onConfirm}
              className="w-full cursor-pointer px-6 py-3.5 bg-custom-gold hover:bg-custom-gold-light text-custom-brown font-semibold rounded-lg transition-all shadow-lg"
            >
              {editingItem ? 'Actualizar' : 'Agregar a la orden'}
            </button>
            <div className="flex items-center justify-center gap-4 bg-slate-50 rounded-lg">
              <button
                type="button"
                title="Disminuir cantidad"
                onClick={onDecrease}
                className="p-3 cursor-pointer bg-white hover:bg-slate-100 rounded-lg transition-colors border border-slate-300 shadow-sm"
                disabled={quantity <= 1}
              >
                <Minus size={20} className={quantity <= 1 ? 'text-slate-300' : 'text-slate-700'} />
              </button>
              <span className="text-3xl font-bold text-slate-800 min-w-[3rem] text-center">
                {quantity}
              </span>
              <button
                type="button"
                title="Aumentar cantidad"
                onClick={onIncrease}
                className="p-3 cursor-pointer bg-custom-gold hover:bg-custom-gold-light text-custom-brown rounded-lg transition-colors shadow-sm"
              >
                <Plus size={20} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

VariantModal.propTypes = {
  product: PropTypes.shape({
    id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    name: PropTypes.string,
    description: PropTypes.string,
    currency_symbol: PropTypes.string,
    uploads: PropTypes.arrayOf(
      PropTypes.shape({
        id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
        name: PropTypes.string.isRequired,
        type: PropTypes.string.isRequired,
        url: PropTypes.string.isRequired,
      })
    ),
    price: PropTypes.number,
    variants: PropTypes.arrayOf(
      PropTypes.shape({
        id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
        name: PropTypes.string.isRequired,
        price_modifier: PropTypes.number.isRequired,
        currency: PropTypes.string.isRequired,
        currency_symbol: PropTypes.string.isRequired,
      })
    ),
  }),
  isOpen: PropTypes.bool.isRequired,
  editingItem: PropTypes.object,
  selectedVariants: PropTypes.instanceOf(Set).isRequired,
  onToggleVariant: PropTypes.func.isRequired,
  quantity: PropTypes.number.isRequired,
  onIncrease: PropTypes.func.isRequired,
  onDecrease: PropTypes.func.isRequired,
  onClose: PropTypes.func.isRequired,
  onConfirm: PropTypes.func.isRequired,
  getModalTotal: PropTypes.func.isRequired,
};
