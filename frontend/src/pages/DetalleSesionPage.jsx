import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import * as clientesService from '../services/clientes.service.js';
import * as sesionesService from '../services/sesiones.service.js';
import {
  ESTADOS_SESION,
  formatDateTime,
  getApiErrorMessage,
  getEstadoMeta,
  toDateTimeLocalValue,
} from '../utils/sesionHelpers.js';
import ConfirmModal from '../components/ui/ConfirmModal.jsx';
import FeedbackBanner from '../components/ui/FeedbackBanner.jsx';
import StateMessage from '../components/ui/StateMessage.jsx';

const INPUT_CLASS =
  'w-full h-11 px-3.5 rounded-lg bg-surface text-on-surface text-sm border border-outline-variant/30 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors';

const TEXTAREA_CLASS =
  'w-full p-3 rounded-lg bg-surface text-on-surface text-sm border border-outline-variant/30 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors resize-none';

function DetalleSesionPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [sesion, setSesion] = useState(null);
  const [clientes, setClientes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState(null);
  const [editing, setEditing] = useState(false);
  const [editForm, setEditForm] = useState(null);
  const [editError, setEditError] = useState('');
  const [saving, setSaving] = useState(false);
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const loadDetalle = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [sesionData, clientesData] = await Promise.all([
        sesionesService.getById(id),
        clientesService.getAll(),
      ]);
      setSesion(sesionData);
      setClientes(clientesData);
    } catch (err) {
      setError(getApiErrorMessage(err, 'No se pudo cargar la sesión'));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadDetalle();
  }, [loadDetalle]);

  function startEditing() {
    if (!sesion) return;
    setEditError('');
    setEditForm({
      cliente_id: sesion.cliente_id || '',
      titulo: sesion.titulo || '',
      tipo_sesion: sesion.tipo_sesion || '',
      fecha_hora: toDateTimeLocalValue(sesion.fecha_hora),
      ubicacion: sesion.ubicacion || '',
      descripcion: sesion.descripcion || '',
      requerimientos: sesion.requerimientos || '',
      notas: sesion.notas || '',
      estado: sesion.estado || 'agendado',
    });
    setEditing(true);
  }

  function handleEditChange(event) {
    const { name, value } = event.target;
    setEditForm((prev) => ({ ...prev, [name]: value }));
  }

  async function handleSaveEdit(event) {
    event.preventDefault();
    setEditError('');

    if (!editForm.cliente_id) {
      setEditError('El cliente es obligatorio.');
      return;
    }
    if (!editForm.titulo.trim()) {
      setEditError('El título es obligatorio.');
      return;
    }
    if (!editForm.tipo_sesion.trim()) {
      setEditError('El tipo de sesión es obligatorio.');
      return;
    }
    if (!editForm.fecha_hora) {
      setEditError('La fecha y hora son obligatorias.');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        cliente_id: editForm.cliente_id,
        titulo: editForm.titulo.trim(),
        tipo_sesion: editForm.tipo_sesion.trim(),
        fecha_hora: new Date(editForm.fecha_hora).toISOString(),
        ubicacion: editForm.ubicacion.trim() || null,
        descripcion: editForm.descripcion.trim() || null,
        requerimientos: editForm.requerimientos.trim() || null,
        notas: editForm.notas.trim() || null,
        estado: editForm.estado,
      };

      const updated = await sesionesService.update(sesion.id, payload);
      setSesion(updated);
      setEditing(false);
      setFeedback({
        type: 'success',
        message: 'Sesión actualizada correctamente.',
      });
    } catch (err) {
      const message = getApiErrorMessage(err, 'Error al actualizar la sesión');
      setEditError(message);
      setFeedback({ type: 'error', message });
    } finally {
      setSaving(false);
    }
  }

  async function handleEstadoChange(newEstado) {
    if (!sesion || sesion.estado === newEstado) return;
    setUpdatingStatus(true);
    try {
      const updated = await sesionesService.update(sesion.id, {
        estado: newEstado,
      });
      setSesion(updated);
      setFeedback({
        type: 'success',
        message: `Estado actualizado a "${getEstadoMeta(updated.estado).label}".`,
      });
    } catch (err) {
      setFeedback({
        type: 'error',
        message: getApiErrorMessage(err, 'Error al cambiar el estado'),
      });
    } finally {
      setUpdatingStatus(false);
    }
  }

  async function handleDelete() {
    if (!sesion) return;
    setDeleting(true);
    try {
      await sesionesService.remove(sesion.id);
      navigate('/sesiones', { replace: true });
    } catch (err) {
      setFeedback({
        type: 'error',
        message: getApiErrorMessage(err, 'Error al eliminar la sesión'),
      });
      setConfirmOpen(false);
    } finally {
      setDeleting(false);
    }
  }

  if (loading) {
    return (
      <StateMessage
        variant="loading"
        title="Cargando detalle de sesión..."
        description="Obteniendo los datos desde el servidor."
      />
    );
  }

  if (error || !sesion) {
    return (
      <div className="flex flex-col gap-4">
        <Link
          to="/sesiones"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline w-fit"
        >
          <span className="material-symbols-outlined text-[18px]">
            arrow_back
          </span>
          <span>Volver a sesiones</span>
        </Link>
        <StateMessage
          variant="error"
          title="No encontramos la sesión"
          description={error || 'La sesión solicitada no existe.'}
          actionLabel="Reintentar"
          onAction={loadDetalle}
        />
      </div>
    );
  }

  const cliente = clientes.find((item) => item.id === sesion.cliente_id) || null;
  const estadoMeta = getEstadoMeta(sesion.estado);
  const waDigits = cliente?.telefono
    ? cliente.telefono.replace(/[^0-9]/g, '')
    : '';

  return (
    <div className="flex flex-col gap-5">
      {/* Top Back Bar */}
      <div className="flex items-center justify-between gap-3">
        <Link
          to="/sesiones"
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-surface-container-low hover:bg-surface-container-high text-on-surface text-sm font-semibold transition-colors"
        >
          <span className="material-symbols-outlined text-[18px]">
            arrow_back
          </span>
          <span>Sesiones</span>
        </Link>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={editing ? () => setEditing(false) : startEditing}
            className="h-10 px-3.5 rounded-lg bg-surface-container-high hover:bg-surface-bright text-on-surface text-sm font-semibold flex items-center gap-1.5 transition-colors"
          >
            <span className="material-symbols-outlined text-[18px]">
              {editing ? 'close' : 'edit'}
            </span>
            <span>{editing ? 'Cancelar' : 'Editar'}</span>
          </button>

          <button
            type="button"
            onClick={() => setConfirmOpen(true)}
            className="h-10 px-3.5 rounded-lg bg-error-container/40 hover:bg-error-container/70 text-error text-sm font-semibold flex items-center gap-1.5 transition-colors"
          >
            <span className="material-symbols-outlined text-[18px]">
              delete
            </span>
            <span>Eliminar</span>
          </button>
        </div>
      </div>

      <FeedbackBanner feedback={feedback} onClose={() => setFeedback(null)} />

      {/* Hero Viewfinder Card */}
      <section className="relative rounded-2xl bg-surface-container-low border border-outline-variant/30 p-5 shadow-md flex flex-col gap-4">
        <div className="absolute top-2.5 left-2.5 w-3.5 h-3.5 border-t-2 border-l-2 border-primary/50 pointer-events-none" />
        <div className="absolute top-2.5 right-2.5 w-3.5 h-3.5 border-t-2 border-r-2 border-primary/50 pointer-events-none" />

        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-primary">
              {sesion.tipo_sesion}
            </span>
            <h1 className="text-2xl font-bold text-on-surface mt-1">
              {sesion.titulo}
            </h1>
          </div>

          <span
            className={`px-3 py-1 rounded-full text-xs font-semibold flex items-center gap-1.5 ${estadoMeta.badgeClass}`}
          >
            <span className={`w-2 h-2 rounded-full ${estadoMeta.dotClass}`} />
            {estadoMeta.label}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-surface-container p-3.5 rounded-xl text-sm">
          <div className="flex items-center gap-2 text-on-surface">
            <span className="material-symbols-outlined text-primary text-[19px]">
              calendar_today
            </span>
            <span>{formatDateTime(sesion.fecha_hora)}</span>
          </div>

          <div className="flex items-center gap-2 text-on-surface-variant">
            <span className="material-symbols-outlined text-tertiary text-[19px]">
              location_on
            </span>
            <span>{sesion.ubicacion || 'Sin ubicación especificada'}</span>
          </div>
        </div>

        {/* Estado selector (PATCH) */}
        <div className="flex flex-col gap-2 pt-1">
          <span className="text-xs font-semibold uppercase tracking-wider text-outline">
            Cambiar estado de la sesión
          </span>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {ESTADOS_SESION.map((item) => {
              const isSelected = sesion.estado === item.value;
              return (
                <button
                  key={item.value}
                  type="button"
                  disabled={updatingStatus}
                  onClick={() => handleEstadoChange(item.value)}
                  className={`h-10 px-3 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 border transition-all disabled:opacity-60 ${
                    isSelected
                      ? 'bg-primary-container text-on-primary-container border-primary shadow-sm'
                      : 'bg-surface-container text-on-surface-variant hover:text-on-surface border-outline-variant/30'
                  }`}
                >
                  <span
                    className={`w-2 h-2 rounded-full ${item.dotClass}`}
                  />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {editing && editForm ? (
        <section className="rounded-2xl bg-surface-container-low border border-outline-variant/30 p-5 shadow-md">
          <h2 className="text-lg font-semibold text-on-surface mb-4">
            Editar sesión
          </h2>
          <form
            onSubmit={handleSaveEdit}
            noValidate
            className="flex flex-col gap-3.5"
          >
            <div>
              <label
                htmlFor="detail-edit-titulo"
                className="block text-xs font-semibold text-on-surface-variant mb-1"
              >
                Título *
              </label>
              <input
                id="detail-edit-titulo"
                name="titulo"
                type="text"
                value={editForm.titulo}
                onChange={handleEditChange}
                className={INPUT_CLASS}
                required
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label
                  htmlFor="detail-edit-cliente"
                  className="block text-xs font-semibold text-on-surface-variant mb-1"
                >
                  Cliente *
                </label>
                <select
                  id="detail-edit-cliente"
                  name="cliente_id"
                  value={editForm.cliente_id}
                  onChange={handleEditChange}
                  className={INPUT_CLASS}
                >
                  {clientes.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.nombre_completo}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="detail-edit-tipo"
                  className="block text-xs font-semibold text-on-surface-variant mb-1"
                >
                  Tipo de sesión *
                </label>
                <input
                  id="detail-edit-tipo"
                  name="tipo_sesion"
                  type="text"
                  value={editForm.tipo_sesion}
                  onChange={handleEditChange}
                  className={INPUT_CLASS}
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label
                  htmlFor="detail-edit-fecha"
                  className="block text-xs font-semibold text-on-surface-variant mb-1"
                >
                  Fecha y hora *
                </label>
                <input
                  id="detail-edit-fecha"
                  name="fecha_hora"
                  type="datetime-local"
                  value={editForm.fecha_hora}
                  onChange={handleEditChange}
                  className={INPUT_CLASS}
                  required
                />
              </div>

              <div>
                <label
                  htmlFor="detail-edit-ubicacion"
                  className="block text-xs font-semibold text-on-surface-variant mb-1"
                >
                  Ubicación
                </label>
                <input
                  id="detail-edit-ubicacion"
                  name="ubicacion"
                  type="text"
                  value={editForm.ubicacion}
                  onChange={handleEditChange}
                  className={INPUT_CLASS}
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="detail-edit-descripcion"
                className="block text-xs font-semibold text-on-surface-variant mb-1"
              >
                Descripción
              </label>
              <textarea
                id="detail-edit-descripcion"
                name="descripcion"
                rows={2}
                value={editForm.descripcion}
                onChange={handleEditChange}
                className={TEXTAREA_CLASS}
              />
            </div>

            <div>
              <label
                htmlFor="detail-edit-requerimientos"
                className="block text-xs font-semibold text-on-surface-variant mb-1"
              >
                Requerimientos
              </label>
              <textarea
                id="detail-edit-requerimientos"
                name="requerimientos"
                rows={2}
                value={editForm.requerimientos}
                onChange={handleEditChange}
                className={TEXTAREA_CLASS}
              />
            </div>

            <div>
              <label
                htmlFor="detail-edit-notas"
                className="block text-xs font-semibold text-on-surface-variant mb-1"
              >
                Notas
              </label>
              <input
                id="detail-edit-notas"
                name="notas"
                type="text"
                value={editForm.notas}
                onChange={handleEditChange}
                className={INPUT_CLASS}
              />
            </div>

            {editError && (
              <p
                role="alert"
                className="text-sm text-error bg-error-container/30 border border-error/40 rounded-lg px-3 py-2"
              >
                {editError}
              </p>
            )}

            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setEditing(false)}
                disabled={saving}
                className="h-11 px-4 rounded-xl bg-surface-container text-on-surface-variant hover:text-on-surface text-sm font-semibold"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={saving}
                className="h-11 px-5 rounded-xl bg-primary-container text-on-primary-container hover:brightness-110 text-sm font-semibold disabled:opacity-60"
              >
                {saving ? 'Guardando...' : 'Guardar cambios'}
              </button>
            </div>
          </form>
        </section>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Linked Client Card */}
          <section className="rounded-xl bg-surface-container p-4 border border-outline-variant/25 flex flex-col gap-3">
            <div className="flex items-start justify-between gap-2">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-outline block">
                  Cliente vinculado
                </span>
                <h2 className="text-base font-semibold text-on-surface mt-0.5">
                  {cliente?.nombre_completo || sesion.cliente_id}
                </h2>
                {cliente?.email && (
                  <p className="text-xs text-on-surface-variant">
                    {cliente.email}
                  </p>
                )}
              </div>

              {cliente && (
                <div className="flex items-center gap-1.5">
                  {cliente.telefono && (
                    <a
                      href={`tel:${cliente.telefono}`}
                      aria-label="Llamar al cliente"
                      className="w-9 h-9 rounded-lg bg-surface-container-highest text-on-surface hover:text-primary flex items-center justify-center transition-colors"
                    >
                      <span className="material-symbols-outlined text-[18px]">
                        call
                      </span>
                    </a>
                  )}
                  {waDigits && (
                    <a
                      href={`https://wa.me/${waDigits}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="Enviar WhatsApp al cliente"
                      className="w-9 h-9 rounded-lg bg-tertiary-container/30 text-tertiary hover:bg-tertiary hover:text-on-tertiary flex items-center justify-center transition-colors"
                    >
                      <span className="material-symbols-outlined text-[18px]">
                        chat
                      </span>
                    </a>
                  )}
                </div>
              )}
            </div>

            {cliente?.preferencias && (
              <div className="rounded-lg bg-surface-container-low p-3 flex items-start gap-2">
                <span className="material-symbols-outlined text-[17px] text-secondary shrink-0 mt-0.5">
                  palette
                </span>
                <div>
                  <span className="text-[10px] font-bold uppercase text-secondary block">
                    Preferencias del cliente
                  </span>
                  <p className="text-xs text-on-surface-variant mt-0.5 leading-relaxed">
                    {cliente.preferencias}
                  </p>
                </div>
              </div>
            )}
          </section>

          {/* Session Details Card */}
          <section className="rounded-xl bg-surface-container p-4 border border-outline-variant/25 flex flex-col gap-3">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-primary text-[20px]">
                assignment
              </span>
              <h2 className="text-base font-semibold text-on-surface">
                Descripción, requerimientos y notas
              </h2>
            </div>

            <div className="flex flex-col gap-2.5 text-xs">
              <div className="rounded-lg bg-surface-container-low p-3">
                <span className="text-[10px] font-bold uppercase tracking-wider text-outline block mb-1">
                  Descripción
                </span>
                <p className="text-on-surface leading-relaxed">
                  {sesion.descripcion || 'Sin descripción cargada.'}
                </p>
              </div>

              <div className="rounded-lg bg-surface-container-low p-3">
                <span className="text-[10px] font-bold uppercase tracking-wider text-secondary block mb-1">
                  Requerimientos
                </span>
                <p className="text-on-surface leading-relaxed">
                  {sesion.requerimientos || 'Sin requerimientos cargados.'}
                </p>
              </div>

              <div className="rounded-lg bg-surface-container-low p-3">
                <span className="text-[10px] font-bold uppercase tracking-wider text-outline block mb-1">
                  Notas
                </span>
                <p className="text-on-surface leading-relaxed">
                  {sesion.notas || 'Sin notas adicionales.'}
                </p>
              </div>
            </div>
          </section>
        </div>
      )}

      <ConfirmModal
        open={confirmOpen}
        title="Eliminar sesión"
        message={`¿Seguro que querés eliminar la sesión "${sesion.titulo}"?`}
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setConfirmOpen(false)}
      />
    </div>
  );
}

export default DetalleSesionPage;
