import { useEffect, useState } from 'react';
import * as sesionesService from '../services/sesiones.service.js';
import * as clientesService from '../services/clientes.service.js';

function SesionList({ refreshKey }) {
  const [sesiones, setSesiones] = useState([]);
  const [clientesMap, setClientesMap] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    async function fetchData() {
      setLoading(true);
      setError('');
      try {
        const [sesionesData, clientesData] = await Promise.all([
          sesionesService.getAll(),
          clientesService.getAll(),
        ]);

        if (!active) return;

        const map = {};
        for (const cliente of clientesData) {
          map[cliente.id] = cliente.nombre_completo;
        }
        setClientesMap(map);
        setSesiones(sesionesData);
      } catch (err) {
        if (!active) return;
        const message =
          err.response?.data?.data?.message ||
          err.message ||
          'Error al cargar las sesiones';
        setError(message);
      } finally {
        if (active) setLoading(false);
      }
    }

    fetchData();
    return () => {
      active = false;
    };
  }, [refreshKey]);

  if (loading) {
    return <p>Cargando sesiones...</p>;
  }

  if (error) {
    return <p role="alert">Error: {error}</p>;
  }

  if (sesiones.length === 0) {
    return <p>No hay sesiones registradas.</p>;
  }

  return (
    <section>
      <h2>Sesiones ({sesiones.length})</h2>
      <ul>
        {sesiones.map((sesion) => (
          <li key={sesion.id}>
            <strong>{sesion.titulo}</strong> — {sesion.tipo_sesion} | Estado:{' '}
            <span>{sesion.estado}</span> | Cliente:{' '}
            <span>{clientesMap[sesion.cliente_id] || sesion.cliente_id}</span> |{' '}
            Fecha: <span>{new Date(sesion.fecha_hora).toLocaleString()}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default SesionList;
