import { useState } from 'react';
import ClienteForm from './components/ClienteForm.jsx';
import ClienteList from './components/ClienteList.jsx';
import SesionForm from './components/SesionForm.jsx';
import SesionList from './components/SesionList.jsx';

function App() {
  const [sesionesRefreshKey, setSesionesRefreshKey] = useState(0);
  const [clientesRefreshKey, setClientesRefreshKey] = useState(0);

  function handleSesionCreated() {
    setSesionesRefreshKey((prev) => prev + 1);
  }

  function handleClientesChanged() {
    setClientesRefreshKey((prev) => prev + 1);
    setSesionesRefreshKey((prev) => prev + 1);
  }

  return (
    <main>
      <h1>PhotoLog</h1>
      <ClienteForm onCreated={handleClientesChanged} />
      <hr />
      <ClienteList
        refreshKey={clientesRefreshKey}
        onChanged={handleClientesChanged}
      />
      <hr />
      <SesionForm key={clientesRefreshKey} onCreated={handleSesionCreated} />
      <hr />
      <SesionList refreshKey={sesionesRefreshKey} />
    </main>
  );
}

export default App;
