import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import SesionForm from '../components/SesionForm.jsx';
import SesionList from '../components/SesionList.jsx';
import FeedbackBanner from '../components/ui/FeedbackBanner.jsx';

function SesionesPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialEstado = searchParams.get('estado') || 'all';
  const initialClienteId = searchParams.get('clienteId') || '';

  const [showForm, setShowForm] = useState(
    () => searchParams.get('nuevo') === '1'
  );
  const [refreshKey, setRefreshKey] = useState(0);
  const [feedback, setFeedback] = useState(null);

  useEffect(() => {
    if (searchParams.get('nuevo') === '1') {
      setShowForm(true);
    }
  }, [searchParams]);

  function clearNuevoParams() {
    if (searchParams.has('nuevo') || searchParams.has('clienteId')) {
      const nextParams = new URLSearchParams(searchParams);
      nextParams.delete('nuevo');
      nextParams.delete('clienteId');
      setSearchParams(nextParams, { replace: true });
    }
  }

  function handleToggleForm() {
    setShowForm((prev) => {
      const next = !prev;
      if (!next) clearNuevoParams();
      return next;
    });
  }

  function handleCreated() {
    setRefreshKey((prev) => prev + 1);
    setShowForm(false);
    clearNuevoParams();
  }

  function handleChanged() {
    setRefreshKey((prev) => prev + 1);
  }

  return (
    <div className="flex flex-col gap-5">
      {/* Page Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-widest text-secondary block">
            Flujo de Trabajo
          </span>
          <h1 className="text-2xl font-bold text-on-surface tracking-tight">
            Sesiones Fotográficas
          </h1>
        </div>

        <button
          type="button"
          onClick={handleToggleForm}
          className="h-11 px-4 rounded-xl bg-primary-container text-on-primary-container hover:brightness-110 active:scale-[0.98] text-sm font-semibold flex items-center gap-1.5 shadow-md transition-all"
        >
          <span className="material-symbols-outlined text-[20px]">
            {showForm ? 'close' : 'add_circle'}
          </span>
          <span>{showForm ? 'Cerrar formulario' : 'Nueva sesión'}</span>
        </button>
      </div>

      <FeedbackBanner feedback={feedback} onClose={() => setFeedback(null)} />

      {showForm && (
        <SesionForm
          onCreated={handleCreated}
          onFeedback={setFeedback}
          onCancel={handleToggleForm}
          initialClienteId={initialClienteId}
          refreshKey={refreshKey}
        />
      )}

      <SesionList
        refreshKey={refreshKey}
        onChanged={handleChanged}
        onFeedback={setFeedback}
        initialEstado={initialEstado}
      />
    </div>
  );
}

export default SesionesPage;
