import { useState } from 'react';
import SesionForm from './components/SesionForm.jsx';
import SesionList from './components/SesionList.jsx';

function App() {
  const [refreshKey, setRefreshKey] = useState(0);

  function handleCreated() {
    setRefreshKey((prev) => prev + 1);
  }

  return (
    <main>
      <h1>PhotoLog</h1>
      <SesionForm onCreated={handleCreated} />
      <hr />
      <SesionList refreshKey={refreshKey} />
    </main>
  );
}

export default App;
