import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import * as clientesService from '../services/clientes.service.js';
import * as sesionesService from '../services/sesiones.service.js';
import {
  formatDateTime,
  getApiErrorMessage,
  getEstadoMeta,
} from '../utils/sesionHelpers.js';
import StateMessage from '../components/ui/StateMessage.jsx';

function InicioPage() {
  const [sesiones, setSesiones] = useState([]);
  const [clientes, setClientes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchDashboard = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [sesionesData, clientesData] = await Promise.all([
        sesionesService.getAll(),
        clientesService.getAll(),
      ]);
      setSesiones(sesionesData);
      setClientes(clientesData);
    } catch (err) {
      setError(
        getApiErrorMessage(err, 'No se pudo cargar el resumen del estudio')
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  if (loading) {
    return (
      <StateMessage
        variant="loading"
        title="Cargando inicio..."
        description="Preparando el resumen de tus clientes y sesiones."
      />
    );
  }

  if (error) {
    return (
      <StateMessage
        variant="error"
        title="No pudimos cargar el inicio"
        description={error}
        actionLabel="Reintentar"
        onAction={fetchDashboard}
      />
    );
  }

  const clientesById = {};
  for (const cliente of clientes) {
    clientesById[cliente.id] = cliente;
  }

  const sesionesActivas = sesiones.filter((s) => s.estado !== 'entregado');
  const agendadas = sesiones.filter((s) => s.estado === 'agendado');
  const enEdicion = sesiones.filter((s) => s.estado === 'en_edicion');
  const listasEntrega = sesiones.filter((s) => s.estado === 'listo_entrega');

  const sortedAgendadas = [...agendadas].sort(
    (a, b) => new Date(a.fecha_hora) - new Date(b.fecha_hora)
  );
  const proximaSesion = sortedAgendadas[0] || sesionesActivas[0] || null;
  const proximaCliente = proximaSesion
    ? clientesById[proximaSesion.cliente_id]
    : null;

  const todayFormatted = new Date().toLocaleDateString('es-AR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });

  return (
    <div className="flex flex-col gap-6">
      {/* Greeting */}
      <section className="flex flex-col gap-1">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-outline flex items-center gap-1.5 capitalize">
            <span className="material-symbols-outlined text-[15px] text-primary">
              calendar_today
            </span>
            {todayFormatted}
          </span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold text-on-surface tracking-tight">
          ¡Hola! Resumen de PhotoLog
        </h1>
        <p className="text-sm text-on-surface-variant">
          Tenés{' '}
          <strong className="text-primary font-semibold">
            {sesionesActivas.length}{' '}
            {sesionesActivas.length === 1 ? 'sesión activa' : 'sesiones activas'}
          </strong>{' '}
          y{' '}
          <strong className="text-on-surface font-semibold">
            {clientes.length}{' '}
            {clientes.length === 1 ? 'cliente registrado' : 'clientes registrados'}
          </strong>
          .
        </p>
      </section>

      {/* 2x2 / 4-col Real Metrics Grid */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <Link
          to="/sesiones"
          className="flex flex-col justify-between p-4 rounded-xl bg-surface-container hover:bg-surface-container-high border border-outline-variant/25 transition-colors shadow-sm"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="material-symbols-outlined text-secondary text-[22px]">
              photo_camera
            </span>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-surface-container-highest text-on-surface-variant">
              Total: {sesiones.length}
            </span>
          </div>
          <div>
            <div className="text-2xl font-bold text-on-surface">
              {sesionesActivas.length}
            </div>
            <div className="text-xs text-on-surface-variant">
              Sesiones activas
            </div>
          </div>
          <div className="mt-2 text-[11px] font-semibold text-secondary">
            {enEdicion.length} en edición
          </div>
        </Link>

        <Link
          to="/sesiones?estado=agendado"
          className="flex flex-col justify-between p-4 rounded-xl bg-surface-container hover:bg-surface-container-high border border-outline-variant/25 transition-colors shadow-sm"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="material-symbols-outlined text-primary text-[22px]">
              event_upcoming
            </span>
            <span className="w-2 h-2 rounded-full bg-secondary" />
          </div>
          <div>
            <div className="text-2xl font-bold text-on-surface">
              {agendadas.length}
            </div>
            <div className="text-xs text-on-surface-variant">Agendadas</div>
          </div>
          <div className="mt-2 text-[11px] font-semibold text-outline">
            Próximos rodajes
          </div>
        </Link>

        <Link
          to="/sesiones?estado=listo_entrega"
          className="flex flex-col justify-between p-4 rounded-xl bg-surface-container hover:bg-surface-container-high border border-outline-variant/25 transition-colors shadow-sm"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="material-symbols-outlined text-tertiary text-[22px]">
              inventory_2
            </span>
            <span className="w-2 h-2 rounded-full bg-tertiary" />
          </div>
          <div>
            <div className="text-2xl font-bold text-on-surface">
              {listasEntrega.length}
            </div>
            <div className="text-xs text-on-surface-variant">
              Listas para entregar
            </div>
          </div>
          <div className="mt-2 text-[11px] font-semibold text-tertiary">
            Ver en sesiones
          </div>
        </Link>

        <Link
          to="/clientes"
          className="flex flex-col justify-between p-4 rounded-xl bg-surface-container hover:bg-surface-container-high border border-outline-variant/25 transition-colors shadow-sm"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="material-symbols-outlined text-primary text-[22px]">
              groups
            </span>
          </div>
          <div>
            <div className="text-2xl font-bold text-on-surface">
              {clientes.length}
            </div>
            <div className="text-xs text-on-surface-variant">Clientes</div>
          </div>
          <div className="mt-2 text-[11px] font-semibold text-primary">
            Abrir directorio
          </div>
        </Link>
      </section>

      {/* Quick Actions */}
      <section className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <Link
          to="/sesiones?nuevo=1"
          className="flex items-center justify-center gap-2 h-12 px-4 rounded-xl bg-primary text-on-primary font-semibold text-sm shadow-sm hover:brightness-105 active:scale-[0.99] transition-all"
        >
          <span className="material-symbols-outlined text-[20px]">
            add_a_photo
          </span>
          <span>Nueva sesión</span>
        </Link>
        <Link
          to="/clientes?nuevo=1"
          className="flex items-center justify-center gap-2 h-12 px-4 rounded-xl bg-surface-container-high hover:bg-surface-bright text-on-surface font-semibold text-sm border border-outline-variant/30 shadow-sm active:scale-[0.99] transition-all"
        >
          <span className="material-symbols-outlined text-[20px] text-primary">
            person_add
          </span>
          <span>Nuevo cliente</span>
        </Link>
      </section>

      {/* Próxima sesión destacada */}
      <section className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <span className="material-symbols-outlined text-secondary text-[20px]">
              lens_blur
            </span>
            <h2 className="text-lg font-semibold text-on-surface">
              Próxima sesión
            </h2>
          </div>
          <Link
            to="/sesiones"
            className="text-xs font-semibold text-primary hover:underline flex items-center"
          >
            Ver todas
            <span className="material-symbols-outlined text-[16px]">
              chevron_right
            </span>
          </Link>
        </div>

        {!proximaSesion ? (
          <StateMessage
            variant="empty"
            icon="photo_camera"
            title="No tenés sesiones activas"
            description="Creá una nueva sesión para verla destacada en tu panel."
            actionLabel="Crear sesión"
          />
        ) : (
          <div className="relative overflow-hidden rounded-xl bg-surface-container border border-outline-variant/30 p-5 shadow-md flex flex-col gap-3">
            {/* Viewfinder corner accents */}
            <div className="absolute top-2.5 left-2.5 w-3 h-3 border-t-2 border-l-2 border-primary/50 pointer-events-none" />
            <div className="absolute top-2.5 right-2.5 w-3 h-3 border-t-2 border-r-2 border-primary/50 pointer-events-none" />

            <div className="flex items-start justify-between gap-2">
              <div>
                <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-surface-container-highest text-primary">
                  {proximaSesion.tipo_sesion}
                </span>
                <h3 className="text-xl font-bold text-on-surface mt-1.5">
                  {proximaSesion.titulo}
                </h3>
                <p className="text-xs text-outline mt-0.5">
                  Cliente:{' '}
                  <span className="text-on-surface-variant font-medium">
                    {proximaCliente?.nombre_completo || 'Sin cliente'}
                  </span>
                </p>
              </div>

              <span
                className={`shrink-0 px-2.5 py-1 rounded-full text-[11px] font-semibold flex items-center gap-1.5 ${
                  getEstadoMeta(proximaSesion.estado).badgeClass
                }`}
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    getEstadoMeta(proximaSesion.estado).dotClass
                  }`}
                />
                {getEstadoMeta(proximaSesion.estado).label}
              </span>
            </div>

            <div className="flex flex-col gap-1.5 bg-surface-container-low p-3 rounded-lg text-xs text-on-surface-variant">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-[17px] text-primary">
                  schedule
                </span>
                <span className="text-on-surface font-semibold">
                  {formatDateTime(proximaSesion.fecha_hora)}
                </span>
              </div>
              {proximaSesion.ubicacion && (
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-[17px] text-secondary">
                    location_on
                  </span>
                  <span className="truncate">{proximaSesion.ubicacion}</span>
                </div>
              )}
            </div>

            <div className="flex items-center gap-2 pt-1">
              <Link
                to={`/sesiones/${proximaSesion.id}`}
                className="flex-1 h-11 px-4 rounded-lg bg-surface-container-high hover:bg-surface-bright text-on-surface text-sm font-semibold flex items-center justify-center gap-1.5 transition-colors"
              >
                <span className="material-symbols-outlined text-[18px] text-primary">
                  visibility
                </span>
                <span>Ver detalle</span>
              </Link>

              {proximaCliente?.telefono && (
                <a
                  href={`tel:${proximaCliente.telefono}`}
                  aria-label={`Llamar a ${proximaCliente.nombre_completo}`}
                  className="w-11 h-11 rounded-lg bg-secondary-container text-on-secondary-container hover:brightness-110 flex items-center justify-center transition-all"
                >
                  <span className="material-symbols-outlined text-[20px]">
                    call
                  </span>
                </a>
              )}
            </div>
          </div>
        )}
      </section>

      {/* Sesiones recientes */}
      {sesiones.length > 0 && (
        <section className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-on-surface">
              Sesiones registradas
            </h2>
            <Link
              to="/sesiones"
              className="text-xs font-semibold text-primary hover:underline"
            >
              Gestionar sesiones
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {sesiones.slice(0, 4).map((sesion) => {
              const meta = getEstadoMeta(sesion.estado);
              const cliente = clientesById[sesion.cliente_id];
              return (
                <Link
                  key={sesion.id}
                  to={`/sesiones/${sesion.id}`}
                  className="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-surface-container hover:bg-surface-container-high border border-outline-variant/20 transition-colors"
                >
                  <div className="min-w-0">
                    <h3 className="text-sm font-semibold text-on-surface truncate">
                      {sesion.titulo}
                    </h3>
                    <p className="text-xs text-outline truncate mt-0.5">
                      {cliente?.nombre_completo || 'Sin cliente'} ·{' '}
                      {formatDateTime(sesion.fecha_hora)}
                    </p>
                  </div>
                  <span
                    className={`shrink-0 px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${meta.badgeClass}`}
                  >
                    {meta.label}
                  </span>
                </Link>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}

export default InicioPage;
