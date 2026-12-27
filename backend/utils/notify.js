import { db, saveDb } from '../config/db.js';

let ioInstance = null;

export function setSocketIo(io) {
  ioInstance = io;
}

export function triggerNotification({
  title,
  message,
  targetRole = 'all',
  targetUserId = '',
  targetUsername = '',
  targetEmail = '',
  refId = ''
}) {
  const notif = {
    id: 'notif-' + Date.now() + '-' + Math.floor(Math.random() * 1000),
    title,
    message,
    targetRole,
    targetUserId,
    targetUsername,
    targetEmail,
    refId,
    read: false,
    createdAt: new Date().toISOString()
  };
  db.notifications.unshift(notif);
  if (db.notifications.length > 100) {
    db.notifications = db.notifications.slice(0, 100);
  }
  saveDb();

  if (ioInstance) {
    ioInstance.emit('new_notification', notif);
    if (targetUsername) {
      ioInstance.emit(`notification:tech:${targetUsername}`, notif);
    }
    if (targetRole === 'admin') {
      ioInstance.emit('notification:admin', notif);
    }
  }
  return notif;
}
