import { useEffect, useState } from 'react';
import * as clientesService from '../services/clientes.service.js';
import * as sesionesService from '../services/sesiones.service.js';

const INITIAL_FORM = {
  titulo: '',
  tipo_sesion: '',
  fecha_hora: '',
  cliente_id: '',
};

function SesionForm({ onCreated }) {
  const [form, setForm] = useState(INITIAL_FORM);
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
          setForm((prev) => ({
            ...prev,
            cliente_id: prev.cliente_id || data[0].id,
          }));
        }
      } catch (err) {
        if (!active) return;
        setError(
          err.response?.data?.data?.message ||
            'No se pudieron cargar los clientes'
        );
      } finally {
        if (active) setLoadingClientes(false);
      }
    }

    loadClientes();
    return () => {
      active = false;
    };
  }, []);

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const payload = {
        titulo: form.titulo.trim(),
        tipo_sesion: form.tipo_sesion.trim(),
        fecha_hora: new Date(form.fecha_hora).toISOString(),
        cliente_id: form.cliente_id,
      };

      await sesionesService.create(payload);
      setForm((prev) => ({
        ...INITIAL_FORM,
        cliente_id: prev.cliente_id,
      }));
      if (onCreated) onCreated();
    } catch (err) {
      setError(
        err.response?.data?.data?.message ||
          err.message ||
          'Error al crear la sesión'
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section>
      <h2>Nueva sesión</h2>
      <form onSubmit={handleSubmit}>
        <div>
          <label htmlFor="cliente_id">Cliente</label>
          <select
            id="cliente_id"
            name="cliente_id"
            value={form.cliente_id}
            onChange={handleChange}
            disabled={loadingClientes || clientes.length === 0}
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
          <label htmlFor="titulo">Título</label>
          <input
            id="titulo"
            name="titulo"
            type="text"
            value={form.titulo}
            onChange={handleChange}
            placeholder="Ej. Retrato en estudio"
            required
          />
        </div>

        <div>
          <label htmlFor="tipo_sesion">Tipo de sesión</label>
          <input
            id="tipo_sesion"
            name="tipo_sesion"
            type="text"
            value={form.tipo_sesion}
            onChange={handleChange}
            placeholder="Ej. Retrato, Evento, Producto"
            required
          />
        </div>

        <div>
          <label htmlFor="fecha_hora">Fecha y hora</label>
          <input
            id="fecha_hora"
            name="fecha_hora"
            type="datetime-local"
            value={form.fecha_hora}
            onChange={handleChange}
            required
          />
        </div>

        {error && <p role="alert">Error: {error}</p>}

        <button type="submit" disabled={submitting || loadingClientes}>
          {submitting ? 'Guardando...' : 'Crear sesión'}
        </button>
      </form>
    </section>
  );
}

export default SesionForm;
