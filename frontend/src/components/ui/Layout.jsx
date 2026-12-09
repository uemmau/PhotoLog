import { NavLink, useLocation } from 'react-router-dom';

const NAV_ITEMS = [
  { to: '/', label: 'Inicio', icon: 'grid_view', end: true },
  { to: '/sesiones', label: 'Sesiones', icon: 'photo_camera', end: false },
  { to: '/clientes', label: 'Clientes', icon: 'contact_page', end: false },
];

function getSectionTitle(pathname) {
  if (pathname.startsWith('/sesiones/')) return 'Detalle de Sesión';
  if (pathname.startsWith('/sesiones')) return 'Sesiones';
  if (pathname.startsWith('/clientes')) return 'Clientes';
  return 'Inicio';
}

function Layout({ children }) {
  const { pathname } = useLocation();
  const sectionTitle = getSectionTitle(pathname);

  return (
    <div className="min-h-screen bg-surface text-on-surface flex flex-col">
      {/* Top Header */}
      <header className="fixed top-0 inset-x-0 z-40 bg-surface/90 backdrop-blur-xl pt-safe border-b border-outline-variant/25 shadow-[0_1px_12px_rgba(0,0,0,0.35)]">
        <div className="max-w-5xl mx-auto h-16 px-margin flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-primary-container/20 text-primary flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[20px]">
                photo_camera
              </span>
            </div>
            <div className="flex flex-col min-w-0">
              <span className="text-[10px] font-bold uppercase tracking-widest text-outline">
                PhotoLog
              </span>
              <span className="text-lg font-semibold text-on-surface leading-tight truncate">
                {sectionTitle}
              </span>
            </div>
          </div>

          {/* Desktop / Tablet Top Navigation */}
          <nav
            aria-label="Navegación principal"
            className="hidden md:flex items-center gap-1 bg-surface-container-low p-1 rounded-full border border-outline-variant/30"
          >
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `flex items-center gap-1.5 px-4 py-1.5 rounded-full text-sm font-semibold transition-colors ${
                    isActive
                      ? 'bg-primary text-on-primary shadow-sm'
                      : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high'
                  }`
                }
              >
                <span className="material-symbols-outlined text-[18px]">
                  {item.icon}
                </span>
                <span>{item.label}</span>
              </NavLink>
            ))}
          </nav>

          {/* Studio Indicator */}
          <div className="flex items-center gap-2 shrink-0">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-surface-container text-tertiary text-[11px] font-semibold">
              <span className="w-2 h-2 rounded-full bg-tertiary shadow-[0_0_8px_rgba(112,219,165,0.7)]" />
              <span className="hidden sm:inline">Estudio activo</span>
            </span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-5xl mx-auto px-margin pt-20 pb-28 md:pb-12">
        {children}
      </main>

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="Navegación móvil"
        className="md:hidden fixed bottom-0 inset-x-0 z-40 pb-safe bg-surface-container-lowest/95 backdrop-blur-xl border-t border-outline-variant/25 shadow-[0_-4px_24px_rgba(0,0,0,0.6)]"
      >
        <div className="flex justify-around items-center h-20 px-2">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `flex flex-col items-center justify-center min-w-[72px] min-h-[44px] py-1 transition-colors ${
                  isActive
                    ? 'text-primary'
                    : 'text-on-surface-variant hover:text-on-surface'
                }`
              }
            >
              <span className="material-symbols-outlined text-[24px] mb-0.5">
                {item.icon}
              </span>
              <span className="text-[11px] font-semibold tracking-tight">
                {item.label}
              </span>
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  );
}

export default Layout;
