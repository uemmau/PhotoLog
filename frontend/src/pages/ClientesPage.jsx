import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import ClienteForm from '../components/ClienteForm.jsx';
import ClienteList from '../components/ClienteList.jsx';
import FeedbackBanner from '../components/ui/FeedbackBanner.jsx';

function ClientesPage() {
  const [searchParams, setSearchParams] = useSearchParams();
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

  function handleToggleForm() {
    setShowForm((prev) => {
      const next = !prev;
      if (!next && searchParams.has('nuevo')) {
        const nextParams = new URLSearchParams(searchParams);
        nextParams.delete('nuevo');
        setSearchParams(nextParams, { replace: true });
      }
      return next;
    });
  }

  function handleCreated() {
    setRefreshKey((prev) => prev + 1);
    setShowForm(false);
    if (searchParams.has('nuevo')) {
      const nextParams = new URLSearchParams(searchParams);
      nextParams.delete('nuevo');
      setSearchParams(nextParams, { replace: true });
    }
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
            Directorio de Contactos
          </span>
          <h1 className="text-2xl font-bold text-on-surface tracking-tight">
            Clientes
          </h1>
        </div>

        <button
          type="button"
          onClick={handleToggleForm}
          className="h-11 px-4 rounded-xl bg-primary-container text-on-primary-container hover:brightness-110 active:scale-[0.98] text-sm font-semibold flex items-center gap-1.5 shadow-md transition-all"
        >
          <span className="material-symbols-outlined text-[20px]">
            {showForm ? 'close' : 'person_add'}
          </span>
          <span>{showForm ? 'Cerrar formulario' : 'Nuevo cliente'}</span>
        </button>
      </div>

      <FeedbackBanner feedback={feedback} onClose={() => setFeedback(null)} />

      {showForm && (
        <ClienteForm
          onCreated={handleCreated}
          onFeedback={setFeedback}
          onCancel={handleToggleForm}
        />
      )}

      <ClienteList
        refreshKey={refreshKey}
        onChanged={handleChanged}
        onFeedback={setFeedback}
      />
    </div>
  );
}

export default ClientesPage;
