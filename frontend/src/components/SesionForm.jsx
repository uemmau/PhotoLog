import { useEffect, useState } from 'react';
import * as clientesService from '../services/clientes.service.js';
import * as sesionesService from '../services/sesiones.service.js';
import {
  ESTADOS_SESION,
  getApiErrorMessage,
} from '../utils/sesionHelpers.js';

const INITIAL_FORM = {
  titulo: '',
  tipo_sesion: '',
  fecha_hora: '',
  cliente_id: '',
  ubicacion: '',
  descripcion: '',
  requerimientos: '',
  notas: '',
  estado: 'agendado',
};

const INPUT_CLASS =
  'w-full h-11 px-3.5 rounded-lg bg-surface-container text-on-surface placeholder:text-outline/70 text-sm border border-outline-variant/30 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors';

const TEXTAREA_CLASS =
  'w-full p-3 rounded-lg bg-surface-container text-on-surface placeholder:text-outline/70 text-sm border border-outline-variant/30 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors resize-none';

function SesionForm({
  onCreated,
  onFeedback,
  onCancel,
  initialClienteId = '',
  refreshKey,
}) {
  const [form, setForm] = useState({
    ...INITIAL_FORM,
    cliente_id: initialClienteId,
  });
  const [clientes, setClientes] = useState([]);
  const [loadingClientes, setLoadingClientes] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    async function loadClientes() {
      setLoadingClientes(true);
      try {
        const data = await clientesService.getAll();
        if (!active) return;
        setClientes(data);
        if (data.length > 0) {
          setForm((prev) => {
            const hasPreferred =
              initialClienteId &&
              data.some((cliente) => cliente.id === initialClienteId);
            const hasCurrent =
              prev.cliente_id &&
              data.some((cliente) => cliente.id === prev.cliente_id);

            return {
              ...prev,
              cliente_id: hasPreferred
                ? initialClienteId
                : hasCurrent
                  ? prev.cliente_id
                  : data[0].id,
            };
          });
        }
      } catch (err) {
        if (!active) return;
        setError(
          getApiErrorMessage(err, 'No se pudieron cargar los clientes')
        );
      } finally {
        if (active) setLoadingClientes(false);
      }
    }

    loadClientes();
    return () => {
      active = false;
    };
  }, [initialClienteId, refreshKey]);

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');

    if (!form.cliente_id) {
      setError('Debés seleccionar un cliente.');
      return;
    }
    if (!form.titulo.trim()) {
      setError('El título de la sesión es obligatorio.');
      return;
    }
    if (!form.tipo_sesion.trim()) {
      setError('El tipo de sesión es obligatorio.');
      return;
    }
    if (!form.fecha_hora) {
      setError('La fecha y hora son obligatorias.');
      return;
    }

    setSubmitting(true);

    try {
      const payload = {
        cliente_id: form.cliente_id,
        titulo: form.titulo.trim(),
        tipo_sesion: form.tipo_sesion.trim(),
        fecha_hora: new Date(form.fecha_hora).toISOString(),
        ubicacion: form.ubicacion.trim() || null,
        descripcion: form.descripcion.trim() || null,
        requerimientos: form.requerimientos.trim() || null,
        notas: form.notas.trim() || null,
        estado: form.estado,
      };

      await sesionesService.create(payload);
      setForm((prev) => ({
        ...INITIAL_FORM,
        cliente_id: prev.cliente_id,
      }));
      if (onFeedback) {
        onFeedback({
          type: 'success',
          message: `Sesión "${payload.titulo}" creada correctamente.`,
        });
      }
      if (onCreated) onCreated();
    } catch (err) {
      const message = getApiErrorMessage(err, 'Error al crear la sesión');
      setError(message);
      if (onFeedback) {
        onFeedback({ type: 'error', message });
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="bg-surface-container-low border border-outline-variant/30 rounded-2xl p-5 shadow-lg">
      <div className="flex items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-full bg-primary-container/20 text-primary flex items-center justify-center">
            <span className="material-symbols-outlined text-[20px]">
              add_a_photo
            </span>
          </div>
          <div>
            <h2 className="text-lg font-semibold text-on-surface">
              Nueva sesión
            </h2>
            <p className="text-xs text-outline">
              Registrá detalles y requerimientos técnicos
            </p>
          </div>
        </div>

        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            aria-label="Cerrar formulario"
            className="w-9 h-9 rounded-full bg-surface-container text-on-surface-variant hover:text-on-surface flex items-center justify-center transition-colors"
          >
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        )}
      </div>

      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-3.5">
        <div>
          <label
            htmlFor="titulo"
            className="block text-xs font-semibold text-on-surface-variant mb-1"
          >
            Título de la sesión *
          </label>
          <input
            id="titulo"
            name="titulo"
            type="text"
            value={form.titulo}
            onChange={handleChange}
            placeholder="Ej. Retrato Editorial Primavera"
            className={INPUT_CLASS}
            required
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label
              htmlFor="cliente_id"
              className="block text-xs font-semibold text-on-surface-variant mb-1"
            >
              Cliente *
            </label>
            <select
              id="cliente_id"
              name="cliente_id"
              value={form.cliente_id}
              onChange={handleChange}
              disabled={loadingClientes || clientes.length === 0}
              className={INPUT_CLASS}
              required
            >
              {loadingClientes ? (
                <option value="">Cargando clientes...</option>
              ) : clientes.length === 0 ? (
                <option value="">Sin clientes disponibles</option>
              ) : (
                clientes.map((cliente) => (
                  <option key={cliente.id} value={cliente.id}>
                    {cliente.nombre_completo}
                  </option>
                ))
              )}
            </select>
          </div>

          <div>
            <label
              htmlFor="tipo_sesion"
              className="block text-xs font-semibold text-on-surface-variant mb-1"
            >
              Tipo de sesión *
            </label>
            <input
              id="tipo_sesion"
              name="tipo_sesion"
              type="text"
              value={form.tipo_sesion}
              onChange={handleChange}
              placeholder="Ej. Retrato, Evento, Producto"
              className={INPUT_CLASS}
              required
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label
              htmlFor="fecha_hora"
              className="block text-xs font-semibold text-on-surface-variant mb-1"
            >
              Fecha y hora *
            </label>
            <input
              id="fecha_hora"
              name="fecha_hora"
              type="datetime-local"
              value={form.fecha_hora}
              onChange={handleChange}
              className={INPUT_CLASS}
              required
            />
          </div>

          <div>
            <label
              htmlFor="ubicacion"
              className="block text-xs font-semibold text-on-surface-variant mb-1"
            >
              Ubicación
            </label>
            <input
              id="ubicacion"
              name="ubicacion"
              type="text"
              value={form.ubicacion}
              onChange={handleChange}
              placeholder="Ej. Bosques de Palermo, CABA"
              className={INPUT_CLASS}
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="estado"
            className="block text-xs font-semibold text-on-surface-variant mb-1"
          >
            Estado inicial
          </label>
          <select
            id="estado"
            name="estado"
            value={form.estado}
            onChange={handleChange}
            className={INPUT_CLASS}
          >
            {ESTADOS_SESION.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="descripcion"
            className="block text-xs font-semibold text-on-surface-variant mb-1"
          >
            Descripción / Concepto
          </label>
          <textarea
            id="descripcion"
            name="descripcion"
            rows={2}
            value={form.descripcion}
            onChange={handleChange}
            placeholder="Ej. Sesión exterior al atardecer con dos cambios de vestuario..."
            className={TEXTAREA_CLASS}
          />
        </div>

        <div>
          <label
            htmlFor="requerimientos"
            className="block text-xs font-semibold text-secondary mb-1"
          >
            Requerimientos técnicos y de entrega
          </label>
          <textarea
            id="requerimientos"
            name="requerimientos"
            rows={2}
            value={form.requerimientos}
            onChange={handleChange}
            placeholder="Ej. 20 fotos editadas en formato vertical para redes..."
            className={TEXTAREA_CLASS}
          />
        </div>

        <div>
          <label
            htmlFor="notas"
            className="block text-xs font-semibold text-on-surface-variant mb-1"
          >
            Notas especiales
          </label>
          <input
            id="notas"
            name="notas"
            type="text"
            value={form.notas}
            onChange={handleChange}
            placeholder="Ej. Llevar reflector dorado"
            className={INPUT_CLASS}
          />
        </div>

        {error && (
          <p
            role="alert"
            className="text-sm text-error bg-error-container/30 border border-error/40 rounded-lg px-3 py-2"
          >
            {error}
          </p>
        )}

        <div className="flex items-center justify-end gap-2 pt-1">
          {onCancel && (
            <button
              type="button"
              onClick={onCancel}
              disabled={submitting}
              className="h-11 px-4 rounded-xl bg-surface-container text-on-surface-variant hover:text-on-surface text-sm font-semibold transition-colors"
            >
              Cancelar
            </button>
          )}
          <button
            type="submit"
            disabled={submitting || loadingClientes || clientes.length === 0}
            className="h-11 px-5 rounded-xl bg-primary-container text-on-primary-container hover:brightness-110 active:scale-[0.99] text-sm font-semibold flex items-center justify-center gap-1.5 shadow-md transition-all disabled:opacity-60"
          >
            <span className="material-symbols-outlined text-[18px]">save</span>
            <span>{submitting ? 'Guardando...' : 'Crear sesión'}</span>
          </button>
        </div>
      </form>
    </section>
  );
}

export default SesionForm;
