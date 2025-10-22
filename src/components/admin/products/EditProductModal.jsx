import { useState, useEffect } from 'react';
import { useDebounce } from 'use-debounce';
import PropTypes from 'prop-types';
import Modal from '../../Modal';
import { toast } from 'react-toastify';
import Select from 'react-select';
import FilePondUploader from '../../FilePondUploader';
import axiosClient from '../../../services/axios';
import { getVariants, createVariant } from '../../../services/variants';
import { Plus, Tag, Search, X, Check } from 'lucide-react';

const typeOptions = [
  { value: 'comida', label: 'Comida' },
  { value: 'bebida', label: 'Bebida' },
];
const discountTypeOptions = [
  { value: 'percentage', label: 'Porcentaje' },
  { value: 'fixed', label: 'Fijo' },
];
const currencyOptions = [
  { value: 'NIO', label: 'NIO' },
  // { value: 'USD', label: 'USD' },
];

const initialForm = {
  name: '',
  description: '',
  price: '',
  stock: '',
  type: '',
  discount_type: '',
  discount_value: '',
  currency: 'NIO',
};

const EditProductModal = ({ open, onClose, product, onSave }) => {
  const [form, setForm] = useState(initialForm);
  const [errorBag, setErrorBag] = useState({});
  const [loading, setLoading] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState([]);
  // Variantes
  const [allVariants, setAllVariants] = useState([]);
  const [selectedVariantIds, setSelectedVariantIds] = useState([]);
  const [newVariantName, setNewVariantName] = useState('');
  const [newVariantPrice, setNewVariantPrice] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [showNewVariantForm, setShowNewVariantForm] = useState(false);
  const [debouncedVariantSearch] = useDebounce(searchQuery, 400);

  useEffect(() => {
    if (product) {
      setForm({
        name: product.name || '',
        description: product.description || '',
        price: product.price || '',
        stock: product.stock || '',
        type: product.type || '',
        discount_type: product.discount_type || '',
        discount_value: product.discount_value || '',
        currency: product.currency || 'NIO',
      });

      setSelectedVariantIds(product.variants ? product.variants.map((v) => v.id) : []);
      setSelectedFiles(product.uploads ? product.uploads.map((f) => f.id) : []);
      setErrorBag({});
    } else {
      setForm(initialForm);
      setErrorBag({});
      setSelectedVariantIds([]);
      setNewVariantName('');
      setNewVariantPrice('');
    }
  }, [product, open]);

  // Si abrimos el modal de edición y no tenemos imágenes cargadas, obtener el detalle del producto
  useEffect(() => {
    const fetchProduct = async () => {
      if (open && product?.id && (!product.uploads || product.uploads.length === 0)) {
        try {
          const { data } = await axiosClient.get(`/products/${product.id}`);
          const payload = data?.data || {};
          if (Array.isArray(payload.variants)) {
            setSelectedVariantIds(payload.variants.map((v) => v.id));
          }
        } catch {
          toast.error('No se pudo cargar el detalle del producto desde el servidor');
        }
      }
    };
    fetchProduct();
  }, [open, product]);

  // Cargar catálogo de variantes al abrir
  useEffect(() => {
    const loadAll = async () => {
      try {
        const list = await getVariants();
        const arr = Array.isArray(list) ? list : [];
        setAllVariants(arr);
      } catch {
        console.log('No se pudieron cargar las variantes desde el servidor');
      }
    };
    if (open) loadAll();
  }, [open]);

  // Buscar variantes en el servidor cuando cambia la búsqueda
  useEffect(() => {
    const search = async () => {
      try {
        if (!open) return;
        const q = (debouncedVariantSearch || '').trim();
        const list = !q ? await getVariants() : await getVariants({ search: q });
        setAllVariants(Array.isArray(list) ? list : []);
      } catch {
        toast.error('No se pudieron cargar las variantes desde el servidor');
      }
    };
    search();
  }, [open, debouncedVariantSearch]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleTypeChange = (selectedOption) => {
    setForm((prev) => ({ ...prev, type: selectedOption ? selectedOption.value : '' }));
    if (!selectedOption) {
      setErrorBag((prev) => ({ ...prev, type: ['Debes seleccionar un tipo de producto.'] }));
    } else {
      setErrorBag((prev) => {
        const { type, ...rest } = prev;
        void type;
        return rest;
      });
    }
  };

  const handleDiscountTypeChange = (selectedOption) => {
    setForm((prev) => ({ ...prev, discount_type: selectedOption ? selectedOption.value : '' }));
    if (selectedOption && !form.discount_value) {
      setErrorBag((prev) => ({
        ...prev,
        discount_value: ['Debes ingresar un valor de descuento.'],
      }));
    } else {
      setErrorBag((prev) => {
        const { discount_value, ...rest } = prev;
        void discount_value;
        return rest;
      });
    }
    if (!selectedOption && form.discount_value) {
      setErrorBag((prev) => ({
        ...prev,
        discount_type: ['Debes seleccionar un tipo de descuento.'],
      }));
    } else {
      setErrorBag((prev) => {
        const { discount_type, ...rest } = prev;
        void discount_type;
        return rest;
      });
    }
  };

  const handleCurrencyChange = (selectedOption) => {
    setForm((prev) => ({ ...prev, currency: selectedOption ? selectedOption.value : '' }));
    if (!selectedOption) {
      setErrorBag((prev) => ({ ...prev, currency: ['Debes seleccionar una moneda.'] }));
    } else {
      setErrorBag((prev) => {
        const { currency, ...rest } = prev;
        void currency;
        return rest;
      });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrorBag({});
    try {
      const payload = {
        ...form,
        files: selectedFiles,
        variants: selectedVariantIds,
      };

      await onSave(payload);
      setErrorBag({});
      onClose();
    } catch (err) {
      if (err.response && err.response.data && err.response.data.errors) {
        setErrorBag(err.response.data.errors);
        toast.error(err.response.data.message || 'Error al guardar el producto');
      } else {
        toast.error(err.message || 'Error al guardar el producto');
      }
    } finally {
      setLoading(false);
    }
  };

  // Crear variante (no editable, solo crear o seleccionar)
  const addVariant = async () => {
    if (!newVariantName.trim()) return;
    try {
      const created = await createVariant({
        name: newVariantName.trim(),
        price_modifier: newVariantPrice,
        currency: form.currency || 'NIO',
      });
      // Mostrar inmediatamente si coincide con la búsqueda actual (o si no hay búsqueda)
      const q = (searchQuery || '').trim().toLowerCase();
      if (!q || (created.name || '').toLowerCase().includes(q)) {
        setAllVariants((prev) => [created, ...prev]);
      }
      setSelectedVariantIds((prev) => [...new Set([...(prev || []), created.id])]);
      setNewVariantName('');
      setNewVariantPrice('');
      toast.success('Variante creada');
    } catch (err) {
      toast.error(err.response?.data?.message || 'No se pudo crear la variante');
    }
  };

  // Helpers para la UI de variantes (nuevo diseño)
  const isVariantSelected = (id) => selectedVariantIds.includes(id);

  const toggleVariant = (variant) => {
    setSelectedVariantIds((prev) =>
      prev.includes(variant.id) ? prev.filter((vid) => vid !== variant.id) : [...prev, variant.id]
    );
  };

  const removeVariant = (id) => {
    setSelectedVariantIds((prev) => prev.filter((vid) => vid !== id));
  };

  const addCustomVariant = async () => {
    if (!newVariantName.trim()) return;
    await addVariant();
    setShowNewVariantForm(false);
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={product ? 'Editar producto' : 'Añadir producto'}
      size="7xl"
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        {/* Contenido */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Columna Izquierda - Info Básica */}
          <div className="space-y-5">
            {/* Nombre */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Nombre <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="Nombre del producto"
                className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-custom-gold focus:border-transparent outline-none transition-all ${
                  errorBag.name
                    ? 'border-red-500'
                    : 'border-slate-300 hover:border-custom-gold text-slate-600'
                }`}
                required
                autoComplete="off"
              />
              {errorBag.name && <p className="text-red-500 text-xs mt-1">{errorBag.name[0]}</p>}
            </div>

            {/* Precio y Moneda */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Precio <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-600 font-medium">
                    {form.currency === 'USD' ? '$' : 'C$'}
                  </span>
                  <input
                    type="number"
                    step="0.01"
                    min="0.01"
                    name="price"
                    value={form.price}
                    onChange={handleChange}
                    placeholder="0.00"
                    className={`w-full pl-8 pr-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-custom-gold focus:border-transparent outline-none transition-all ${
                      errorBag.price
                        ? 'border-red-500'
                        : 'border-slate-300 hover:border-custom-gold text-slate-600'
                    }`}
                    autoComplete="off"
                    required
                  />
                </div>
                {errorBag.price && <p className="text-red-500 text-xs mt-1">{errorBag.price[0]}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Moneda <span className="text-red-500">*</span>
                </label>
                <Select
                  name="currency"
                  options={currencyOptions}
                  value={currencyOptions.find((opt) => opt.value === form.currency) || null}
                  onChange={handleCurrencyChange}
                  className="mt-1"
                  classNamePrefix="select"
                  placeholder="Selecciona moneda"
                  isClearable={false}
                  styles={{
                    control: (base) => ({
                      ...base,
                      borderColor: errorBag.currency
                        ? '#ef4444'
                        : form.currency
                          ? '#d1d5db'
                          : '#d1d5db',
                      boxShadow: 'none',
                    }),
                    valueContainer: (base) => ({
                      ...base,
                      padding: '5px 8px',
                    }),
                  }}
                  noOptionsMessage={() => 'No hay monedas disponibles'}
                />
                {errorBag.currency && (
                  <p className="text-red-500 text-xs mt-1 ">{errorBag.currency[0]}</p>
                )}
              </div>
            </div>

            {/* Stock y Tipo */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Stock <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  name="stock"
                  min={0}
                  value={form.stock}
                  onChange={handleChange}
                  placeholder="0"
                  className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-custom-gold focus:border-transparent outline-none transition-all ${
                    errorBag.stock
                      ? 'border-red-500'
                      : 'border-slate-300 hover:border-custom-gold text-slate-600'
                  }`}
                  autoComplete="off"
                  required
                />
                {errorBag.stock && <p className="text-red-500 text-xs mt-1">{errorBag.stock[0]}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Tipo <span className="text-red-500">*</span>
                </label>
                <Select
                  name="type"
                  options={typeOptions}
                  value={typeOptions.find((opt) => opt.value === form.type) || null}
                  onChange={handleTypeChange}
                  className="mt-1"
                  classNamePrefix="select"
                  placeholder="Selecciona tipo de producto"
                  isClearable={false}
                  styles={{
                    control: (base) => ({
                      ...base,
                      borderColor: errorBag.type ? '#ef4444' : form.type ? '#d1d5db' : '#d1d5db',
                      boxShadow: 'none',
                    }),
                    valueContainer: (base) => ({
                      ...base,
                      padding: '5px 8px',
                    }),
                  }}
                  noOptionsMessage={() => 'No hay tipos disponibles'}
                />
                {errorBag.type && <p className="text-red-500 text-xs mt-1">{errorBag.type[0]}</p>}
              </div>
            </div>

            {/* Descuentos */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Tipo de Descuento
                </label>
                <Select
                  name="discount_type"
                  options={discountTypeOptions}
                  value={
                    discountTypeOptions.find((opt) => opt.value === form.discount_type) || null
                  }
                  onChange={handleDiscountTypeChange}
                  className="mt-1"
                  classNamePrefix="select"
                  placeholder="Selecciona tipo"
                  isClearable={true}
                  styles={{
                    control: (base) => ({
                      ...base,
                      borderColor: errorBag.discount_type ? '#ef4444' : '#d1d5db',
                      boxShadow: 'none',
                    }),
                    valueContainer: (base) => ({
                      ...base,
                      padding: '5px 8px',
                    }),
                  }}
                  noOptionsMessage={() => 'No hay tipos disponibles'}
                />
                {errorBag.discount_type && (
                  <p className="text-red-500 text-xs mt-1">{errorBag.discount_type[0]}</p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Valor de Descuento
                </label>
                <input
                  type="number"
                  name="discount_value"
                  min={0}
                  step="0.01"
                  value={form.discount_value}
                  onChange={handleChange}
                  placeholder="0.00"
                  className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-custom-gold focus:border-transparent outline-none transition-all ${
                    errorBag.discount_value
                      ? 'border-red-500'
                      : 'border-slate-300 hover:border-custom-gold text-slate-600'
                  }`}
                  autoComplete="off"
                />
                {errorBag.discount_value && (
                  <p className="text-red-500 text-xs mt-1">{errorBag.discount_value[0]}</p>
                )}
              </div>
            </div>

            {/* Descripción */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Descripción</label>
              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                placeholder="Describe el producto..."
                rows={4}
                className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-custom-gold focus:border-transparent outline-none transition-all resize-none hover:border-custom-gold text-slate-600"
              />
            </div>

            {/* Imágenes / Archivos */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Imágenes</label>
              <div className="space-y-3">
                <FilePondUploader
                  files={product?.uploads || []}
                  readOnly={false}
                  onUploadedIdsChange={(ids) =>
                    setSelectedFiles([...new Set([...(selectedFiles || []), ...ids])])
                  }
                  onDeleteUploadedId={(id) => {
                    setSelectedFiles([...selectedFiles.filter((fid) => fid !== Number(id))]);
                  }}
                />
                {errorBag['files'] && (
                  <p className="text-red-500 text-xs">{errorBag['files'][0]}</p>
                )}
                {errorBag['files.*'] && (
                  <p className="text-red-500 text-xs">{errorBag['files.*'][0]}</p>
                )}
              </div>
            </div>
          </div>

          {/* Right Column - Variants */}
          <div className="space-y-5">
            <div className="bg-slate-50 rounded-xl p-5 border border-slate-200 h-full">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-lg font-bold text-slate-800 mb-1">Variantes del Producto</h3>
                  <p className="text-sm text-slate-600">
                    Selecciona o crea opciones personalizables
                  </p>
                </div>
                <div className="flex items-center gap-1 px-2 py-1 bg-custom-gold text-custom-brown rounded-lg text-xs font-medium">
                  <Tag size={14} />
                  {selectedVariantIds.length}
                </div>
              </div>

              {/* Search Bar */}
              <div className="relative mb-4">
                <Search
                  size={18}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Buscar variantes disponibles..."
                  className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-custom-gold focus:border-transparent outline-none transition-all text-sm hover:border-custom-gold text-slate-600"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  >
                    <X size={16} />
                  </button>
                )}
              </div>

              {/* Available Variants */}
              <div className="space-y-2 max-h-64 overflow-y-auto mb-4 pr-2">
                {allVariants.length > 0 ? (
                  allVariants.map((variant) => {
                    const isSelected = isVariantSelected(variant.id);
                    const symbol = (variant.currency || 'NIO') === 'USD' ? '$' : 'C$';
                    const price = Number(variant.price_modifier || 0);
                    return (
                      <button
                        key={variant.id}
                        type="button"
                        onClick={() => toggleVariant(variant)}
                        className={`w-full flex items-center justify-between p-3 rounded-lg border-2 transition-all ${
                          isSelected
                            ? 'border-custom-gold bg-custom-gold/10'
                            : 'border-slate-200 bg-white hover:border-custom-gold'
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
                          <span
                            className={`font-medium text-sm ${
                              isSelected ? 'text-custom-brown' : 'text-slate-800'
                            }`}
                          >
                            {variant.name}
                          </span>
                        </div>
                        <span
                          className={`text-sm font-semibold ${
                            isSelected ? 'text-custom-brown' : 'text-slate-600'
                          }`}
                        >
                          {price > 0 ? '+' : ''}
                          {symbol}
                          {price.toFixed(2)}
                        </span>
                      </button>
                    );
                  })
                ) : (
                  <div className="text-center py-8">
                    <Search size={48} className="mx-auto text-slate-300 mb-2" />
                    <p className="text-slate-500 text-sm">No se encontraron variantes</p>
                    <p className="text-slate-400 text-xs mt-1">Intenta con otra búsqueda</p>
                  </div>
                )}
              </div>

              {/* Create New Variant */}
              <div className="border-t border-slate-300 pt-4">
                {!showNewVariantForm ? (
                  <button
                    type="button"
                    onClick={() => setShowNewVariantForm(true)}
                    className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-white hover:bg-custom-gold/5 border-2 border-dashed border-slate-300 hover:border-custom-gold text-slate-600 hover:text-custom-brown rounded-lg transition-all font-medium"
                  >
                    <Plus size={18} />
                    Crear variante personalizada
                  </button>
                ) : (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between mb-2">
                      <p className="text-sm font-medium text-slate-700">Nueva variante</p>
                      <button
                        type="button"
                        onClick={() => {
                          setShowNewVariantForm(false);
                          setNewVariantName('');
                          setNewVariantPrice('');
                        }}
                        className="text-slate-400 hover:text-slate-600"
                      >
                        <X size={16} />
                      </button>
                    </div>
                    <input
                      type="text"
                      value={newVariantName}
                      onChange={(e) => setNewVariantName(e.target.value)}
                      placeholder="Nombre de la variante"
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-custom-gold focus:border-transparent outline-none transition-all text-sm"
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && newVariantName.trim()) {
                          e.preventDefault();
                          addCustomVariant();
                        }
                      }}
                    />
                    <div className="flex gap-2">
                      <div className="relative flex-1">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-600 text-sm">
                          {form.currency === 'USD' ? '$' : 'C$'}
                        </span>
                        <input
                          type="number"
                          step="0.01"
                          value={newVariantPrice}
                          onChange={(e) => setNewVariantPrice(e.target.value)}
                          placeholder="Precio"
                          className="w-full pl-7 pr-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-custom-gold focus:border-transparent outline-none transition-all text-sm"
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' && newVariantName.trim()) {
                              e.preventDefault();
                              addCustomVariant();
                            }
                          }}
                        />
                      </div>
                      <button
                        type="button"
                        onClick={addCustomVariant}
                        disabled={!newVariantName.trim()}
                        className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 disabled:cursor-not-allowed text-white rounded-lg transition-colors font-medium flex items-center gap-1.5 text-sm"
                      >
                        <Check size={16} />
                        Añadir
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Selected Variants Summary */}
              {allVariants.filter((v) => selectedVariantIds.includes(v.id)).length > 0 && (
                <div className="mt-4 p-3 bg-white border border-slate-200 rounded-lg">
                  <p className="text-xs font-medium text-slate-700 mb-2">
                    Variantes seleccionadas:
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {allVariants
                      .filter((v) => selectedVariantIds.includes(v.id))
                      .map((variant) => (
                        <div
                          key={variant.id}
                          className="inline-flex items-center gap-1 px-2 py-1 bg-custom-gold/30 text-custom-brown rounded text-xs"
                        >
                          <span>{variant.name}</span>
                          <button
                            type="button"
                            onClick={() => removeVariant(variant.id)}
                            className="hover:bg-emerald-200 rounded p-0.5"
                          >
                            <X size={12} />
                          </button>
                        </div>
                      ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="border-t border-slate-200 px-2 sm:px-4 py-3 bg-slate-50 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div className="text-sm text-slate-600">
            <span className="font-medium">Vista Previa:</span> {form.name || 'Sin nombre'} -{' '}
            {form.currency === 'USD' ? '$' : 'C$'}
            {form.price || '0.00'}
            {selectedVariantIds.length > 0 && (
              <span className="ml-2 text-emerald-600">
                ({selectedVariantIds.length} variante{selectedVariantIds.length !== 1 ? 's' : ''})
              </span>
            )}
          </div>
          <div className="flex gap-2 justify-end">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 bg-white hover:bg-slate-100 text-slate-700 font-medium rounded-lg border border-slate-300 transition-colors"
              disabled={loading}
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-medium rounded-lg transition-colors shadow-lg hover:shadow-xl disabled:opacity-50"
              disabled={loading}
            >
              {loading ? 'Guardando...' : 'Guardar'}
            </button>
          </div>
        </div>
      </form>
    </Modal>
  );
};

export default EditProductModal;

EditProductModal.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  product: PropTypes.shape({
    id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    name: PropTypes.string,
    description: PropTypes.string,
    price: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    stock: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    type: PropTypes.string,
    discount_type: PropTypes.string,
    discount_value: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    currency: PropTypes.string,
    files: PropTypes.array, // opcional si en el futuro cargamos existentes
    images: PropTypes.arrayOf(
      PropTypes.shape({
        id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
        name: PropTypes.string,
        type: PropTypes.string,
        url: PropTypes.string,
      })
    ),
    uploads: PropTypes.arrayOf(
      PropTypes.shape({
        id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
        name: PropTypes.string,
        type: PropTypes.string,
        url: PropTypes.string,
      })
    ),
    variants: PropTypes.arrayOf(
      PropTypes.shape({
        id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
        name: PropTypes.string,
        priceModifier: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
      })
    ),
  }),
  onSave: PropTypes.func.isRequired,
};
