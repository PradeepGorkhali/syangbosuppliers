import { db, saveDb, getIsMongoConnected } from '../config/db.js';
import { triggerNotification } from '../utils/notify.js';

export function getHealth(req, res) {
  res.json({ status: 'ok', time: new Date().toISOString(), mongoConnected: getIsMongoConnected() });
}

export function getCategories(req, res) {
  res.json(db.categories);
}

export function getClientOrgs(req, res) {
  res.json(db.clientOrgs);
}

export function getReviews(req, res) {
  res.json(db.reviews);
}

export function getCms(req, res) {
  res.json(db.cms);
}

export function updateCms(req, res) {
  db.cms = { ...db.cms, ...req.body };
  saveDb();
  res.json(db.cms);
}

export function getNotifications(req, res) {
  res.json(db.notifications);
}

export function markNotificationsRead(req, res) {
  db.notifications.forEach(n => (n.read = true));
  saveDb();
  res.json({ success: true });
}

export function submitContact(req, res) {
  const msg = { id: 'msg-' + Date.now(), ...req.body, createdAt: new Date().toISOString() };
  db.contactMessages.unshift(msg);
  saveDb();
  triggerNotification({
    title: 'New Contact Inquiry',
    message: `Message from ${msg.name}: ${msg.subject}`,
    targetRole: 'admin'
  });
  res.status(201).json({ success: true, message: 'Inquiry sent successfully' });
}

export function getStats(req, res) {
  const totalRevenue = db.orders.reduce((sum, o) => sum + (o.totalAmount || 0), 0);
  res.json({
    totalRevenue,
    totalOrders: db.orders.length,
    pendingOrders: db.orders.filter(o => o.orderStatus === 'Pending' || o.orderStatus === 'Confirmed').length,
    completedOrders: db.orders.filter(o => o.orderStatus === 'Delivered').length,
    totalProducts: db.products.length,
    totalUsers: db.users.length,
    totalTechnicians: db.users.filter(u => u.role === 'technician').length,
    totalServiceRequests: db.serviceRequests.length,
    pendingServiceRequests: db.serviceRequests.filter(s => s.status !== 'Completed').length,
    totalMaintenanceRequests: db.maintenanceRequests.length,
    readyForPickup: db.maintenanceRequests.filter(m => m.status === 'Ready for Collection').length,
    totalCatalogServices: (db.services || []).length,
    totalReviews: (db.reviews || []).length,
    totalHeroSlides: (db.heroSlides || []).length,
    totalContactMessages: (db.contactMessages || []).length,
    unreadContactMessages: (db.contactMessages || []).filter(m => !m.read).length
  });
}
