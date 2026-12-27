import express from 'express';
import userRoutes from './userRoutes.js';
import productRoutes from './productRoutes.js';
import orderRoutes from './orderRoutes.js';
import serviceRoutes from './serviceRoutes.js';
import maintenanceRoutes from './maintenanceRoutes.js';
import contentRoutes from './contentRoutes.js';
import miscRoutes from './miscRoutes.js';

const router = express.Router();

router.use(userRoutes);
router.use(productRoutes);
router.use(orderRoutes);
router.use(serviceRoutes);
router.use(maintenanceRoutes);
router.use(contentRoutes);
router.use(miscRoutes);

export default router;
