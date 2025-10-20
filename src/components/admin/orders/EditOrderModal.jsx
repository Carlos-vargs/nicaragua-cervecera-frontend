import { useState, useEffect } from 'react';
import { useDebounce } from 'use-debounce';
import ProductGrid from './ProductGrid';
import OrderSummary from './OrderSummary';
import PropTypes from 'prop-types';
import { toast } from 'react-toastify';
import Modal from '../../Modal';
import axiosClient from '../../../services/axios';
import Select from 'react-select';
import VariantModal from './VariantModal';
import { ORDER_STATUSES, normalizeOrderStatus } from '../../../constants/orders';

export default function EditOrderModal({ open = false, onClose, order, onSave }) {
  const isBilled = normalizeOrderStatus(order?.status) === 'Facturado';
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
  const [debouncedSearchTerm] = useDebounce(searchTerm, 400);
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

  // Re-sync basic fields if order prop changes while open
  useEffect(() => {
    if (!open) return;
    setSelectedTable(order?.table?.id || '');
    setSelectedStatus(normalizeOrderStatus(order?.status) || 'Pendiente');
    setNotes(order?.notes || '');
  }, [order, open]);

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
      (s, v) => s + (v.price_modifier || 0),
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
                      isDisabled={loading || isBilled}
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
                      isDisabled={loading || isBilled}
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
              <ProductGrid
                products={products}
                searchTerm={searchTerm}
                setSearchTerm={isBilled ? () => {} : setSearchTerm}
                addToOrder={isBilled ? () => {} : addToOrder}
                setSelectedProduct={isBilled ? () => {} : setSelectedProduct}
                setSelectedVariants={isBilled ? () => {} : setSelectedVariants}
                setVariantQuantity={isBilled ? () => {} : setVariantQuantity}
                errorBag={errorBag}
                disabled={isBilled}
                isBilled={isBilled}
              />
            </div>
            {/* Notas */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Notas adicionales
              </label>
              <textarea
                value={notes}
                onChange={isBilled ? () => {} : (e) => setNotes(e.target.value)}
                placeholder="Instrucciones especiales, alergias, etc."
                rows={3}
                className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-custom-gold focus:border-transparent outline-none transition-all resize-none"
                disabled={isBilled}
              />
              {errorBag.notes ? (
                <span className="text-sm text-red-500">{errorBag.notes[0]}</span>
              ) : null}
            </div>
          </div>
          <OrderSummary
            orderItems={orderItems}
            getItemTotal={getItemTotal}
            total={total}
            updateQuantity={isBilled ? () => {} : updateQuantity}
            setEditingItem={isBilled ? () => {} : setEditingItem}
            setSelectedProduct={isBilled ? () => {} : setSelectedProduct}
            setSelectedVariants={isBilled ? () => {} : setSelectedVariants}
            setVariantQuantity={isBilled ? () => {} : setVariantQuantity}
            removeItem={isBilled ? () => {} : removeItem}
            handleSubmit={isBilled ? () => {} : handleSubmit}
            handleClose={handleClose}
            loading={loading}
            selectedTable={selectedTable}
            isEdit
            disabled={isBilled}
            isBilled={isBilled}
          />
        </div>
      </Modal>
      <VariantModal
        product={selectedProduct}
        isOpen={!!selectedProduct}
        editingItem={editingItem}
        selectedVariants={selectedVariants}
        onToggleVariant={isBilled ? () => {} : toggleVariant}
        quantity={variantQuantity}
        onIncrease={isBilled ? () => {} : () => setVariantQuantity(variantQuantity + 1)}
        onDecrease={
          isBilled ? () => {} : () => setVariantQuantity(Math.max(1, variantQuantity - 1))
        }
        onClose={() => {
          setSelectedProduct(null);
          setEditingItem(null);
          setSelectedVariants(new Set());
          setVariantQuantity(1);
        }}
        onConfirm={isBilled ? () => {} : handleConfirmVariants}
        getModalTotal={getVariantModalTotal}
        disabled={isBilled}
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
