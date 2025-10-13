import React, { useState, useEffect } from 'react';
import PropTypes from 'prop-types';
import Modal from '../../Modal';
import { toast } from 'react-toastify';
import Select from 'react-select';
import { FilePond, registerPlugin } from 'react-filepond';
import 'filepond/dist/filepond.min.css';
import FilePondPluginImagePreview from 'filepond-plugin-image-preview';
import 'filepond-plugin-image-preview/dist/filepond-plugin-image-preview.css';
import FilePondPluginFileValidateType from 'filepond-plugin-file-validate-type';
import FilePondPluginFileValidateSize from 'filepond-plugin-file-validate-size';
import FilePondUploader from '../../FilePondUploader';
import axiosClient from '../../../services/axios';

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
  { value: 'USD', label: 'USD' },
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

registerPlugin(
  FilePondPluginImagePreview,
  FilePondPluginFileValidateType,
  FilePondPluginFileValidateSize
);

const EditProductModal = ({ open, onClose, product, onSave }) => {
  const [form, setForm] = useState(initialForm);
  const [errorBag, setErrorBag] = useState({});
  const [loading, setLoading] = useState(false);
  const [files, setFiles] = useState([]);
  const [existingImages, setExistingImages] = useState([]);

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
      setExistingImages(product.images || []);
      setErrorBag({});
    } else {
      setForm(initialForm);
      setFiles([]);
      setExistingImages([]);
      setErrorBag({});
    }
  }, [product, open]);

  useEffect(() => {
    if (!open) {
      setFiles([]); // reset al cerrar
    }
  }, [open]);

  // Si abrimos el modal de edición y no tenemos imágenes cargadas, obtener el detalle del producto
  useEffect(() => {
    const fetchProduct = async () => {
      if (open && product?.id && (!product.images || product.images.length === 0)) {
        try {
          const { data } = await axiosClient.get(`/products/${product.id}`);
          const payload = data?.data || {};
          setExistingImages(payload.images || []);
        } catch {
          // Silencioso: si falla, simplemente no mostramos imágenes
        }
      }
    };
    fetchProduct();
  }, [open, product]);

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
      await onSave({ ...form, __files: files.map((f) => f.file) });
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

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={product ? 'Editar producto' : 'Añadir producto'}
      size="4xl"
    >
      <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Nombre */}
        <div className="col-span-1">
          <label className="block">
            <span className="text-sm font-medium text-slate-500 after:content-['*'] after:ml-0.5 after:text-red-500">
              Nombre
            </span>
            <span className="relative mt-1.5 flex">
              <input
                className={`peer w-full rounded-lg border bg-transparent px-3 py-2 placeholder:text-slate-400/70 hover:border-slate-400 ${errorBag.name ? 'border-red-500' : form.name ? 'border-green-600' : 'border-slate-300'}`}
                placeholder="Nombre"
                type="text"
                name="name"
                value={form.name}
                onChange={handleChange}
                required
                inputMode="text"
                autoComplete="off"
              />
            </span>
          </label>
          {errorBag.name ? <span className="text-sm text-red-500">{errorBag.name[0]}</span> : null}
        </div>

        {/* Precio */}
        <div className="col-span-1">
          <label className="block">
            <span className="text-sm font-medium text-slate-500 after:content-['*'] after:ml-0.5 after:text-red-500">
              Precio
            </span>
            <span className="relative mt-1.5 flex">
              <input
                className={`peer w-full rounded-lg border bg-transparent px-3 py-2 placeholder:text-slate-400/70 hover:border-slate-400 ${errorBag.price ? 'border-red-500' : form.price ? 'border-green-600' : 'border-slate-300'}`}
                placeholder="Precio"
                type="number"
                name="price"
                value={form.price}
                onChange={handleChange}
                required
                min={0.01}
                step="0.01"
                autoComplete="off"
              />
            </span>
          </label>
          {errorBag.price ? (
            <span className="text-sm text-red-500">{errorBag.price[0]}</span>
          ) : null}
        </div>

        {/* Stock */}
        <div className="col-span-1">
          <label className="block">
            <span className="text-sm font-medium text-slate-500 after:content-['*'] after:ml-0.5 after:text-red-500">
              Stock
            </span>
            <span className="relative mt-1.5 flex">
              <input
                className={`peer w-full rounded-lg border bg-transparent px-3 py-2 placeholder:text-slate-400/70 hover:border-slate-400 ${errorBag.stock ? 'border-red-500' : form.stock ? 'border-green-600' : 'border-slate-300'}`}
                placeholder="Stock"
                type="number"
                name="stock"
                value={form.stock}
                onChange={handleChange}
                required
                min={0}
                autoComplete="off"
              />
            </span>
          </label>
          {errorBag.stock ? (
            <span className="text-sm text-red-500">{errorBag.stock[0]}</span>
          ) : null}
        </div>

        {/* Tipo */}
        <div className="col-span-1">
          <label className="block">
            <span className="text-sm font-medium text-slate-500 after:content-['*'] after:ml-0.5 after:text-red-500">
              Tipo
            </span>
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
                borderColor: errorBag.type ? '#ef4444' : form.type ? '#16a34a' : '#d1d5db',
                boxShadow: 'none',
              }),
              valueContainer: (base) => ({
                ...base,
                padding: '5px 8px',
              }),
            }}
            noOptionsMessage={() => 'No hay tipos disponibles'}
          />
          {errorBag.type ? <span className="text-sm text-red-500">{errorBag.type[0]}</span> : null}
        </div>

        {/* Moneda */}
        <div className="col-span-1">
          <label className="block">
            <span className="text-sm font-medium text-slate-500 after:content-['*'] after:ml-0.5 after:text-red-500">
              Moneda
            </span>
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
                borderColor: errorBag.currency ? '#ef4444' : form.currency ? '#16a34a' : '#d1d5db',
                boxShadow: 'none',
              }),
              valueContainer: (base) => ({
                ...base,
                padding: '5px 8px',
              }),
            }}
            noOptionsMessage={() => 'No hay monedas disponibles'}
          />
          {errorBag.currency ? (
            <span className="text-sm text-red-500">{errorBag.currency[0]}</span>
          ) : null}
        </div>

        {/* Tipo de Descuento */}
        <div className="col-span-1">
          <label className="block">
            <span className="text-sm font-medium text-slate-500">Tipo de Descuento</span>
          </label>
          <Select
            name="discount_type"
            options={discountTypeOptions}
            value={discountTypeOptions.find((opt) => opt.value === form.discount_type) || null}
            onChange={handleDiscountTypeChange}
            className="mt-1"
            classNamePrefix="select"
            placeholder="Selecciona tipo"
            isClearable={true}
            styles={{
              control: (base) => ({
                ...base,
                borderColor: errorBag.discount_type
                  ? '#ef4444'
                  : form.discount_type
                    ? '#16a34a'
                    : '#d1d5db',
                boxShadow: 'none',
              }),
              valueContainer: (base) => ({
                ...base,
                padding: '5px 8px',
              }),
            }}
            noOptionsMessage={() => 'No hay tipos disponibles'}
          />
          {errorBag.discount_type ? (
            <span className="text-sm text-red-500">{errorBag.discount_type[0]}</span>
          ) : null}
        </div>

        {/* Valor de Descuento */}
        <div className="col-span-1">
          <label className="block">
            <span className="text-sm font-medium text-slate-500">Valor de Descuento</span>
            <span className="relative mt-1.5 flex">
              <input
                className={`peer w-full rounded-lg border bg-transparent px-3 py-2 placeholder:text-slate-400/70 hover:border-slate-400 ${errorBag.discount_value ? 'border-red-500' : form.discount_value ? 'border-green-600' : 'border-slate-300'}`}
                placeholder="Valor de Descuento"
                type="number"
                name="discount_value"
                value={form.discount_value}
                onChange={handleChange}
                min={0}
                step="0.01"
                autoComplete="off"
              />
            </span>
          </label>
          {errorBag.discount_value ? (
            <span className="text-sm text-red-500">{errorBag.discount_value[0]}</span>
          ) : null}
        </div>

        <div></div>
        <div></div>

        {/* Descripción */}
        <div className="col-span-1 md:col-span-2">
          <label className="block">
            <span className="text-sm font-medium text-slate-500">Descripción</span>
            <span className="relative mt-1.5 flex">
              <textarea
                className="peer w-full rounded-lg border bg-transparent px-3 py-2 placeholder:text-slate-400/70 hover:border-slate-400 border-slate-300"
                placeholder="Descripción"
                name="description"
                value={form.description}
                onChange={handleChange}
                rows={2}
                autoComplete="off"
              />
            </span>
          </label>
        </div>
        {/* Imágenes / Archivos */}
        <div className="col-span-1 md:col-span-3">
          <label className="block mb-1">
            <span className="text-sm font-medium text-slate-500">Imágenes</span>
          </label>
          {/* Modo creación: adjuntamos imágenes en el submit del producto */}
          {!product?.id ? (
            <>
              <FilePond
                files={files}
                onupdatefiles={setFiles}
                allowMultiple={true}
                maxFiles={10}
                name="files"
                labelIdle='Arrastra y suelta tus imágenes o <span class="filepond--label-action">Explora</span>'
                acceptedFileTypes={[
                  'image/png',
                  'image/jpeg',
                  'image/jpg',
                  'image/gif',
                  'image/webp',
                ]}
                allowFileTypeValidation
                allowFileSizeValidation
                maxFileSize="5MB"
                labelMaxFileSizeExceeded="El archivo es muy grande"
                labelMaxFileSize="Tamaño máximo: 5MB"
                labelFileTypeNotAllowed="Tipo de archivo no soportado"
                fileValidateTypeLabelExpectedTypes="Se esperan: {allTypes}"
                credits={false}
              />
              {errorBag['files'] ? (
                <span className="text-sm text-red-500">{errorBag['files'][0]}</span>
              ) : null}
              {errorBag['files.*'] ? (
                <span className="text-sm text-red-500">{errorBag['files.*'][0]}</span>
              ) : null}
            </>
          ) : (
            // Modo edición: usamos endpoint /uploads para adjuntar nuevas imágenes y mostramos existentes
            <FilePondUploader
              files={existingImages}
              readOnly={false}
              deleteFile={false}
              gridColumns={7}
              uploadableId={product.id}
              uploadableType={'App\\Models\\Product'}
              acceptedFileTypes={['image/jpeg', 'image/png', 'image/webp', 'image/gif']}
              onFileUploaded={(upload) => {
                if (upload && upload.id) {
                  const img = {
                    id: upload.id,
                    name: upload.name,
                    type: upload.type,
                    url: upload.url,
                  };
                  setExistingImages((prev) => [img, ...prev]);
                }
              }}
            />
          )}
        </div>
        <div className="md:col-span-3 flex justify-end gap-2 mt-4">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded bg-gray-200 hover:bg-gray-300"
            disabled={loading}
          >
            Cancelar
          </button>
          <button
            type="submit"
            className="px-4 py-2 rounded bg-custom-gold text-white hover:bg-custom-brown"
            disabled={loading}
          >
            {loading ? 'Guardando...' : 'Guardar'}
          </button>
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
  }),
  onSave: PropTypes.func.isRequired,
};
