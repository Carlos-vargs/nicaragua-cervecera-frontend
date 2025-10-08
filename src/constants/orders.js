// Centralized order related constants
// Status enum enforced by backend: 'Pendiente','Procesando','Completado','Facturado','Cancelado'

export const ORDER_STATUSES = [
  'Pendiente',
  'Procesando',
  'Completado',
  'Facturado',
  'Cancelado',
];

// Helper to map any legacy/custom label to canonical enum
export function normalizeOrderStatus(status) {
  if (!status) return 'Pendiente';
  // Allow minor variants (e.g., 'En Proceso' -> 'Procesando', 'Completada' -> 'Completado')
  const lower = String(status).toLowerCase();
  if (lower === 'en proceso') return 'Procesando';
  if (lower === 'completada') return 'Completado';
  // Already canonical?
  const found = ORDER_STATUSES.find((s) => s.toLowerCase() === lower);
  return found || 'Pendiente';
}
