import express from 'express';
import { upload } from '../config/cloudinary.js';
import {
  listProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
  uploadProductImages
} from '../controllers/productController.js';
import { requireStaff } from '../utils/auth.js';

const router = express.Router();

router.get('/products', listProducts);
router.get('/products/:id', getProduct);
router.post('/products', requireStaff, createProduct);
router.put('/products/:id', requireStaff, updateProduct);
router.delete('/products/:id', requireStaff, deleteProduct);
router.post('/upload', requireStaff, upload.array('images', 10), uploadProductImages);

export default router;
