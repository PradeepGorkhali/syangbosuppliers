import express from 'express';
import {
  listOrders,
  createOrder,
  updateOrderStatus,
  deleteOrder,
  trackUnified
} from '../controllers/orderController.js';
import { requireStaff } from '../utils/auth.js';

const router = express.Router();

router.get('/track/:query', trackUnified);
router.get('/orders', listOrders);
router.post('/orders', createOrder);
router.patch('/orders/:id/status', requireStaff, updateOrderStatus);
router.delete('/orders/:id', requireStaff, deleteOrder);

export default router;
