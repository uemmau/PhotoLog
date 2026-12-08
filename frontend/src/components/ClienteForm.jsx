import { useState } from 'react';
import * as clientesService from '../services/clientes.service.js';

const INITIAL_FORM = {
  nombre_completo: '',
  telefono: '',
  email: '',
  preferencias: '',
  notas: '',
};

function ClienteForm({ onCreated }) {
  const [form, setForm] = useState(INITIAL_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');

    if (!form.nombre_completo.trim()) {
      setError('El nombre completo es obligatorio.');
      return;
    }

    setSubmitting(true);

    try {
      const payload = {
        nombre_completo: form.nombre_completo.trim(),
        telefono: form.telefono.trim() || null,
        email: form.email.trim() || null,
        preferencias: form.preferencias.trim() || null,
        notas: form.notas.trim() || null,
      };

      await clientesService.create(payload);
      setForm(INITIAL_FORM);
      if (onCreated) onCreated();
    } catch (err) {
      setError(
        err.response?.data?.data?.message ||
          err.message ||
          'Error al registrar el cliente'
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section>
      <h2>Nuevo cliente</h2>
      <form onSubmit={handleSubmit} noValidate>
        <div>
          <label htmlFor="nombre_completo">Nombre completo *</label>
          <input
            id="nombre_completo"
            name="nombre_completo"
            type="text"
            value={form.nombre_completo}
            onChange={handleChange}
            placeholder="Ej. Lucía Fernández"
            required
          />
        </div>

        <div>
          <label htmlFor="telefono">Teléfono</label>
          <input
            id="telefono"
            name="telefono"
            type="tel"
            value={form.telefono}
            onChange={handleChange}
            placeholder="Ej. +54 9 11 5555-1101"
          />
        </div>

        <div>
          <label htmlFor="email">Email</label>
          <input
            id="email"
            name="email"
            type="email"
            value={form.email}
            onChange={handleChange}
            placeholder="Ej. lucia@example.com"
          />
        </div>

        <div>
          <label htmlFor="preferencias">Preferencias</label>
          <textarea
            id="preferencias"
            name="preferencias"
            rows={2}
            value={form.preferencias}
            onChange={handleChange}
            placeholder="Ej. Luz natural, tonos cálidos..."
          />
        </div>

        <div>
          <label htmlFor="notas">Notas</label>
          <textarea
            id="notas"
            name="notas"
            rows={2}
            value={form.notas}
            onChange={handleChange}
            placeholder="Ej. Prefiere coordinación por la tarde..."
          />
        </div>

        {error && <p role="alert">Error: {error}</p>}

        <button type="submit" disabled={submitting}>
          {submitting ? 'Guardando...' : 'Registrar cliente'}
        </button>
      </form>
    </section>
  );
}

export default ClienteForm;
