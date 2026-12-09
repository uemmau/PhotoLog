import { Navigate, Route, Routes } from 'react-router-dom';
import Layout from './components/ui/Layout.jsx';
import ClientesPage from './pages/ClientesPage.jsx';
import DetalleSesionPage from './pages/DetalleSesionPage.jsx';
import InicioPage from './pages/InicioPage.jsx';
import SesionesPage from './pages/SesionesPage.jsx';

function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<InicioPage />} />
        <Route path="/clientes" element={<ClientesPage />} />
        <Route path="/sesiones" element={<SesionesPage />} />
        <Route path="/sesiones/:id" element={<DetalleSesionPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Layout>
  );
}

export default App;
