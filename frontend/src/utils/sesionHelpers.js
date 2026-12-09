export const ESTADOS_SESION = [
  {
    value: 'agendado',
    label: 'Agendado',
    filterLabel: 'Agendadas',
    badgeClass: 'bg-secondary-container/50 text-secondary',
    dotClass: 'bg-secondary',
  },
  {
    value: 'en_edicion',
    label: 'En edición',
    filterLabel: 'En edición',
    badgeClass: 'bg-primary-container/25 text-primary',
    dotClass: 'bg-primary-container',
  },
  {
    value: 'listo_entrega',
    label: 'Listo para entregar',
    filterLabel: 'Listas para entregar',
    badgeClass: 'bg-tertiary-container/25 text-tertiary',
    dotClass: 'bg-tertiary',
  },
  {
    value: 'entregado',
    label: 'Entregado',
    filterLabel: 'Entregadas',
    badgeClass: 'bg-surface-container-highest text-on-surface-variant',
    dotClass: 'bg-tertiary',
  },
];

export function getEstadoMeta(estado) {
  return (
    ESTADOS_SESION.find((item) => item.value === estado) || {
      value: estado,
      label: estado || 'Sin estado',
      filterLabel: estado || 'Sin estado',
      badgeClass: 'bg-surface-container-highest text-on-surface-variant',
      dotClass: 'bg-outline',
    }
  );
}

export function getApiErrorMessage(err, fallback = 'Ocurrió un error inesperado') {
  return err?.response?.data?.data?.message || err?.message || fallback;
}

export function formatDateTime(isoString) {
  if (!isoString) return 'Sin fecha';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return isoString;
  return date.toLocaleString('es-AR', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}

export function toDateTimeLocalValue(isoString) {
  if (!isoString) return '';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '';
  const pad = (num) => String(num).padStart(2, '0');
  const year = date.getFullYear();
  const month = pad(date.getMonth() + 1);
  const day = pad(date.getDate());
  const hours = pad(date.getHours());
  const minutes = pad(date.getMinutes());
  return `${year}-${month}-${day}T${hours}:${minutes}`;
}
