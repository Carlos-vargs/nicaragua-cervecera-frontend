import { useState, useEffect, useMemo } from 'react';
import { Search, Plus, ShoppingCart } from 'lucide-react';
import PropTypes from 'prop-types';
import { toast } from 'react-toastify';
import Modal from '../../Modal';
import axiosClient from '../../../services/axios';
import Select from 'react-select';
import VariantModal from './VariantModal';
import { ORDER_STATUSES, normalizeOrderStatus } from '../../../constants/orders';

export default function EditOrderModal({ open = false, onClose, order, onSave }) {
  // Core state mirroring CreateOrderModal with pre-filled order data
  const [tables, setTables] = useState([]);
  const [products, setProducts] = useState([]);
  const [selectedTable, setSelectedTable] = useState(order?.table?.id || '');
  const [selectedStatus, setSelectedStatus] = useState(
    normalizeOrderStatus(order?.status) || 'Pendiente'
  );
  const [notes, setNotes] = useState(order?.notes || '');
  const [orderItems, setOrderItems] = useState([]); // {product, quantity, selectedVariants, itemId}
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorBag, setErrorBag] = useState({});
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [selectedVariants, setSelectedVariants] = useState(new Set());
  const [variantQuantity, setVariantQuantity] = useState(1);
  const [editingItem, setEditingItem] = useState(null);
  const [fullOrderLoaded, setFullOrderLoaded] = useState(false);

  // Fetch full order details if incoming order prop is partial (async/await version)
  useEffect(() => {
    if (!open) return;
    if (!order?.id) return; // need id to fetch
    if (fullOrderLoaded) return; // avoid duplicate
    let active = true;
    (async () => {
      try {
        const res = await axiosClient.get(`/orders/${order.id}`);
        if (!active) return;
        console.log({ res });
        const data = res.data?.data || res.data || {};
        if (data.table?.id) setSelectedTable(data.table.id);
        if (data.status) setSelectedStatus(normalizeOrderStatus(data.status));
        if (typeof data.notes === 'string') setNotes(data.notes);
        if (Array.isArray(data.products)) {
          setOrderItems(
            data.products.map((p) => {
              const base = {
                id: p.product_id || p.id,
                name: p.name || p.product?.name || `Producto ${p.product_id || p.id}`,
                price: p.price || p.product?.price || 0,
                image: p.image || p.product?.image,
                variants: p.product?.variants || p.variants,
              };
              return {
                product: base,
                quantity: p.quantity || 1,
                selectedVariants: p.variants || [],
                itemId: `${base.id}-full-${Math.random().toString(36).slice(2, 8)}`,
              };
            })
          );
        }
        setFullOrderLoaded(true);
      } catch {
        // silent fail
      }
    })();
    return () => {
      active = false;
    };
  }, [open, order, fullOrderLoaded]);

  // 2. Fetch tables + products (async/await) and enrich existing preloaded items
  useEffect(() => {
    if (!open) return;
    let mounted = true;
    (async () => {
      setLoading(true);
      try {
        const [tablesRes, productsRes] = await Promise.all([
          axiosClient.get('/tables'),
          axiosClient.get('/products'),
        ]);
        if (!mounted) return;
        const tablesData = tablesRes.data?.data || [];
        const productsData = productsRes.data?.data || [];
        setTables(tablesData);
        setProducts(productsData);
        setOrderItems((prev) =>
          prev.map((it) => {
            const full = productsData.find((p) => String(p.id) === String(it.product.id));
            if (!full) return it;
            return {
              ...it,
              product: {
                id: full.id,
                name: full.name,
                price: full.price,
                image: full.image,
                variants: full.variants,
              },
            };
          })
        );
      } catch {
        if (mounted) {
          setTables([]);
          setProducts([]);
        }
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, [open, order]);

  // Re-sync basic fields if order prop changes while open
  useEffect(() => {
    if (!open) return;
    setSelectedTable(order?.table?.id || '');
    setSelectedStatus(normalizeOrderStatus(order?.status) || 'Pendiente');
    setNotes(order?.notes || '');
  }, [order, open]);

  const filteredProducts = useMemo(() => {
    return products.filter((product) =>
      (product.name || '').toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [searchTerm, products]);

  const addToOrder = (product, quantity = 1, variants = []) => {
    const itemId = `${product.id}-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`;
    setOrderItems((prev) => [...prev, { product, quantity, selectedVariants: variants, itemId }]);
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
      (s, v) => s + (v.priceModifier || 0),
      0
    );
    return (Number(item.product.price) + variantsPrice) * item.quantity;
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
    const variantsPrice = getSelectedVariantsList().reduce((s, v) => s + (v.priceModifier || 0), 0);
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
    // Validate product ids before building payload
    const invalid = orderItems.find(
      (it) => it?.product?.id === undefined || it?.product?.id === null || it?.product?.id === ''
    );
    if (invalid) {
      toast.error('Hay un producto sin ID válido, recarga los productos antes de guardar.');
      return;
    }
    const productsPayload = orderItems
      .map((item) => {
        const resolvedId = item.product?.id;
        if (resolvedId === undefined || resolvedId === null || resolvedId === '') return null;
        const prod = products.find((p) => String(p.id) === String(resolvedId));
        const price = prod ? Number(prod.price) : Number(item.product.price || 0);
        const quantity = Number(item.quantity);
        return {
          product_id: Number(resolvedId),
          price,
          quantity,
          total: price * quantity,
        };
      })
      .filter(Boolean);
    if (!productsPayload.length) {
      toast.error('No hay productos válidos para guardar.');
      return;
    }
    const payload = {
      table_id: Number(selectedTable),
      status: selectedStatus,
      notes,
      products: productsPayload,
    };
    setLoading(true);
    setErrorBag({});
    try {
      if (onSave) await onSave(payload);
      onClose();
    } catch (err) {
      if (err.response && err.response.data && err.response.data.errors) {
        setErrorBag(err.response.data.errors);
        toast.error(err.response.data.message || 'Error al guardar orden');
      } else {
        toast.error(err.message || 'Error al guardar orden');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setSelectedTable(order?.table?.id || '');
    setSelectedStatus(order?.status || 'Pendiente');
    setNotes(order?.notes || '');
    // Keep order items when closing? For clarity, reset to original order
    if (order?.products && products.length) {
      const mapped = order.products
        .map((p) => {
          const baseId = p.product_id ?? p.id ?? p.product?.id;
          if (baseId === undefined || baseId === null || baseId === '') return null;
          const prod = products.find((prod) => String(prod.id) === String(baseId));
          const productObj = prod || {
            id: baseId,
            name: p.name || p.product?.name || `Producto ${baseId}`,
            price: p.price || p.product?.price || 0,
            image: p.image || p.product?.image,
            variants: p.product?.variants || p.variants,
          };
          return {
            product: productObj,
            quantity: p.quantity,
            selectedVariants: p.variants || [],
            itemId: `${productObj.id}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          };
        })
        .filter(Boolean);
      setOrderItems(mapped);
    }
    setSearchTerm('');
    setErrorBag({});
    setSelectedProduct(null);
    setSelectedVariants(new Set());
    setVariantQuantity(1);
    setEditingItem(null);
    onClose();
  };

  return (
    <>
      <Modal
        open={open}
        onClose={handleClose}
        title="Editar Orden"
        size="7xl"
        subtitle="Modifica productos y actualiza la información"
      >
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 p-6">
          {/* Left Column */}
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
            {/* Productos */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Productos <span className="text-red-500">*</span>
              </label>
              {/* Search Bar */}
              <div className="relative mb-4">
                <Search
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  size={20}
                />
                <input
                  type="text"
                  placeholder="Buscar productos..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-custom-gold focus:border-transparent outline-none transition-all"
                />
              </div>
              {/* Products Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 max-h-96 overflow-y-auto pr-2 rounded-lg p-2 bg-white mt-1.5">
                {filteredProducts.map((product) => (
                  <div
                    key={product.id}
                    onClick={() => {
                      if (product.variants && product.variants.length > 0) {
                        setSelectedProduct(product);
                        setSelectedVariants(new Set());
                        setVariantQuantity(1);
                      } else {
                        addToOrder(product, 1, []);
                      }
                    }}
                    className="border border-slate-200 rounded-xl overflow-hidden hover:border-custom-gold hover:shadow-lg transition-all cursor-pointer bg-white group"
                  >
                    <div className="relative h-40 overflow-hidden bg-slate-100">
                      <img
                        src={product.image || '/logo.png'}
                        alt={product.name}
                        onError={(e) => {
                          e.currentTarget.src = '/logo.png';
                        }}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        loading="lazy"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                    </div>
                    <div className="p-4">
                      <div className="h-14">
                        <h4 className="font-semibold text-slate-800 mb-1 line-clamp-1">
                          {product.name}
                        </h4>
                        {product.description && (
                          <p className="text-xs h-8 text-slate-600 mb-2 line-clamp-2">
                            {product.description}
                          </p>
                        )}
                      </div>
                      <div className="flex h-11 flex-col items-start justify-between my-3">
                        <span className="text-xl font-bold text-custom-brown">
                          ${product.price}
                        </span>
                        {product.variants && product.variants.length > 0 && (
                          <span className="text-xs text-custom-brown font-medium">
                            {product.variants.length} variante
                            {product.variants.length > 1 ? 's' : ''} disponible
                            {product.variants.length > 1 ? 's' : ''}
                          </span>
                        )}
                      </div>
                      <button
                        title="Agregar producto"
                        onClick={(e) => {
                          e.stopPropagation();
                          if (product.variants && product.variants.length > 0) {
                            setSelectedProduct(product);
                            setSelectedVariants(new Set());
                            setVariantQuantity(1);
                          } else {
                            addToOrder(product, 1, []);
                          }
                        }}
                        className="flex cursor-pointer w-full justify-center items-center gap-1.5 px-3 py-1.5 bg-custom-gold hover:bg-custom-gold/80 text-white rounded-lg transition-colors text-sm font-medium"
                      >
                        <Plus size={16} /> Agregar
                      </button>
                    </div>
                  </div>
                ))}
              </div>
              {errorBag.products ? (
                <span className="text-sm text-red-500 block mt-2">{errorBag.products[0]}</span>
              ) : null}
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
          {/* Right Column - Summary */}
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
                        {item.product.image ? (
                          <img
                            src={item.product.image}
                            alt={item.product.name}
                            className="w-12 h-12 rounded object-cover"
                          />
                        ) : null}
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-slate-800 text-sm truncate">
                            {item.product.name}
                          </p>
                          <p className="text-xs text-slate-600">
                            ${item.product.price} × {item.quantity}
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
                                ${variant.priceModifier?.toFixed(2) || '0.00'}
                              </span>
                            </div>
                          ))}
                        </div>
                      )}
                      <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                        <p className="text-sm font-bold text-custom-brown">
                          ${getItemTotal(item).toFixed(2)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
              <div className="border-t border-slate-300 pt-4 mt-4">
                <div className="flex justify-between items-center mb-4">
                  <span className="text-lg font-bold text-slate-800">Total:</span>
                  <span className="text-2xl font-bold text-custom-brown">${total.toFixed(2)}</span>
                </div>
                <div className="space-y-2">
                  <button
                    type="button"
                    title="Guardar Cambios"
                    onClick={handleSubmit}
                    disabled={!selectedTable || orderItems.length === 0 || loading}
                    className="w-full cursor-pointer px-4 py-3 bg-custom-gold hover:bg-custom-gold/70 disabled:bg-slate-300 disabled:cursor-not-allowed text-white font-medium rounded-lg transition-colors shadow-lg hover:shadow-xl disabled:shadow-none"
                  >
                    {loading ? 'Guardando...' : 'Guardar Cambios'}
                  </button>
                  <button
                    title="Cancelar"
                    type="button"
                    onClick={handleClose}
                    className="w-full cursor-pointer px-4 py-3 bg-white hover:bg-slate-100 text-slate-700 font-medium rounded-lg border border-slate-300 transition-colors"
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

EditOrderModal.propTypes = {
  open: PropTypes.bool,
  onClose: PropTypes.func.isRequired,
  order: PropTypes.object,
  onSave: PropTypes.func,
};
