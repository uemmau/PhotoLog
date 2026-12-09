import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import * as clientesService from '../services/clientes.service.js';
import { getApiErrorMessage } from '../utils/sesionHelpers.js';
import ConfirmModal from './ui/ConfirmModal.jsx';
import StateMessage from './ui/StateMessage.jsx';

const EMPTY_EDIT_FORM = {
  nombre_completo: '',
  telefono: '',
  email: '',
  preferencias: '',
  notas: '',
};

const INPUT_CLASS =
  'w-full h-11 px-3 rounded-lg bg-surface text-on-surface text-sm border border-outline-variant/30 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors';

const TEXTAREA_CLASS =
  'w-full p-3 rounded-lg bg-surface text-on-surface text-sm border border-outline-variant/30 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors resize-none';

function getInitials(name) {
  if (!name) return '?';
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('');
}

function getWhatsAppDigits(telefono) {
  if (!telefono) return '';
  return telefono.replace(/[^0-9]/g, '');
}

function ClienteList({ refreshKey, onChanged, onFeedback }) {
  const [clientes, setClientes] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editError, setEditError] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState(EMPTY_EDIT_FORM);
  const [savingId, setSavingId] = useState(null);
  const [clientToDelete, setClientToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchClientes = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await clientesService.getAll();
      setClientes(data);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Error al cargar los clientes'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchClientes();
  }, [fetchClientes, refreshKey]);

  function startEditing(cliente) {
    setEditError('');
    setEditingId(cliente.id);
    setEditForm({
      nombre_completo: cliente.nombre_completo || '',
      telefono: cliente.telefono || '',
      email: cliente.email || '',
      preferencias: cliente.preferencias || '',
      notas: cliente.notas || '',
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

    if (!editForm.nombre_completo.trim()) {
      setEditError('El nombre completo es obligatorio.');
      return;
    }

    setSavingId(id);

    try {
      const payload = {
        nombre_completo: editForm.nombre_completo.trim(),
        telefono: editForm.telefono.trim() || null,
        email: editForm.email.trim() || null,
        preferencias: editForm.preferencias.trim() || null,
        notas: editForm.notas.trim() || null,
      };

      const updated = await clientesService.update(id, payload);
      setClientes((prev) =>
        prev.map((cliente) => (cliente.id === id ? updated : cliente))
      );
      setEditingId(null);
      setEditForm(EMPTY_EDIT_FORM);
      if (onFeedback) {
        onFeedback({
          type: 'success',
          message: `Datos de "${updated.nombre_completo}" actualizados.`,
        });
      }
      if (onChanged) onChanged();
    } catch (err) {
      const message = getApiErrorMessage(err, 'Error al actualizar el cliente');
      setEditError(message);
      if (onFeedback) {
        onFeedback({ type: 'error', message });
      }
    } finally {
      setSavingId(null);
    }
  }

  async function confirmDelete() {
    if (!clientToDelete) return;

    setDeleting(true);
    try {
      await clientesService.remove(clientToDelete.id);
      const deletedName = clientToDelete.nombre_completo;
      setClientes((prev) =>
        prev.filter((item) => item.id !== clientToDelete.id)
      );
      if (editingId === clientToDelete.id) {
        cancelEditing();
      }
      setClientToDelete(null);
      if (onFeedback) {
        onFeedback({
          type: 'success',
          message: `Cliente "${deletedName}" eliminado correctamente.`,
        });
      }
      if (onChanged) onChanged();
    } catch (err) {
      const message = getApiErrorMessage(err, 'Error al eliminar el cliente');
      if (onFeedback) {
        onFeedback({ type: 'error', message });
      }
      setClientToDelete(null);
    } finally {
      setDeleting(false);
    }
  }

  if (loading) {
    return (
      <StateMessage
        variant="loading"
        title="Cargando clientes..."
        description="Consultando el directorio del estudio."
      />
    );
  }

  if (error) {
    return (
      <StateMessage
        variant="error"
        title="No pudimos cargar los clientes"
        description={error}
        actionLabel="Reintentar"
        onAction={fetchClientes}
      />
    );
  }

  if (clientes.length === 0) {
    return (
      <StateMessage
        variant="empty"
        icon="groups"
        title="No hay clientes registrados"
        description="Agregá tu primer contacto para comenzar a agendar sesiones."
      />
    );
  }

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filteredClientes = normalizedQuery
    ? clientes.filter((cliente) =>
        [
          cliente.nombre_completo,
          cliente.email,
          cliente.telefono,
          cliente.preferencias,
          cliente.notas,
        ]
          .filter(Boolean)
          .some((field) => field.toLowerCase().includes(normalizedQuery))
      )
    : clientes;

  return (
    <section className="flex flex-col gap-4">
      {/* Search bar & count */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1">
          <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-outline text-[20px] pointer-events-none">
            search
          </span>
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Buscar por nombre, email, teléfono o preferencias..."
            aria-label="Buscar clientes"
            className="w-full h-11 bg-surface-container-low text-on-surface placeholder:text-outline/70 text-sm pl-10 pr-4 rounded-xl border border-outline-variant/25 focus:outline-none focus:border-primary focus:bg-surface-container transition-all"
          />
        </div>
        <span className="text-xs font-semibold text-outline px-1 shrink-0">
          {filteredClientes.length} de {clientes.length} clientes
        </span>
      </div>

      {filteredClientes.length === 0 ? (
        <StateMessage
          variant="empty"
          icon="person_search"
          title="No se encontraron clientes"
          description="Probá con otro término de búsqueda o limpiá el filtro."
          actionLabel="Limpiar búsqueda"
          onAction={() => setSearchQuery('')}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {filteredClientes.map((cliente) => {
            const waDigits = getWhatsAppDigits(cliente.telefono);
            const isEditing = editingId === cliente.id;

            return (
              <article
                key={cliente.id}
                className="bg-surface-container-low border border-outline-variant/25 rounded-xl p-4 shadow-sm flex flex-col gap-3"
              >
                {isEditing ? (
                  <form
                    onSubmit={(event) => handleEditSubmit(event, cliente.id)}
                    noValidate
                    className="flex flex-col gap-3"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold uppercase tracking-wider text-primary">
                        Editando cliente
                      </span>
                    </div>

                    <div>
                      <label
                        htmlFor={`edit-nombre-${cliente.id}`}
                        className="block text-xs font-semibold text-on-surface-variant mb-1"
                      >
                        Nombre completo *
                      </label>
                      <input
                        id={`edit-nombre-${cliente.id}`}
                        name="nombre_completo"
                        type="text"
                        value={editForm.nombre_completo}
                        onChange={handleEditChange}
                        className={INPUT_CLASS}
                        required
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <div>
                        <label
                          htmlFor={`edit-telefono-${cliente.id}`}
                          className="block text-xs font-semibold text-on-surface-variant mb-1"
                        >
                          Teléfono
                        </label>
                        <input
                          id={`edit-telefono-${cliente.id}`}
                          name="telefono"
                          type="tel"
                          value={editForm.telefono}
                          onChange={handleEditChange}
                          className={INPUT_CLASS}
                        />
                      </div>

                      <div>
                        <label
                          htmlFor={`edit-email-${cliente.id}`}
                          className="block text-xs font-semibold text-on-surface-variant mb-1"
                        >
                          Email
                        </label>
                        <input
                          id={`edit-email-${cliente.id}`}
                          name="email"
                          type="email"
                          value={editForm.email}
                          onChange={handleEditChange}
                          className={INPUT_CLASS}
                        />
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor={`edit-preferencias-${cliente.id}`}
                        className="block text-xs font-semibold text-on-surface-variant mb-1"
                      >
                        Preferencias
                      </label>
                      <textarea
                        id={`edit-preferencias-${cliente.id}`}
                        name="preferencias"
                        rows={2}
                        value={editForm.preferencias}
                        onChange={handleEditChange}
                        className={TEXTAREA_CLASS}
                      />
                    </div>

                    <div>
                      <label
                        htmlFor={`edit-notas-${cliente.id}`}
                        className="block text-xs font-semibold text-on-surface-variant mb-1"
                      >
                        Notas
                      </label>
                      <textarea
                        id={`edit-notas-${cliente.id}`}
                        name="notas"
                        rows={2}
                        value={editForm.notas}
                        onChange={handleEditChange}
                        className={TEXTAREA_CLASS}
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
                        disabled={savingId === cliente.id}
                        className="h-10 px-3.5 rounded-lg bg-surface-container text-on-surface-variant hover:text-on-surface text-xs font-semibold transition-colors"
                      >
                        Cancelar
                      </button>
                      <button
                        type="submit"
                        disabled={savingId === cliente.id}
                        className="h-10 px-4 rounded-lg bg-primary-container text-on-primary-container hover:brightness-110 text-xs font-semibold transition-all disabled:opacity-60"
                      >
                        {savingId === cliente.id ? 'Guardando...' : 'Guardar'}
                      </button>
                    </div>
                  </form>
                ) : (
                  <>
                    {/* Header */}
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-11 h-11 rounded-xl bg-primary/15 text-primary font-semibold flex items-center justify-center shrink-0">
                          {getInitials(cliente.nombre_completo)}
                        </div>
                        <div className="min-w-0">
                          <h3 className="text-base font-semibold text-on-surface truncate">
                            {cliente.nombre_completo}
                          </h3>
                          <p className="text-xs text-outline truncate">
                            {cliente.email ||
                              cliente.telefono ||
                              'Sin datos de contacto'}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Contact details */}
                    {(cliente.telefono || cliente.email) && (
                      <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-on-surface-variant">
                        {cliente.telefono && (
                          <span className="flex items-center gap-1">
                            <span className="material-symbols-outlined text-[15px] text-outline">
                              phone
                            </span>
                            {cliente.telefono}
                          </span>
                        )}
                        {cliente.email && (
                          <span className="flex items-center gap-1 truncate">
                            <span className="material-symbols-outlined text-[15px] text-outline">
                              mail
                            </span>
                            {cliente.email}
                          </span>
                        )}
                      </div>
                    )}

                    {/* Preferences */}
                    {cliente.preferencias && (
                      <div className="p-2.5 rounded-lg bg-surface-container flex items-start gap-2">
                        <span className="material-symbols-outlined text-primary text-[17px] shrink-0 mt-0.5">
                          palette
                        </span>
                        <div className="min-w-0">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-outline block">
                            Preferencias
                          </span>
                          <p className="text-xs text-on-surface leading-relaxed">
                            {cliente.preferencias}
                          </p>
                        </div>
                      </div>
                    )}

                    {/* Notes */}
                    {cliente.notas && (
                      <div className="p-2.5 rounded-lg bg-surface-container/60 text-xs text-on-surface-variant leading-relaxed">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-outline block mb-0.5">
                          Notas
                        </span>
                        {cliente.notas}
                      </div>
                    )}

                    {/* Actions */}
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2 mt-auto border-t border-outline-variant/20">
                      <div className="flex items-center gap-1.5">
                        {waDigits && (
                          <a
                            href={`https://wa.me/${waDigits}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="h-9 px-2.5 rounded-lg bg-surface-container-high text-tertiary hover:bg-surface-container-highest text-xs font-semibold flex items-center gap-1 transition-colors"
                          >
                            <span className="material-symbols-outlined text-[15px]">
                              chat
                            </span>
                            <span>WhatsApp</span>
                          </a>
                        )}
                        {cliente.telefono && (
                          <a
                            href={`tel:${cliente.telefono}`}
                            title="Llamar"
                            aria-label={`Llamar a ${cliente.nombre_completo}`}
                            className="h-9 w-9 rounded-lg bg-surface-container-high text-on-surface-variant hover:text-on-surface hover:bg-surface-container-highest flex items-center justify-center transition-colors"
                          >
                            <span className="material-symbols-outlined text-[17px]">
                              call
                            </span>
                          </a>
                        )}
                        <Link
                          to={`/sesiones?nuevo=1&clienteId=${cliente.id}`}
                          className="h-9 px-2.5 rounded-lg bg-surface-container-high text-primary hover:bg-surface-container-highest text-xs font-semibold flex items-center gap-1 transition-colors"
                        >
                          <span className="material-symbols-outlined text-[15px]">
                            add_a_photo
                          </span>
                          <span>Sesión</span>
                        </Link>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => startEditing(cliente)}
                          className="h-9 px-3 rounded-lg bg-surface-container-high hover:bg-surface-bright text-on-surface text-xs font-semibold flex items-center gap-1 transition-colors"
                        >
                          <span className="material-symbols-outlined text-[15px]">
                            edit
                          </span>
                          <span>Editar</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setClientToDelete(cliente)}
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
        open={Boolean(clientToDelete)}
        title="Eliminar cliente"
        message={
          clientToDelete
            ? `¿Seguro que querés eliminar a "${clientToDelete.nombre_completo}"? También se eliminarán sus sesiones asociadas.`
            : ''
        }
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setClientToDelete(null)}
      />
    </section>
  );
}

export default ClienteList;
