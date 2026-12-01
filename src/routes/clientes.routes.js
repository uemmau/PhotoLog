import { Router } from 'express';
import * as clienteController from '../controllers/cliente.controller.js';

const router = Router();

router.get('/', clienteController.getAll);
router.get('/:id', clienteController.getById);
router.post('/', clienteController.create);
router.patch('/:id', clienteController.patch);
router.delete('/:id', clienteController.remove);

export default router;
