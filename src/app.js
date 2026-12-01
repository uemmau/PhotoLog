import express from 'express';
import cors from 'cors';
import indexRoutes from './routes/index.routes.js';

const app = express();

app.use(cors());
app.use(express.json());
app.use('/api', indexRoutes);

app.use((req, res) => {
  res.status(404).json({
    status: 'error',
    data: { message: 'Ruta no encontrada' },
  });
});

app.use((err, req, res, next) => {
  const statusCode = err.status || 500;
  res.status(statusCode).json({
    status: 'error',
    data: { message: err.message || 'Error interno del servidor' },
  });
});

export default app;
