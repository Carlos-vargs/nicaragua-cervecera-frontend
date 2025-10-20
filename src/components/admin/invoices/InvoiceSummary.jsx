const InvoiceSummary = ({ invoice }) => {
  if (!invoice) return null;
  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <h3 className="text-lg font-bold mb-4">Resumen de Factura</h3>
      <div className="space-y-2">
        <div>
          <span className="font-semibold">Número:</span> {invoice.invoiceNumber}
        </div>
        <div>
          <span className="font-semibold">Monto:</span> ${invoice.amount}
        </div>
        <div>
          <span className="font-semibold">Impuesto:</span> ${invoice.tax}
        </div>
        <div>
          <span className="font-semibold">Total:</span> ${invoice.total}
        </div>
        <div>
          <span className="font-semibold">Fecha de emisión:</span> {invoice.issueDate}
        </div>
      </div>
    </div>
  );
};

export default InvoiceSummary;
