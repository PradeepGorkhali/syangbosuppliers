import express from 'express';
import {
  getHealth,
  getCategories,
  getClientOrgs,
  getCms,
  updateCms,
  getNotifications,
  markNotificationsRead,
  getStats
} from '../controllers/miscController.js';
import { requireStaff } from '../utils/auth.js';

const router = express.Router();

router.get('/health', getHealth);
router.get('/categories', getCategories);
router.get('/client-orgs', getClientOrgs);
router.get('/cms', getCms);
router.put('/cms', requireStaff, updateCms);
router.get('/notifications', getNotifications);
router.patch('/notifications/mark-read', markNotificationsRead);
router.get('/stats', requireStaff, getStats);

export default router;
