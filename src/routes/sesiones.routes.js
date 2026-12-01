import { Router } from 'express';
import * as sesionController from '../controllers/sesion.controller.js';

const router = Router();

router.get('/', sesionController.getAll);
router.get('/:id', sesionController.getById);
router.post('/', sesionController.create);
router.patch('/:id', sesionController.patch);
router.delete('/:id', sesionController.remove);

export default router;
