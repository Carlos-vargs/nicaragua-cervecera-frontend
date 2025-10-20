import { useState, useEffect } from 'react';
import { useDebounce } from 'use-debounce';
import { Search, Plus, ShoppingCart } from 'lucide-react';
import ProductGrid from './ProductGrid';
import Modal from '../../Modal';
import axiosClient from '../../../services/axios';
import Select from 'react-select';
import PropTypes from 'prop-types';
import { toast } from 'react-toastify';
import { ORDER_STATUSES, normalizeOrderStatus } from '../../../constants/orders';
import VariantModal from './VariantModal';

export default function CreateOrderModal({ open = false, onClose, onCreate }) {
  const [selectedTable, setSelectedTable] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('Pendiente');
  const [orderItems, setOrderItems] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearchTerm] = useDebounce(searchTerm, 400);
  const [notes, setNotes] = useState('');
  const [tables, setTables] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [errorBag, setErrorBag] = useState({});
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [selectedVariants, setSelectedVariants] = useState(new Set());
  const [variantQuantity, setVariantQuantity] = useState(1);
  const [editingItem, setEditingItem] = useState(null);

  // Cargar tablas solo una vez al abrir el modal
  useEffect(() => {
    if (!open) return;
    const controller = new AbortController();
    const fetchTables = async () => {
      setLoading(true);
      try {
        const {
          data: { data: payload = [] },
        } = await axiosClient.get('/tables', { signal: controller.signal });
        setTables(payload);
      } catch (err) {
        if (
          controller.signal.aborted ||
          err?.name === 'CanceledError' ||
          err?.code === 'ERR_CANCELED'
        )
          return;
        setTables([]);
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    };
    fetchTables();
    return () => controller.abort();
  }, [open]);

  // Buscar productos cada vez que cambia el término de búsqueda o se abre el modal
  useEffect(() => {
    if (!open) return;
    const controller = new AbortController();
    const fetchProducts = async () => {
      setLoading(true);
      try {
        const {
          data: { data: payload = [] },
        } = await axiosClient.get('/products', {
          signal: controller.signal,
          params: debouncedSearchTerm ? { search: debouncedSearchTerm } : {},
        });
        setProducts(payload);
      } catch (err) {
        if (
          controller.signal.aborted ||
          err?.name === 'CanceledError' ||
          err?.code === 'ERR_CANCELED'
        )
          return;
        setProducts([]);
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    };
    fetchProducts();
    return () => controller.abort();
  }, [open, debouncedSearchTerm]);

  const addToOrder = (product, quantity = 1, variants = []) => {
    // Create a unique item id to allow multiple same-product-with-different-variants
    const itemId = `${product.id}-${Date.now()}`;
    const newItem = { product, quantity, selectedVariants: variants, itemId };
    setOrderItems((prev) => [...prev, newItem]);
  };

  const updateQuantity = (itemId, change) => {
    setOrderItems((prev) =>
      prev
        .map((item) => {
          if (item.itemId === itemId) {
            const newQuantity = Math.max(0, item.quantity + change);
            return { ...item, quantity: newQuantity };
          }
          return item;
        })
        .filter((item) => item.quantity > 0)
    );
  };

  const removeItem = (itemId) => {
    setOrderItems((prev) => prev.filter((item) => item.itemId !== itemId));
  };

  const getItemTotal = (item) => {
    const variantsPrice = (item.selectedVariants || []).reduce(
      (s, v) => s + (v.price_modifier || 0),
      0
    );
    return (item.product.price + variantsPrice) * item.quantity;
  };

  const total = orderItems.reduce((sum, item) => sum + getItemTotal(item), 0);

  const toggleVariant = (variantId) => {
    const copy = new Set(selectedVariants);
    if (copy.has(variantId)) copy.delete(variantId);
    else copy.add(variantId);
    setSelectedVariants(copy);
  };

  const getSelectedVariantsList = () => {
    if (!selectedProduct || !selectedProduct.variants) return [];
    return selectedProduct.variants.filter((v) => selectedVariants.has(v.id));
  };

  const getVariantModalTotal = () => {
    if (!selectedProduct) return 0;
    const variantsPrice = getSelectedVariantsList().reduce(
      (s, v) => s + (v.price_modifier || 0),
      0
    );
    return (selectedProduct.price + variantsPrice) * variantQuantity;
  };

  const handleConfirmVariants = () => {
    if (!selectedProduct) return;
    const variantsList = getSelectedVariantsList();
    if (editingItem) {
      setOrderItems((prev) =>
        prev.map((it) =>
          it.itemId === editingItem.itemId
            ? { ...it, quantity: variantQuantity, selectedVariants: variantsList }
            : it
        )
      );
      setEditingItem(null);
    } else {
      addToOrder(selectedProduct, variantQuantity, variantsList);
    }
    setSelectedProduct(null);
    setSelectedVariants(new Set());
    setVariantQuantity(1);
  };

  const handleSubmit = async () => {
    if (!selectedTable || orderItems.length === 0) return;

    const productsPayload = orderItems.map((item) => {
      const prod = products.find((p) => String(p.id) === String(item.product.id));
      const price = prod ? Number(prod.price) : Number(item.product.price || 0);
      const quantity = Number(item.quantity);
      return {
        product_id: Number(item.product.id),
        price,
        quantity,
        total: price * quantity,
      };
    });

    const payload = {
      table_id: Number(selectedTable),
      status: selectedStatus,
      notes,
      products: productsPayload,
    };

    setLoading(true);
    setErrorBag({});
    try {
      // If parent passed an onCreate handler, call it. Otherwise just close.
      if (onCreate) await onCreate(payload);
    } catch (err) {
      if (err.response && err.response.data && err.response.data.errors) {
        setErrorBag(err.response.data.errors);
        toast.error(err.response.data.message || 'Error al crear orden');
      } else {
        toast.error(err.message || 'Error al crear orden');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setSelectedTable('');
    setSelectedStatus('Pendiente');
    setOrderItems([]);
    setSearchTerm('');
    setNotes('');
    setErrorBag({});
    onClose();
  };

  return (
    <>
      <Modal
        open={open}
        onClose={handleClose}
        title="Crear Orden"
        size="7xl"
        subtitle="Agrega productos y completa la información"
      >
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 p-6">
          {/* Left Column - Form Fields */}
          <div className="lg:col-span-2 space-y-6">
            {/* Mesa y Estado */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div>
                <label className="block">
                  <span className="text-sm font-medium text-slate-500 after:content-['*'] after:ml-0.5 after:text-red-500">
                    Mesa
                  </span>
                  <span className="relative mt-1.5 flex">
                    <Select
                      name="table_id"
                      options={tables.map((table) => ({
                        value: table.id,
                        label: table.code || table.name || `Mesa ${table.id}`,
                      }))}
                      value={
                        tables
                          .map((table) => ({
                            value: table.id,
                            label: table.code || table.name || `Mesa ${table.id}`,
                          }))
                          .find((opt) => String(opt.value) === String(selectedTable)) || null
                      }
                      onChange={(opt) => setSelectedTable(opt ? opt.value : '')}
                      className="w-full"
                      classNamePrefix="select"
                      placeholder="Selecciona una mesa"
                      isClearable={false}
                      isDisabled={loading}
                      noOptionsMessage={() => 'No hay mesas disponibles'}
                      styles={{
                        control: (base) => ({
                          ...base,
                          borderColor: errorBag.table_id
                            ? '#ef4444'
                            : !selectedTable
                              ? '#ef4444'
                              : '#16a34a',
                          boxShadow: 'none',
                        }),
                      }}
                    />
                  </span>
                </label>
                {errorBag.table_id ? (
                  <span className="text-sm text-red-500">{errorBag.table_id[0]}</span>
                ) : null}
              </div>

              <div>
                <label className="block">
                  <span className="text-sm font-medium text-slate-500 after:content-['*'] after:ml-0.5 after:text-red-500">
                    Estado
                  </span>
                  <span className="relative mt-1.5 flex">
                    <Select
                      name="status"
                      options={ORDER_STATUSES.map((s) => ({ value: s, label: s }))}
                      value={
                        ORDER_STATUSES.map((s) => ({ value: s, label: s })).find(
                          (opt) => opt.value === selectedStatus
                        ) || null
                      }
                      onChange={(opt) =>
                        setSelectedStatus(opt ? normalizeOrderStatus(opt.value) : '')
                      }
                      className="w-full"
                      classNamePrefix="select"
                      placeholder="Selecciona estado"
                      isClearable={false}
                      isDisabled={loading}
                      noOptionsMessage={() => 'No hay estados disponibles'}
                      styles={{
                        control: (base) => ({
                          ...base,
                          borderColor: errorBag.status
                            ? '#ef4444'
                            : !selectedStatus
                              ? '#ef4444'
                              : '#16a34a',
                          boxShadow: 'none',
                        }),
                      }}
                    />
                  </span>
                </label>
                {errorBag.status ? (
                  <span className="text-sm text-red-500">{errorBag.status[0]}</span>
                ) : null}
              </div>
            </div>

            {/* Productos Section */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Productos <span className="text-red-500">*</span>
              </label>
              <ProductGrid
                products={products}
                searchTerm={searchTerm}
                setSearchTerm={setSearchTerm}
                addToOrder={addToOrder}
                setSelectedProduct={setSelectedProduct}
                setSelectedVariants={setSelectedVariants}
                setVariantQuantity={setVariantQuantity}
                errorBag={errorBag}
              />
            </div>

            {/* Notas */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Notas adicionales
              </label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Instrucciones especiales, alergias, etc."
                rows={3}
                className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-custom-gold focus:border-transparent outline-none transition-all resize-none"
              />
              {errorBag.notes ? (
                <span className="text-sm text-red-500">{errorBag.notes[0]}</span>
              ) : null}
            </div>
          </div>

          {/* Right Column - Order Summary */}
          <div className="lg:col-span-1">
            <div className="sticky top-0 bg-slate-50 rounded-xl p-5 border border-slate-200">
              <div className="flex items-center gap-2 mb-4 pb-3 border-b border-slate-300">
                <ShoppingCart className="text-custom-gold" size={20} />
                <h3 className="text-lg font-bold text-slate-800">Resumen de Orden</h3>
              </div>

              {orderItems.length === 0 ? (
                <div className="text-center py-8">
                  <ShoppingCart className="mx-auto text-slate-300 mb-2" size={48} />
                  <p className="text-slate-500 text-sm">No hay productos agregados</p>
                </div>
              ) : (
                <div className="space-y-3 mb-4 max-h-[400px] overflow-y-auto pr-2">
                  {orderItems.map((item) => (
                    <div
                      key={item.itemId}
                      className="p-3 bg-white rounded-lg border border-slate-200"
                    >
                      <div className="flex items-start gap-3 mb-2">
                        {item.product.uploads[0]?.url ? (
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
                            {item.product.currency_symbol} {''} {item.product.price} ×{' '}
                            {item.quantity}
                          </p>
                        </div>
                        <div className="flex flex-col items-end gap-2">
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              aria-label="Disminuir cantidad"
                              title="Disminuir cantidad"
                              onClick={() => updateQuantity(item.itemId, -1)}
                              className="py-1 px-2 cursor-pointer bg-slate-100 rounded"
                            >
                              -
                            </button>
                            <span className="font-semibold">{item.quantity}</span>
                            <button
                              type="button"
                              aria-label="Aumentar cantidad"
                              title="Aumentar cantidad"
                              onClick={() => updateQuantity(item.itemId, 1)}
                              className="py-1 px-2 cursor-pointer bg-custom-brown text-white rounded"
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
                              className="text-xs cursor-pointer text-blue-600 hover:underline mr-2"
                            >
                              Editar
                            </button>
                            <button
                              type="button"
                              aria-label="Eliminar item"
                              title="Eliminar item"
                              onClick={() => removeItem(item.itemId)}
                              className="text-xs cursor-pointer text-red-600 hover:underline"
                            >
                              Eliminar
                            </button>
                          </div>
                        </div>
                      </div>

                      {item.selectedVariants && item.selectedVariants.length > 0 && (
                        <div className="pl-3 mb-2 space-y-1">
                          {item.selectedVariants.map((variant) => (
                            <div
                              key={variant.id}
                              className="flex items-center justify-between text-xs"
                            >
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
                    title="Crear Orden"
                    onClick={handleSubmit}
                    disabled={!selectedTable || orderItems.length === 0 || loading}
                    className="w-full cursor-pointer px-4 py-3 bg-custom-gold hover:bg-custom-gold/70 disabled:bg-slate-300 disabled:cursor-not-allowed text-white font-medium rounded-lg transition-colors shadow-lg hover:shadow-xl disabled:shadow-none"
                  >
                    {loading ? 'Creando...' : 'Crear Orden'}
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
        </div>
      </Modal>
      <VariantModal
        product={selectedProduct}
        isOpen={!!selectedProduct}
        editingItem={editingItem}
        selectedVariants={selectedVariants}
        onToggleVariant={toggleVariant}
        quantity={variantQuantity}
        onIncrease={() => setVariantQuantity(variantQuantity + 1)}
        onDecrease={() => setVariantQuantity(Math.max(1, variantQuantity - 1))}
        onClose={() => {
          setSelectedProduct(null);
          setEditingItem(null);
          setSelectedVariants(new Set());
          setVariantQuantity(1);
        }}
        onConfirm={handleConfirmVariants}
        getModalTotal={getVariantModalTotal}
      />
    </>
  );
}

CreateOrderModal.propTypes = {
  open: PropTypes.bool,
  onClose: PropTypes.func.isRequired,
  onCreate: PropTypes.func,
};
