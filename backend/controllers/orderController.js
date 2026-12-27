import { db, saveDb, getIsMongoConnected } from '../config/db.js';
import { Order } from '../models/schemas.js';
import { triggerNotification } from '../utils/notify.js';

export async function listOrders(req, res) {
  try {
    if (getIsMongoConnected()) {
      const orders = await Order.find().sort({ createdAt: -1 });
      if (orders.length > 0) return res.json(orders);
    }
  } catch {}
  res.json(db.orders);
}

export async function createOrder(req, res) {
  const orderId = 'ORD-' + Math.floor(1000 + Math.random() * 9000);
  const newOrder = { id: orderId, ...req.body, createdAt: new Date().toISOString() };
  try {
    if (getIsMongoConnected()) await Order.create(newOrder);
  } catch {}
  db.orders.unshift(newOrder);
  saveDb();

  triggerNotification({
    title: `New Order Placed (#${orderId})`,
    message: `Order placed by ${newOrder.customerName || 'Customer'}. Total: NPR ${newOrder.totalAmount}`,
    targetRole: 'admin',
    refId: orderId
  });
  res.status(201).json(newOrder);
}

export async function updateOrderStatus(req, res) {
  const oid = String(req.params.id || '');
  const { orderStatus, paymentStatus } = req.body;
  try {
    if (getIsMongoConnected()) await Order.findOneAndUpdate({ id: oid }, { orderStatus, paymentStatus });
  } catch {}

  const order = db.orders.find(o => o.id === oid);
  if (!order) return res.status(404).json({ error: 'Order not found' });

  if (orderStatus) order.orderStatus = orderStatus;
  if (paymentStatus) order.paymentStatus = paymentStatus;
  saveDb();

  triggerNotification({
    title: `Order Update (#${order.id})`,
    message: `Order #${order.id} is now ${order.orderStatus}.`,
    targetRole: 'customer',
    targetEmail: order.email,
    refId: order.id
  });
  res.json(order);
}

export async function deleteOrder(req, res) {
  const oid = String(req.params.id || '');
  try {
    if (getIsMongoConnected()) await Order.findOneAndDelete({ id: oid });
  } catch {}
  db.orders = db.orders.filter(o => o.id !== oid);
  saveDb();
  res.json({ success: true });
}

export function trackUnified(req, res) {
  const q = String(req.params.query || '').trim().toLowerCase();
  if (!q) return res.json({ orders: [], serviceRequests: [], maintenanceRequests: [] });

  const orders = db.orders.filter(
    o => o.id?.toLowerCase() === q || o.phone?.toLowerCase().includes(q) || o.email?.toLowerCase().includes(q)
  );
  const serviceRequests = db.serviceRequests.filter(
    s => s.id?.toLowerCase() === q || s.phone?.toLowerCase().includes(q) || s.email?.toLowerCase().includes(q)
  );
  const maintenanceRequests = db.maintenanceRequests.filter(
    m => m.id?.toLowerCase() === q || m.phone?.toLowerCase().includes(q) || m.email?.toLowerCase().includes(q)
  );
  res.json({ orders, serviceRequests, maintenanceRequests });
}
