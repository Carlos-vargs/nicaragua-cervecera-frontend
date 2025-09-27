import { useState, useEffect, useCallback } from 'react';
import { toast } from 'react-toastify';
import { Plus, Search } from 'lucide-react';
import axiosClient from '../../../services/axios';
import { useDebounce } from 'use-debounce';

import ProductsTable from './ProductsTable';
import EditProductModal from './EditProductModal';
import DeleteProductModal from './DeleteProductModal';

const ProductsManager = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearchTerm] = useDebounce(searchTerm, 500);

  // Estado para modales y producto seleccionado
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  /**
   * Función para obtener la lista de productos.
   * @returns {Promise<void>}
   */
  const getProducts = useCallback(async () => {
    try {
      setLoading(true);
      const params = debouncedSearchTerm ? { search: debouncedSearchTerm } : {};
      const {
        data: { data: payload },
      } = await axiosClient.get('/products', { params });
      setProducts(payload || []);
      setError(null);
    } catch (err) {
      console.error(err);
      setError('Error al obtener productos');
    } finally {
      setLoading(false);
    }
  }, [debouncedSearchTerm]);

  useEffect(() => {
    getProducts();
  }, [debouncedSearchTerm, getProducts]);

  // Handlers para abrir/cerrar modales
  const handleEdit = (product) => {
    setSelectedProduct(product);
    setEditModalOpen(true);
  };
  const handleDelete = (product) => {
    setSelectedProduct(product);
    setDeleteModalOpen(true);
  };
  const handleCloseEdit = () => {
    setEditModalOpen(false);
    setSelectedProduct(null);
  };
  const handleCloseDelete = () => {
    setDeleteModalOpen(false);
    setSelectedProduct(null);
  };
  // Guardar producto (crear o editar)
  const handleSaveProduct = async (product) => {
    if (selectedProduct) {
      // Editar
      await toast.promise(
        (async () => {
          await axiosClient.put(`/products/${selectedProduct.id}`, product);
          await getProducts();
        })(),
        {
          pending: 'Actualizando producto...',
          success: 'Producto actualizado',
          error: 'Error actualizando producto',
        }
      );
    } else {
      // Crear
      await toast.promise(
        (async () => {
          await axiosClient.post('/products', product);
          await getProducts();
        })(),
        {
          pending: 'Creando producto...',
          success: 'Producto creado',
          error: 'Error creando producto',
        }
      );
    }
    handleCloseEdit();
  };

  // Eliminar producto
  const handleDeleteProduct = async () => {
    if (!selectedProduct) return;
    await toast.promise(
      (async () => {
        await axiosClient.delete(`/products/${selectedProduct.id}`);
        await getProducts();
      })(),
      {
        pending: 'Eliminando producto...',
        success: 'Producto eliminado',
        error: 'Error eliminando producto',
      }
    );
    handleCloseDelete();
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold text-custom-black">Gestión de Productos</h2>
          <p className="text-custom-gray">Gestiona los productos del sistema</p>
        </div>
        <button
          className="bg-custom-gold hover:bg-custom-gold-light text-custom-brown px-4 py-2 rounded-lg font-medium flex items-center space-x-2 transition-colors"
          onClick={() => {
            setSelectedProduct(null);
            setEditModalOpen(true);
          }}
        >
          <Plus className="w-4 h-4" />
          <span>Añadir Producto</span>
        </button>
      </div>

      <div className="bg-custom-white rounded-lg shadow-md">
        <div className="p-6 border-b border-gray-200">
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-custom-gray w-5 h-5" />
            <input
              type="text"
              placeholder="Buscar productos..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-custom-gold"
            />
          </div>
        </div>
        <ProductsTable
          products={products}
          loading={loading}
          error={error}
          onEdit={handleEdit}
          onDelete={handleDelete}
        />
      </div>

      {/* Modal para editar/agregar producto */}
      <EditProductModal
        open={editModalOpen}
        onClose={handleCloseEdit}
        product={selectedProduct}
        onSave={handleSaveProduct}
      />
      {/* Modal para eliminar producto */}
      <DeleteProductModal
        open={deleteModalOpen}
        onClose={handleCloseDelete}
        product={selectedProduct}
        onDelete={handleDeleteProduct}
      />
    </div>
  );
};

export default ProductsManager;
