import { useState } from 'react';
import * as clientesService from '../services/clientes.service.js';
import { getApiErrorMessage } from '../utils/sesionHelpers.js';

const INITIAL_FORM = {
  nombre_completo: '',
  telefono: '',
  email: '',
  preferencias: '',
  notas: '',
};

const INPUT_CLASS =
  'w-full h-11 px-3.5 rounded-lg bg-surface-container text-on-surface placeholder:text-outline/70 text-sm border border-outline-variant/30 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors';

const TEXTAREA_CLASS =
  'w-full p-3 rounded-lg bg-surface-container text-on-surface placeholder:text-outline/70 text-sm border border-outline-variant/30 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors resize-none';

function ClienteForm({ onCreated, onFeedback, onCancel }) {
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
      if (onFeedback) {
        onFeedback({
          type: 'success',
          message: `Cliente "${payload.nombre_completo}" registrado correctamente.`,
        });
      }
      if (onCreated) onCreated();
    } catch (err) {
      const message = getApiErrorMessage(err, 'Error al registrar el cliente');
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
              person_add
            </span>
          </div>
          <div>
            <h2 className="text-lg font-semibold text-on-surface">
              Nuevo cliente
            </h2>
            <p className="text-xs text-outline">
              Perfil y preferencias fotográficas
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
            htmlFor="nombre_completo"
            className="block text-xs font-semibold text-on-surface-variant mb-1"
          >
            Nombre completo *
          </label>
          <input
            id="nombre_completo"
            name="nombre_completo"
            type="text"
            value={form.nombre_completo}
            onChange={handleChange}
            placeholder="Ej. Lucía Fernández"
            className={INPUT_CLASS}
            required
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label
              htmlFor="telefono"
              className="block text-xs font-semibold text-on-surface-variant mb-1"
            >
              Teléfono / WhatsApp
            </label>
            <input
              id="telefono"
              name="telefono"
              type="tel"
              value={form.telefono}
              onChange={handleChange}
              placeholder="Ej. +54 9 11 5555-1101"
              className={INPUT_CLASS}
            />
          </div>

          <div>
            <label
              htmlFor="email"
              className="block text-xs font-semibold text-on-surface-variant mb-1"
            >
              Email
            </label>
            <input
              id="email"
              name="email"
              type="email"
              value={form.email}
              onChange={handleChange}
              placeholder="Ej. lucia@example.com"
              className={INPUT_CLASS}
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="preferencias"
            className="block text-xs font-semibold text-on-surface-variant mb-1"
          >
            Preferencias fotográficas
          </label>
          <textarea
            id="preferencias"
            name="preferencias"
            rows={2}
            value={form.preferencias}
            onChange={handleChange}
            placeholder="Ej. Luz natural, tonos cálidos y edición suave..."
            className={TEXTAREA_CLASS}
          />
        </div>

        <div>
          <label
            htmlFor="notas"
            className="block text-xs font-semibold text-on-surface-variant mb-1"
          >
            Notas adicionales
          </label>
          <textarea
            id="notas"
            name="notas"
            rows={2}
            value={form.notas}
            onChange={handleChange}
            placeholder="Ej. Prefiere coordinación por WhatsApp por la tarde..."
            className={TEXTAREA_CLASS}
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
            disabled={submitting}
            className="h-11 px-5 rounded-xl bg-primary-container text-on-primary-container hover:brightness-110 active:scale-[0.99] text-sm font-semibold flex items-center justify-center gap-1.5 shadow-md transition-all disabled:opacity-60"
          >
            <span className="material-symbols-outlined text-[18px]">save</span>
            <span>{submitting ? 'Guardando...' : 'Registrar cliente'}</span>
          </button>
        </div>
      </form>
    </section>
  );
}

export default ClienteForm;
