import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import * as clientesService from '../services/clientes.service.js';
import * as sesionesService from '../services/sesiones.service.js';
import {
  ESTADOS_SESION,
  formatDateTime,
  getApiErrorMessage,
  getEstadoMeta,
  toDateTimeLocalValue,
} from '../utils/sesionHelpers.js';
import ConfirmModal from './ui/ConfirmModal.jsx';
import StateMessage from './ui/StateMessage.jsx';

const EMPTY_EDIT_FORM = {
  cliente_id: '',
  titulo: '',
  tipo_sesion: '',
  fecha_hora: '',
  ubicacion: '',
  descripcion: '',
  requerimientos: '',
  notas: '',
  estado: 'agendado',
};

const INPUT_CLASS =
  'w-full h-11 px-3 rounded-lg bg-surface text-on-surface text-sm border border-outline-variant/30 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors';

const TEXTAREA_CLASS =
  'w-full p-3 rounded-lg bg-surface text-on-surface text-sm border border-outline-variant/30 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors resize-none';

function SesionList({
  refreshKey,
  onChanged,
  onFeedback,
  initialEstado = 'all',
}) {
  const [sesiones, setSesiones] = useState([]);
  const [clientes, setClientes] = useState([]);
  const [clientesMap, setClientesMap] = useState({});
  const [estadoFilter, setEstadoFilter] = useState(initialEstado || 'all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editError, setEditError] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState(EMPTY_EDIT_FORM);
  const [savingId, setSavingId] = useState(null);
  const [statusUpdatingId, setStatusUpdatingId] = useState(null);
  const [sessionToDelete, setSessionToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    setEstadoFilter(initialEstado || 'all');
  }, [initialEstado]);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [sesionesData, clientesData] = await Promise.all([
        sesionesService.getAll(),
        clientesService.getAll(),
      ]);

      const map = {};
      for (const cliente of clientesData) {
        map[cliente.id] = cliente.nombre_completo;
      }

      setClientes(clientesData);
      setClientesMap(map);
      setSesiones(sesionesData);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Error al cargar las sesiones'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData, refreshKey]);

  function startEditing(sesion) {
    setEditError('');
    setEditingId(sesion.id);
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
  }

  function cancelEditing() {
    setEditingId(null);
    setEditForm(EMPTY_EDIT_FORM);
    setEditError('');
  }

  function handleEditChange(event) {
    const { name, value } = event.target;
    setEditForm((prev) => ({ ...prev, [name]: value }));
  }

  async function handleEditSubmit(event, id) {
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

    setSavingId(id);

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

      const updated = await sesionesService.update(id, payload);
      setSesiones((prev) =>
        prev.map((item) => (item.id === id ? updated : item))
      );
      cancelEditing();
      if (onFeedback) {
        onFeedback({
          type: 'success',
          message: `Sesión "${updated.titulo}" actualizada.`,
        });
      }
      if (onChanged) onChanged();
    } catch (err) {
      const message = getApiErrorMessage(err, 'Error al actualizar la sesión');
      setEditError(message);
      if (onFeedback) {
        onFeedback({ type: 'error', message });
      }
    } finally {
      setSavingId(null);
    }
  }

  async function handleQuickEstadoChange(sesion, newEstado) {
    if (sesion.estado === newEstado) return;

    setStatusUpdatingId(sesion.id);
    try {
      const updated = await sesionesService.update(sesion.id, {
        estado: newEstado,
      });
      setSesiones((prev) =>
        prev.map((item) => (item.id === sesion.id ? updated : item))
      );
      const estadoLabel = getEstadoMeta(updated.estado).label;
      if (onFeedback) {
        onFeedback({
          type: 'success',
          message: `Estado de "${updated.titulo}" cambiado a ${estadoLabel}.`,
        });
      }
      if (onChanged) onChanged();
    } catch (err) {
      const message = getApiErrorMessage(
        err,
        'Error al cambiar el estado de la sesión'
      );
      if (onFeedback) {
        onFeedback({ type: 'error', message });
      }
    } finally {
      setStatusUpdatingId(null);
    }
  }

  async function confirmDelete() {
    if (!sessionToDelete) return;

    setDeleting(true);
    try {
      await sesionesService.remove(sessionToDelete.id);
      const deletedTitle = sessionToDelete.titulo;
      setSesiones((prev) =>
        prev.filter((item) => item.id !== sessionToDelete.id)
      );
      if (editingId === sessionToDelete.id) {
        cancelEditing();
      }
      setSessionToDelete(null);
      if (onFeedback) {
        onFeedback({
          type: 'success',
          message: `Sesión "${deletedTitle}" eliminada.`,
        });
      }
      if (onChanged) onChanged();
    } catch (err) {
      const message = getApiErrorMessage(err, 'Error al eliminar la sesión');
      if (onFeedback) {
        onFeedback({ type: 'error', message });
      }
      setSessionToDelete(null);
    } finally {
      setDeleting(false);
    }
  }

  if (loading) {
    return (
      <StateMessage
        variant="loading"
        title="Cargando sesiones..."
        description="Obteniendo las sesiones del estudio."
      />
    );
  }

  if (error) {
    return (
      <StateMessage
        variant="error"
        title="No pudimos cargar las sesiones"
        description={error}
        actionLabel="Reintentar"
        onAction={fetchData}
      />
    );
  }

  if (sesiones.length === 0) {
    return (
      <StateMessage
        variant="empty"
        icon="photo_camera"
        title="No hay sesiones registradas"
        description="Creá una nueva sesión para empezar a organizar tus rodajes y ediciones."
      />
    );
  }

  const countsByEstado = ESTADOS_SESION.reduce((acc, item) => {
    acc[item.value] = sesiones.filter((s) => s.estado === item.value).length;
    return acc;
  }, {});

  const filteredSesiones =
    estadoFilter === 'all'
      ? sesiones
      : sesiones.filter((sesion) => sesion.estado === estadoFilter);

  return (
    <section className="flex flex-col gap-4">
      {/* Status filter pills */}
      <div
        role="tablist"
        aria-label="Filtrar sesiones por estado"
        className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar"
      >
        <button
          type="button"
          role="tab"
          aria-selected={estadoFilter === 'all'}
          onClick={() => setEstadoFilter('all')}
          className={`shrink-0 flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors ${
            estadoFilter === 'all'
              ? 'bg-primary text-on-primary shadow-sm'
              : 'bg-surface-container text-on-surface-variant hover:text-on-surface'
          }`}
        >
          <span>Todas</span>
          <span className="px-1.5 py-0.5 rounded-full bg-surface-container-highest/50 text-[10px]">
            {sesiones.length}
          </span>
        </button>

        {ESTADOS_SESION.map((estado) => {
          const isActive = estadoFilter === estado.value;
          return (
            <button
              key={estado.value}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setEstadoFilter(estado.value)}
              className={`shrink-0 flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors ${
                isActive
                  ? 'bg-primary text-on-primary shadow-sm'
                  : 'bg-surface-container text-on-surface-variant hover:text-on-surface'
              }`}
            >
              <span className={`w-2 h-2 rounded-full ${estado.dotClass}`} />
              <span>{estado.filterLabel}</span>
              <span className="px-1.5 py-0.5 rounded-full bg-surface-container-highest/50 text-[10px]">
                {countsByEstado[estado.value] || 0}
              </span>
            </button>
          );
        })}
      </div>

      {filteredSesiones.length === 0 ? (
        <StateMessage
          variant="empty"
          icon="filter_alt_off"
          title="No hay sesiones con este estado"
          description="Todavía no tenés sesiones en esta etapa del flujo de trabajo."
          actionLabel="Ver todas las sesiones"
          onAction={() => setEstadoFilter('all')}
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {filteredSesiones.map((sesion) => {
            const estadoMeta = getEstadoMeta(sesion.estado);
            const isEditing = editingId === sesion.id;
            const clienteNombre =
              clientesMap[sesion.cliente_id] || 'Cliente sin nombre';

            return (
              <article
                key={sesion.id}
                className="bg-surface-container rounded-xl p-4 border border-outline-variant/25 shadow-sm flex flex-col gap-3"
              >
                {isEditing ? (
                  <form
                    onSubmit={(event) => handleEditSubmit(event, sesion.id)}
                    noValidate
                    className="flex flex-col gap-3"
                  >
                    <span className="text-xs font-bold uppercase tracking-wider text-primary">
                      Editando sesión
                    </span>

                    <div>
                      <label
                        htmlFor={`edit-titulo-${sesion.id}`}
                        className="block text-xs font-semibold text-on-surface-variant mb-1"
                      >
                        Título *
                      </label>
                      <input
                        id={`edit-titulo-${sesion.id}`}
                        name="titulo"
                        type="text"
                        value={editForm.titulo}
                        onChange={handleEditChange}
                        className={INPUT_CLASS}
                        required
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <div>
                        <label
                          htmlFor={`edit-cliente-${sesion.id}`}
                          className="block text-xs font-semibold text-on-surface-variant mb-1"
                        >
                          Cliente *
                        </label>
                        <select
                          id={`edit-cliente-${sesion.id}`}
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
                          htmlFor={`edit-tipo-${sesion.id}`}
                          className="block text-xs font-semibold text-on-surface-variant mb-1"
                        >
                          Tipo de sesión *
                        </label>
                        <input
                          id={`edit-tipo-${sesion.id}`}
                          name="tipo_sesion"
                          type="text"
                          value={editForm.tipo_sesion}
                          onChange={handleEditChange}
                          className={INPUT_CLASS}
                          required
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <div>
                        <label
                          htmlFor={`edit-fecha-${sesion.id}`}
                          className="block text-xs font-semibold text-on-surface-variant mb-1"
                        >
                          Fecha y hora *
                        </label>
                        <input
                          id={`edit-fecha-${sesion.id}`}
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
                          htmlFor={`edit-estado-${sesion.id}`}
                          className="block text-xs font-semibold text-on-surface-variant mb-1"
                        >
                          Estado
                        </label>
                        <select
                          id={`edit-estado-${sesion.id}`}
                          name="estado"
                          value={editForm.estado}
                          onChange={handleEditChange}
                          className={INPUT_CLASS}
                        >
                          {ESTADOS_SESION.map((item) => (
                            <option key={item.value} value={item.value}>
                              {item.label}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor={`edit-ubicacion-${sesion.id}`}
                        className="block text-xs font-semibold text-on-surface-variant mb-1"
                      >
                        Ubicación
                      </label>
                      <input
                        id={`edit-ubicacion-${sesion.id}`}
                        name="ubicacion"
                        type="text"
                        value={editForm.ubicacion}
                        onChange={handleEditChange}
                        className={INPUT_CLASS}
                      />
                    </div>

                    <div>
                      <label
                        htmlFor={`edit-descripcion-${sesion.id}`}
                        className="block text-xs font-semibold text-on-surface-variant mb-1"
                      >
                        Descripción
                      </label>
                      <textarea
                        id={`edit-descripcion-${sesion.id}`}
                        name="descripcion"
                        rows={2}
                        value={editForm.descripcion}
                        onChange={handleEditChange}
                        className={TEXTAREA_CLASS}
                      />
                    </div>

                    <div>
                      <label
                        htmlFor={`edit-requerimientos-${sesion.id}`}
                        className="block text-xs font-semibold text-on-surface-variant mb-1"
                      >
                        Requerimientos
                      </label>
                      <textarea
                        id={`edit-requerimientos-${sesion.id}`}
                        name="requerimientos"
                        rows={2}
                        value={editForm.requerimientos}
                        onChange={handleEditChange}
                        className={TEXTAREA_CLASS}
                      />
                    </div>

                    <div>
                      <label
                        htmlFor={`edit-notas-${sesion.id}`}
                        className="block text-xs font-semibold text-on-surface-variant mb-1"
                      >
                        Notas
                      </label>
                      <input
                        id={`edit-notas-${sesion.id}`}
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
                        className="text-xs text-error bg-error-container/30 border border-error/40 rounded-lg px-3 py-2"
                      >
                        {editError}
                      </p>
                    )}

                    <div className="flex items-center justify-end gap-2 pt-1">
                      <button
                        type="button"
                        onClick={cancelEditing}
                        disabled={savingId === sesion.id}
                        className="h-10 px-3.5 rounded-lg bg-surface-container-low text-on-surface-variant hover:text-on-surface text-xs font-semibold transition-colors"
                      >
                        Cancelar
                      </button>
                      <button
                        type="submit"
                        disabled={savingId === sesion.id}
                        className="h-10 px-4 rounded-lg bg-primary-container text-on-primary-container hover:brightness-110 text-xs font-semibold transition-all disabled:opacity-60"
                      >
                        {savingId === sesion.id ? 'Guardando...' : 'Guardar cambios'}
                      </button>
                    </div>
                  </form>
                ) : (
                  <>
                    {/* Header */}
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-start gap-2.5 min-w-0">
                        <div className="w-10 h-10 rounded-lg bg-surface-container-high flex items-center justify-center text-primary shrink-0">
                          <span className="material-symbols-outlined text-[20px]">
                            photo_camera
                          </span>
                        </div>
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-surface-container-highest text-primary">
                              {sesion.tipo_sesion}
                            </span>
                            <span className="text-xs text-outline">
                              {clienteNombre}
                            </span>
                          </div>
                          <h3 className="text-base font-semibold text-on-surface mt-1 leading-snug">
                            {sesion.titulo}
                          </h3>
                        </div>
                      </div>

                      <span
                        className={`shrink-0 px-2.5 py-1 rounded-full text-[11px] font-semibold flex items-center gap-1.5 ${estadoMeta.badgeClass}`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${estadoMeta.dotClass}`}
                        />
                        {estadoMeta.label}
                      </span>
                    </div>

                    {/* Date & Location */}
                    <div className="bg-surface-container-low rounded-lg p-3 flex flex-col gap-1.5 text-xs text-on-surface-variant">
                      <div className="flex items-center gap-2">
                        <span className="material-symbols-outlined text-[16px] text-primary">
                          calendar_today
                        </span>
                        <span className="text-on-surface font-medium">
                          {formatDateTime(sesion.fecha_hora)}
                        </span>
                      </div>
                      {sesion.ubicacion && (
                        <div className="flex items-center gap-2">
                          <span className="material-symbols-outlined text-[16px] text-secondary">
                            location_on
                          </span>
                          <span className="truncate">{sesion.ubicacion}</span>
                        </div>
                      )}
                    </div>

                    {/* Description / Requirements / Notes */}
                    {(sesion.descripcion ||
                      sesion.requerimientos ||
                      sesion.notas) && (
                      <div className="flex flex-col gap-1.5 text-xs text-on-surface-variant">
                        {sesion.descripcion && (
                          <p className="line-clamp-2 leading-relaxed">
                            {sesion.descripcion}
                          </p>
                        )}
                        {sesion.requerimientos && (
                          <p className="text-outline line-clamp-1">
                            <strong className="text-on-surface-variant">
                              Requerimientos:
                            </strong>{' '}
                            {sesion.requerimientos}
                          </p>
                        )}
                        {sesion.notas && (
                          <p className="text-outline line-clamp-1">
                            <strong className="text-secondary">Notas:</strong>{' '}
                            {sesion.notas}
                          </p>
                        )}
                      </div>
                    )}

                    {/* Quick Status Change */}
                    <div className="flex items-center justify-between gap-2 bg-surface-container-low/70 px-3 py-2 rounded-lg">
                      <label
                        htmlFor={`quick-estado-${sesion.id}`}
                        className="text-[11px] font-semibold uppercase tracking-wider text-outline shrink-0"
                      >
                        Estado:
                      </label>
                      <select
                        id={`quick-estado-${sesion.id}`}
                        aria-label={`Cambiar estado de ${sesion.titulo}`}
                        value={sesion.estado}
                        disabled={statusUpdatingId === sesion.id}
                        onChange={(e) =>
                          handleQuickEstadoChange(sesion, e.target.value)
                        }
                        className="h-9 px-2.5 rounded-lg bg-surface-container-high text-on-surface text-xs font-semibold border border-outline-variant/30 focus:outline-none focus:border-primary disabled:opacity-60"
                      >
                        {ESTADOS_SESION.map((item) => (
                          <option key={item.value} value={item.value}>
                            {item.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Action buttons */}
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2 mt-auto border-t border-outline-variant/20">
                      <Link
                        to={`/sesiones/${sesion.id}`}
                        className="h-9 px-3 rounded-lg bg-surface-bright hover:bg-surface-container-highest text-on-surface text-xs font-semibold flex items-center gap-1.5 transition-colors"
                      >
                        <span className="material-symbols-outlined text-[16px] text-primary">
                          visibility
                        </span>
                        <span>Ver detalle</span>
                      </Link>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => startEditing(sesion)}
                          className="h-9 px-3 rounded-lg bg-surface-container-high hover:bg-surface-bright text-on-surface text-xs font-semibold flex items-center gap-1 transition-colors"
                        >
                          <span className="material-symbols-outlined text-[15px]">
                            edit
                          </span>
                          <span>Editar</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setSessionToDelete(sesion)}
                          className="h-9 px-3 rounded-lg bg-error-container/30 hover:bg-error-container/60 text-error text-xs font-semibold flex items-center gap-1 transition-colors"
                        >
                          <span className="material-symbols-outlined text-[15px]">
                            delete
                          </span>
                          <span>Eliminar</span>
                        </button>
                      </div>
                    </div>
                  </>
                )}
              </article>
            );
          })}
        </div>
      )}

      <ConfirmModal
        open={Boolean(sessionToDelete)}
        title="Eliminar sesión"
        message={
          sessionToDelete
            ? `¿Seguro que querés eliminar la sesión "${sessionToDelete.titulo}"?`
            : ''
        }
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setSessionToDelete(null)}
      />
    </section>
  );
}

export default SesionList;
