import express from 'express';
import {
  listServiceRequests,
  createServiceRequest,
  updateServiceRequest,
  deleteServiceRequest
} from '../controllers/serviceController.js';
import { requireStaff } from '../utils/auth.js';

const router = express.Router();

router.get('/service-requests', listServiceRequests);
router.post('/service-requests', createServiceRequest);
router.patch('/service-requests/:id', requireStaff, updateServiceRequest);
router.delete('/service-requests/:id', requireStaff, deleteServiceRequest);

export default router;
