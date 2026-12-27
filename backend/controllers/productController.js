import { db, saveDb, getIsMongoConnected } from '../config/db.js';
import { cloudinary } from '../config/cloudinary.js';
import { Product } from '../models/schemas.js';

let ioInstance = null;
export function setProductSocketIo(io) {
  ioInstance = io;
}

export async function listProducts(req, res) {
  let items = [...db.products];
  try {
    if (getIsMongoConnected()) {
      const mongoProducts = await Product.find();
      if (mongoProducts.length > 0) items = mongoProducts;
    }
  } catch {}

  const { category, search, brand, featured } = req.query;
  if (category && category !== 'All') {
    items = items.filter(p => p.category?.toLowerCase() === String(category).toLowerCase());
  }
  if (brand && brand !== 'All') {
    items = items.filter(p => p.brand?.toLowerCase() === String(brand).toLowerCase());
  }
  if (featured === 'true') {
    items = items.filter(p => p.featured);
  }
  if (search) {
    const q = String(search).toLowerCase();
    items = items.filter(
      p =>
        p.name?.toLowerCase().includes(q) ||
        p.description?.toLowerCase().includes(q) ||
        p.brand?.toLowerCase().includes(q) ||
        p.model?.toLowerCase().includes(q)
    );
  }
  res.json(items);
}

export async function getProduct(req, res) {
  const pid = String(req.params.id || '');
  try {
    if (getIsMongoConnected()) {
      const product = await Product.findOne({ id: pid });
      if (product) return res.json(product);
    }
  } catch {}
  const product = db.products.find(p => p.id === pid);
  if (!product) return res.status(404).json({ error: 'Product not found' });
  res.json(product);
}

export async function createProduct(req, res) {
  const newProd = { id: 'prod-' + Date.now(), ...req.body, createdAt: new Date().toISOString() };
  try {
    if (getIsMongoConnected()) await Product.create(newProd);
  } catch {}
  db.products.unshift(newProd);
  saveDb();
  if (ioInstance) ioInstance.emit('product_updated', newProd);
  res.status(201).json(newProd);
}

export async function updateProduct(req, res) {
  const pid = String(req.params.id || '');
  try {
    if (getIsMongoConnected()) await Product.findOneAndUpdate({ id: pid }, req.body);
  } catch {}
  const idx = db.products.findIndex(p => p.id === pid);
  if (idx !== -1) {
    db.products[idx] = { ...db.products[idx], ...req.body };
    saveDb();
    if (ioInstance) ioInstance.emit('product_updated', db.products[idx]);
    res.json(db.products[idx]);
  } else {
    res.status(404).json({ error: 'Product not found' });
  }
}

export async function deleteProduct(req, res) {
  const pid = String(req.params.id || '');
  try {
    if (getIsMongoConnected()) await Product.findOneAndDelete({ id: pid });
  } catch {}
  db.products = db.products.filter(p => p.id !== pid);
  saveDb();
  if (ioInstance) ioInstance.emit('product_deleted', pid);
  res.json({ success: true });
}

export async function uploadProductImages(req, res) {
  try {
    const files = req.files;
    if (!files || files.length === 0) {
      return res.status(400).json({ error: 'No files uploaded' });
    }

    const hasRealCloudinary =
      process.env.CLOUDINARY_CLOUD_NAME &&
      process.env.CLOUDINARY_API_KEY &&
      process.env.CLOUDINARY_API_SECRET;

    if (hasRealCloudinary) {
      const uploadedUrls = [];
      for (const file of files) {
        const b64 = Buffer.from(file.buffer).toString('base64');
        const dataURI = `data:${file.mimetype};base64,${b64}`;
        const uploadRes = await cloudinary.uploader.upload(dataURI, { folder: 'syangbo_suppliers' });
        uploadedUrls.push(uploadRes.secure_url);
      }
      return res.json({ urls: uploadedUrls, provider: 'cloudinary' });
    }

    const dataUrls = files.map(file => {
      const b64 = Buffer.from(file.buffer).toString('base64');
      return `data:${file.mimetype};base64,${b64}`;
    });
    res.json({ urls: dataUrls, provider: 'local-preview' });
  } catch (err) {
    console.error('Upload error:', err);
    res.status(500).json({ error: 'Image upload failed' });
  }
}
