import express from 'express';
import {
  listUsers,
  syncUser,
  registerUser,
  loginWithCredentials,
  getCurrentUser,
  logoutUser,
  createUser,
  updateUser,
  updateUserRole,
  deleteUser
} from '../controllers/userController.js';
import { requireAdmin, requireStaff } from '../utils/auth.js';

const router = express.Router();

router.post('/auth/login', loginWithCredentials);
router.post('/auth/register', registerUser);
router.get('/auth/me', getCurrentUser);
router.post('/auth/logout', logoutUser);

router.post('/users/sync', syncUser);
router.get('/users', requireStaff, listUsers);
router.post('/users', requireAdmin, createUser);
router.put('/users/:id', requireAdmin, updateUser);
router.patch('/users/:email/role', requireAdmin, updateUserRole);
router.delete('/users/:id', requireAdmin, deleteUser);

export default router;
