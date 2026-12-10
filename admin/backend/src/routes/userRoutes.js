import { Router } from 'express';
import { deleteUser, listUsers, updateUser } from '../controllers/userController.js';

const router = Router();

router.get('/', listUsers);
router.patch('/:id', updateUser);
router.delete('/:id', deleteUser);

export default router;
