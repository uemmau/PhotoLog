import { useEffect, useState } from 'react';
import * as clientesService from '../services/clientes.service.js';

const EMPTY_EDIT_FORM = {
  nombre_completo: '',
  telefono: '',
  email: '',
  preferencias: '',
  notas: '',
};

function ClienteList({ refreshKey, onChanged }) {
  const [clientes, setClientes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionError, setActionError] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState(EMPTY_EDIT_FORM);
  const [savingId, setSavingId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  useEffect(() => {
    let active = true;

    async function fetchClientes() {
      setLoading(true);
      setError('');
      try {
        const data = await clientesService.getAll();
        if (!active) return;
        setClientes(data);
      } catch (err) {
        if (!active) return;
        setError(
          err.response?.data?.data?.message ||
            err.message ||
            'Error al cargar los clientes'
        );
      } finally {
        if (active) setLoading(false);
      }
    }

    fetchClientes();
    return () => {
      active = false;
    };
  }, [refreshKey]);

  function startEditing(cliente) {
    setActionError('');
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
    setActionError('');
  }

  function handleEditChange(event) {
    const { name, value } = event.target;
    setEditForm((prev) => ({ ...prev, [name]: value }));
  }

  async function handleEditSubmit(event, id) {
    event.preventDefault();
    setActionError('');

    if (!editForm.nombre_completo.trim()) {
      setActionError('El nombre completo es obligatorio.');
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
      if (onChanged) onChanged();
    } catch (err) {
      setActionError(
        err.response?.data?.data?.message ||
          err.message ||
          'Error al actualizar el cliente'
      );
    } finally {
      setSavingId(null);
    }
  }

  async function handleDelete(cliente) {
    const confirmed = window.confirm(
      `¿Seguro que querés eliminar a "${cliente.nombre_completo}"? También se eliminarán sus sesiones asociadas.`
    );
    if (!confirmed) return;

    setActionError('');
    setDeletingId(cliente.id);

    try {
      await clientesService.remove(cliente.id);
      setClientes((prev) => prev.filter((item) => item.id !== cliente.id));
      if (editingId === cliente.id) {
        setEditingId(null);
        setEditForm(EMPTY_EDIT_FORM);
      }
      if (onChanged) onChanged();
    } catch (err) {
      setActionError(
        err.response?.data?.data?.message ||
          err.message ||
          'Error al eliminar el cliente'
      );
    } finally {
      setDeletingId(null);
    }
  }

  if (loading) {
    return <p>Cargando clientes...</p>;
  }

  if (error) {
    return <p role="alert">Error: {error}</p>;
  }

  if (clientes.length === 0) {
    return (
      <section>
        <h2>Clientes (0)</h2>
        {actionError && <p role="alert">Error: {actionError}</p>}
        <p>No hay clientes registrados.</p>
      </section>
    );
  }

  return (
    <section>
      <h2>Clientes ({clientes.length})</h2>
      {actionError && <p role="alert">Error: {actionError}</p>}
      <ul>
        {clientes.map((cliente) => (
          <li key={cliente.id}>
            {editingId === cliente.id ? (
              <form
                onSubmit={(event) => handleEditSubmit(event, cliente.id)}
                noValidate
              >
                <div>
                  <label htmlFor={`edit-nombre-${cliente.id}`}>
                    Nombre completo *
                  </label>
                  <input
                    id={`edit-nombre-${cliente.id}`}
                    name="nombre_completo"
                    type="text"
                    value={editForm.nombre_completo}
                    onChange={handleEditChange}
                    required
                  />
                </div>

                <div>
                  <label htmlFor={`edit-telefono-${cliente.id}`}>Teléfono</label>
                  <input
                    id={`edit-telefono-${cliente.id}`}
                    name="telefono"
                    type="tel"
                    value={editForm.telefono}
                    onChange={handleEditChange}
                  />
                </div>

                <div>
                  <label htmlFor={`edit-email-${cliente.id}`}>Email</label>
                  <input
                    id={`edit-email-${cliente.id}`}
                    name="email"
                    type="email"
                    value={editForm.email}
                    onChange={handleEditChange}
                  />
                </div>

                <div>
                  <label htmlFor={`edit-preferencias-${cliente.id}`}>
                    Preferencias
                  </label>
                  <textarea
                    id={`edit-preferencias-${cliente.id}`}
                    name="preferencias"
                    rows={2}
                    value={editForm.preferencias}
                    onChange={handleEditChange}
                  />
                </div>

                <div>
                  <label htmlFor={`edit-notas-${cliente.id}`}>Notas</label>
                  <textarea
                    id={`edit-notas-${cliente.id}`}
                    name="notas"
                    rows={2}
                    value={editForm.notas}
                    onChange={handleEditChange}
                  />
                </div>

                <button type="submit" disabled={savingId === cliente.id}>
                  {savingId === cliente.id ? 'Guardando...' : 'Guardar'}
                </button>
                <button
                  type="button"
                  onClick={cancelEditing}
                  disabled={savingId === cliente.id}
                >
                  Cancelar
                </button>
              </form>
            ) : (
              <div>
                <strong>{cliente.nombre_completo}</strong>
                {cliente.telefono && <> | Teléfono: {cliente.telefono}</>}
                {cliente.email && <> | Email: {cliente.email}</>}
                {cliente.preferencias && (
                  <div>Preferencias: {cliente.preferencias}</div>
                )}
                {cliente.notas && <div>Notas: {cliente.notas}</div>}
                <div>
                  <button
                    type="button"
                    onClick={() => startEditing(cliente)}
                    disabled={deletingId === cliente.id}
                  >
                    Editar
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(cliente)}
                    disabled={deletingId === cliente.id}
                  >
                    {deletingId === cliente.id ? 'Eliminando...' : 'Eliminar'}
                  </button>
                </div>
              </div>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}

export default ClienteList;
