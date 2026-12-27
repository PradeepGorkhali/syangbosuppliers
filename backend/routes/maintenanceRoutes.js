import express from 'express';
import {
  listMaintenanceRequests,
  createMaintenanceRequest,
  updateMaintenanceRequest,
  deleteMaintenanceRequest
} from '../controllers/maintenanceController.js';
import { requireStaff } from '../utils/auth.js';

const router = express.Router();

router.get('/maintenance-requests', listMaintenanceRequests);
router.post('/maintenance-requests', createMaintenanceRequest);
router.patch('/maintenance-requests/:id', requireStaff, updateMaintenanceRequest);
router.delete('/maintenance-requests/:id', requireStaff, deleteMaintenanceRequest);

export default router;
