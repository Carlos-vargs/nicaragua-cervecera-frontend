import { useState, useEffect, useRef } from 'react';
import PropTypes from 'prop-types';
import Modal from '../../Modal';
import { Printer, DollarSign, CreditCard, Banknote, Receipt } from 'lucide-react';
import axiosClient from '../../../services/axios';

export default function EditInvoiceModal({ open = false, onClose, invoiceId, onSave }) {
  useEffect(() => {
    let active = true;
    const fetchInvoice = async () => {
      if (!open || !invoiceId) return;
      try {
        const {
          data: { data: payload = {} },
        } = await axiosClient.get(`/invoices/${invoiceId}`);
        if (!active) return;
        setFormData({
          order_id: payload.order_id || '',
          subtotal: payload.subtotal || 0,
          iva: payload.iva || 0,
          total: payload.total || 0,
          payment_method: payload.payment_method || 'Efectivo',
          currency: payload.currency || 'NIO',
          amount_received: payload.amount_received ? payload.amount_received.toString() : '',
          change: payload.change || 0,
        });
        setOrderProducts(Array.isArray(payload?.order?.products) ? payload?.order?.products : []);
      } catch {
        setFormData({
          order_id: '',
          subtotal: 0,
          iva: 0,
          total: 0,
          payment_method: 'Efectivo',
          currency: 'NIO',
          amount_received: '',
          change: 0,
        });
        setOrderProducts([]);
      }
      setErrorBag({});
    };
    fetchInvoice();
    return () => {
      active = false;
    };
  }, [open, invoiceId]);

  // Estado principal, similar a EditOrderModal
  const [formData, setFormData] = useState({
    order_id: '',
    subtotal: 0,
    iva: 0,
    total: 0,
    payment_method: 'Efectivo',
    currency: 'NIO',
    amount_received: '',
    change: 0,
  });
  const [errorBag, setErrorBag] = useState({});
  const [orderProducts, setOrderProducts] = useState([]);
  const receiptRef = useRef(null);

  // Calcular cambio
  const calculateChange = () => {
    const received = parseFloat(formData.amount_received) || 0;
    const change = received - formData.total;
    return change >= 0 ? change : 0;
  };

  // Validar formulario
  const validateForm = () => {
    const newErrors = {};
    if (!formData.amount_received || parseFloat(formData.amount_received) <= 0) {
      newErrors.amount_received = 'Ingresa el monto recibido';
    }
    if (parseFloat(formData.amount_received) < formData.total) {
      newErrors.amount_received = 'El monto recibido debe ser mayor o igual al total';
    }
    setErrorBag(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Guardar cambios
  const handleSubmit = async () => {
    if (!validateForm()) return;
    const dataToSave = {
      ...formData,
      amount_received: parseFloat(formData.amount_received),
      change: calculateChange(),
    };
    try {
      if (onSave) await onSave(dataToSave);
      handleClose();
    } catch (err) {
      setErrorBag({ general: err.message || 'Error al guardar factura' });
    }
  };

  // Cerrar y restaurar datos
  const handleClose = () => {
    setFormData({
      order_id: '',
      subtotal: 0,
      iva: 0,
      total: 0,
      payment_method: 'Efectivo',
      currency: 'NIO',
      amount_received: '',
      change: 0,
    });
    setErrorBag({});
    onClose();
  };

  // Imprimir recibo
  const handlePrint = () => {
    if (!validateForm()) return;
    const printContent = receiptRef.current;
    if (!printContent) return;
    const printWindow = window.open('', '', 'width=800,height=600');
    if (!printWindow) return;
    printWindow.document.write(`
      <html>
        <head>
          <title>Recibo - Orden #${formData.order_id}</title>
          <style>
            body { font-family: 'Courier New', monospace; padding: 20px; max-width: 400px; margin: 0 auto; }
            .receipt { border: 2px dashed #333; padding: 20px; }
            .header { text-align: center; border-bottom: 2px solid #333; padding-bottom: 10px; margin-bottom: 15px; }
            .section { margin: 15px 0; }
            .row { display: flex; justify-content: space-between; margin: 8px 0; }
            .total-row { border-top: 2px solid #333; padding-top: 10px; margin-top: 10px; font-weight: bold; font-size: 1.2em; }
            .footer { text-align: center; border-top: 2px dashed #333; padding-top: 15px; margin-top: 15px; }
            @media print { body { padding: 0; } }
          </style>
        </head>
        <body>
          ${printContent.innerHTML}
        </body>
      </html>
    `);
    printWindow.document.close();
    printWindow.focus();
    setTimeout(() => {
      printWindow.print();
      printWindow.close();
    }, 250);
  };

  const paymentMethods = [
    { value: 'Efectivo', label: 'Efectivo', icon: Banknote },
    { value: 'Tarjeta', label: 'Tarjeta', icon: CreditCard },
    { value: 'Transferencia', label: 'Transferencia', icon: DollarSign },
  ];

  const currencies = ['NIO', 'USD'];

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title="Editar Factura"
      size="7xl"
      subtitle={`Orden #${formData.order_id}`}
    >
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 p-6">
        {/* Columna izquierda: formulario */}
        <div className="space-y-5">
          {/* Resumen de totales y productos */}
          <div className="bg-slate-50 rounded-xl p-5 border border-slate-200">
            <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
              <Receipt size={20} className="text-blue-600" /> Resumen de Orden
            </h3>
            {/* Detalle de productos */}
            <div className="mb-4">
              {orderProducts.length === 0 ? (
                <p className="text-slate-500 text-sm">No hay productos en la orden</p>
              ) : (
                <div className="space-y-3">
                  {orderProducts.map((item, idx) => (
                    <div
                      key={item.id || idx}
                      className="p-3 bg-white rounded-lg border border-slate-200"
                    >
                      <div className="flex items-start gap-3 mb-1">
                        <img
                          src={item.uploads?.[0]?.url || '/placeholder-image.png'}
                          alt={item.name}
                          className="w-10 h-10 rounded object-cover"
                        />
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-slate-800 text-sm truncate">
                            {item?.name || item.name}
                          </p>
                          <p className="text-xs text-slate-600">
                            {item?.currency_symbol || 'C$'} {item?.price} × {item?.quantity}
                          </p>
                        </div>
                      </div>
                      {/* Variantes */}
                      {item.variants && item.variants.length > 0 && (
                        <div className="pl-3 mb-1 space-y-1">
                          {item.variants.map((variant) => (
                            <div
                              key={variant.id}
                              className="flex items-center justify-between text-xs"
                            >
                              <span className="text-slate-600">+ {variant.name}</span>
                              <span className="text-slate-700 font-medium">
                                {variant.currency_symbol || 'C$'}{' '}
                                {variant.price_modifier?.toFixed(2) ?? '0.00'}
                              </span>
                            </div>
                          ))}
                        </div>
                      )}
                      <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                        <p className="text-sm font-bold text-custom-brown">
                          {item.product?.currency_symbol || 'C$'}{' '}
                          {item.total?.toFixed(2) ??
                            ((item.product?.price ?? item.price) * item.quantity).toFixed(2)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
            {/* Totales */}
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-slate-600">Subtotal:</span>
                <span className="font-semibold text-slate-800">
                  ${formData.subtotal.toFixed(2)}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-600">IVA (15%):</span>
                <span className="font-semibold text-slate-800">${formData.iva.toFixed(2)}</span>
              </div>
              <div className="flex justify-between items-center pt-3 border-t-2 border-slate-300">
                <span className="text-lg font-bold text-slate-800">Total:</span>
                <span className="text-2xl font-bold text-blue-600">
                  ${formData.total.toFixed(2)}
                </span>
              </div>
            </div>
          </div>
          {/* Método de pago */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-3">Método de Pago</label>
            <div className="grid grid-cols-3 gap-3">
              {paymentMethods.map((method) => {
                const Icon = method.icon;
                const isSelected = formData.payment_method === method.value;
                return (
                  <button
                    key={method.value}
                    onClick={() => setFormData({ ...formData, payment_method: method.value })}
                    className={`flex flex-col items-center gap-2 p-4 rounded-lg border-2 transition-all ${
                      isSelected
                        ? 'border-blue-500 bg-blue-50 text-blue-700'
                        : 'border-slate-200 bg-white hover:border-blue-300 text-slate-600'
                    }`}
                  >
                    <Icon size={24} />
                    <span className="text-sm font-medium">{method.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
          {/* Moneda */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Moneda</label>
            <div className="grid grid-cols-2 gap-3">
              {currencies.map((curr) => {
                const isSelected = formData.currency === curr;
                return (
                  <button
                    key={curr}
                    onClick={() => setFormData({ ...formData, currency: curr })}
                    className={`py-3 px-4 rounded-lg border-2 font-semibold transition-all ${
                      isSelected
                        ? 'border-blue-500 bg-blue-50 text-blue-700'
                        : 'border-slate-200 bg-white hover:border-blue-300 text-slate-600'
                    }`}
                  >
                    {curr}
                  </button>
                );
              })}
            </div>
          </div>
          {/* Monto recibido */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Monto Recibido <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-600 font-medium">
                {formData.currency === 'NIO' ? 'C$' : '$'}
              </span>
              <input
                type="number"
                step="0.01"
                min="0"
                value={formData.amount_received}
                onChange={(e) => {
                  setFormData({ ...formData, amount_received: e.target.value });
                  if (errorBag.amount_received) setErrorBag({ ...errorBag, amount_received: '' });
                }}
                placeholder="0.00"
                className={`w-full pl-12 pr-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all text-lg ${
                  errorBag.amount_received ? 'border-red-500' : 'border-slate-300'
                }`}
              />
            </div>
            {errorBag.amount_received && (
              <p className="text-red-500 text-xs mt-1">{errorBag.amount_received}</p>
            )}
          </div>
          {/* Cambio */}
          {formData.amount_received && parseFloat(formData.amount_received) >= formData.total && (
            <div className="bg-green-50 border-2 border-green-200 rounded-xl p-4">
              <div className="flex justify-between items-center">
                <span className="text-green-700 font-medium">Cambio a devolver:</span>
                <span className="text-2xl font-bold text-green-600">
                  {formData.currency === 'NIO' ? 'C$' : '$'}
                  {calculateChange().toFixed(2)}
                </span>
              </div>
            </div>
          )}
          {/* Error general */}
          {errorBag.general && <p className="text-red-500 text-xs mt-2">{errorBag.general}</p>}
        </div>
        {/* Columna derecha: recibo */}
        <div className="bg-slate-50 rounded-xl p-5 border border-slate-200">
          <h3 className="text-lg font-bold text-slate-800 mb-4">Vista Previa del Recibo</h3>
          <div
            ref={receiptRef}
            className="bg-white p-6 rounded-lg border-2 border-dashed border-slate-300 font-mono text-sm"
          >
            <div className="receipt">
              <div className="header">
                <h1 className="text-xl font-bold mb-2">MI RESTAURANTE</h1>
                <p className="text-xs">Dirección del Restaurante</p>
                <p className="text-xs">Tel: (505) 1234-5678</p>
                <p className="text-xs mt-2">RUC: J0310000000000</p>
              </div>
              {/* Detalle de productos en recibo */}
              <div className="section">
                <span className="font-bold text-slate-700">Detalle de Productos:</span>
                {orderProducts.length === 0 ? (
                  <div className="row">
                    <span className="text-slate-500">No hay productos</span>
                  </div>
                ) : (
                  orderProducts.map((item, idx) => (
                    <div
                      key={item.id || idx}
                      className="row"
                      style={{ flexDirection: 'column', alignItems: 'start', marginBottom: '8px' }}
                    >
                      <span className="text-slate-800 font-medium">
                        {item.product?.name || item.name} × {item.quantity}
                      </span>
                      <span className="text-slate-600 text-xs">
                        {item.product?.currency_symbol || 'C$'} {item.product?.price ?? item.price}
                      </span>
                      {item.variants &&
                        item.variants.length > 0 &&
                        item.variants.map((variant) => (
                          <span key={variant.id} className="text-xs text-slate-600 pl-2">
                            + {variant.name}: {variant.currency_symbol || 'C$'}{' '}
                            {variant.price_modifier?.toFixed(2) ?? '0.00'}
                          </span>
                        ))}
                      <span className="text-xs text-slate-700 font-bold pt-1">
                        Total: {item.product?.currency_symbol || 'C$'}{' '}
                        {item.total?.toFixed(2) ??
                          ((item.product?.price ?? item.price) * item.quantity).toFixed(2)}
                      </span>
                    </div>
                  ))
                )}
              </div>
              {/* Totales */}
              <div className="section">
                <div className="row">
                  <span>Subtotal:</span>
                  <span>${formData.subtotal.toFixed(2)}</span>
                </div>
                <div className="row">
                  <span>IVA (15%):</span>
                  <span>${formData.iva.toFixed(2)}</span>
                </div>
              </div>
              <div className="section">
                <div className="row total-row">
                  <span>TOTAL:</span>
                  <span>${formData.total.toFixed(2)}</span>
                </div>
              </div>
              <div className="section">
                <div className="row">
                  <span>Método de Pago:</span>
                  <span className="uppercase">
                    {formData.payment_method === 'Efectivo'
                      ? 'Efectivo'
                      : formData.payment_method === 'Tarjeta'
                        ? 'Tarjeta'
                        : 'Transferencia'}
                  </span>
                </div>
                <div className="row">
                  <span>Moneda:</span>
                  <span>{formData.currency}</span>
                </div>
                {formData.amount_received && (
                  <>
                    <div className="row">
                      <span>Recibido:</span>
                      <span>
                        {formData.currency === 'NIO' ? 'C$' : '$'}
                        {parseFloat(formData.amount_received).toFixed(2)}
                      </span>
                    </div>
                    {parseFloat(formData.amount_received) >= formData.total && (
                      <div className="row">
                        <span>Cambio:</span>
                        <span>
                          {formData.currency === 'NIO' ? 'C$' : '$'}
                          {calculateChange().toFixed(2)}
                        </span>
                      </div>
                    )}
                  </>
                )}
              </div>
              <div className="footer">
                <p className="text-xs mb-2">¡Gracias por su compra!</p>
                <p className="text-xs">Vuelva pronto</p>
              </div>
            </div>
          </div>
        </div>
      </div>
      {/* Footer */}
      <div className="border-t border-slate-200 px-6 py-4 bg-slate-50 flex items-center justify-between">
        <div className="text-sm text-slate-600">
          <span className="font-medium">Total a cobrar:</span> ${formData.total.toFixed(2)}{' '}
          {formData.currency}
        </div>
        <div className="flex gap-2">
          <button
            onClick={handleClose}
            className="px-5 py-2.5 bg-white hover:bg-slate-100 text-slate-700 font-medium rounded-lg border border-slate-300 transition-colors"
          >
            Cancelar
          </button>
          <button
            onClick={handlePrint}
            className="px-5 py-2.5 bg-slate-600 hover:bg-slate-700 text-white font-medium rounded-lg transition-colors shadow-lg hover:shadow-xl flex items-center gap-2"
          >
            <Printer size={18} /> Imprimir
          </button>
          <button
            onClick={handleSubmit}
            className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors shadow-lg hover:shadow-xl"
          >
            Guardar Cambios
          </button>
        </div>
      </div>
    </Modal>
  );
}

EditInvoiceModal.propTypes = {
  open: PropTypes.bool,
  onClose: PropTypes.func.isRequired,
  invoiceId: PropTypes.string,
  onSave: PropTypes.func,
};
