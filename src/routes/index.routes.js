import { Router } from 'express';
import clientesRoutes from './clientes.routes.js';
import sesionesRoutes from './sesiones.routes.js';

const router = Router();

router.get('/health', async (req, res) => {
  res.status(200).json({ status: 'ok' });
});

router.use('/clientes', clientesRoutes);
router.use('/sesiones', sesionesRoutes);

export default router;
