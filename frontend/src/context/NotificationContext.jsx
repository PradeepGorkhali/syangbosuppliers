import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import { io } from 'socket.io-client';
import { api, BACKEND_URL } from '../services/api';
import { useAuth } from './AuthContext';
import { playNotificationSound } from '../utils/sound';

const NotificationContext = createContext();

export function isNotificationRelevant(notif, user, isStaff, isTechnician) {
  if (!notif) return false;
  const targetRole = notif.targetRole || 'all';

  if (targetRole === 'all') return true;
  if (targetRole === 'admin') return Boolean(isStaff);
  if (targetRole === 'technician') {
    if (!isTechnician) return false;
    const matchId = notif.targetUserId && user?.uid && notif.targetUserId === user.uid;
    const matchUsername =
      notif.targetUsername &&
      user?.username &&
      notif.targetUsername.toLowerCase() === user.username.toLowerCase();
    return Boolean(matchId || matchUsername);
  }
  if (targetRole === 'customer') {
    if (isTechnician) return false;
    if (isStaff || !user || !notif.targetEmail) return true;
    return notif.targetEmail.toLowerCase() === String(user.email || '').toLowerCase();
  }
  return true;
}

export function NotificationProvider({ children }) {
  const [rawNotifications, setRawNotifications] = useState([]);
  const [latestAlert, setLatestAlert] = useState(null);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const { user, isStaff, isTechnician } = useAuth();

  useEffect(() => {
    api
      .get('/notifications')
      .then(res => setRawNotifications(res.data || []))
      .catch(err => console.error('Failed to load notifications', err));
  }, []);

  useEffect(() => {
    const socket = io(BACKEND_URL || undefined, {
      transports: ['polling', 'websocket'],
    });

    socket.on('new_notification', (notif) => {
      setRawNotifications(prev => {
        if (prev.some(item => item.id === notif.id)) return prev;
        return [notif, ...prev];
      });
      if (isNotificationRelevant(notif, user, isStaff, isTechnician)) {
        setLatestAlert(notif);
        if (soundEnabled) {
          playNotificationSound();
        }
      }
    });

    return () => {
      socket.disconnect();
    };
  }, [soundEnabled, user, isStaff, isTechnician]);

  const notifications = useMemo(
    () => rawNotifications.filter(n => isNotificationRelevant(n, user, isStaff, isTechnician)),
    [rawNotifications, user, isStaff, isTechnician]
  );

  const markAllAsRead = async () => {
    try {
      await api.patch('/notifications/mark-read');
      setRawNotifications(prev => prev.map(n => ({ ...n, read: true })));
    } catch (e) {
      console.error('Failed to mark read', e);
    }
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <NotificationContext.Provider
      value={{
        notifications,
        unreadCount,
        latestAlert,
        dismissAlert: () => setLatestAlert(null),
        markAllAsRead,
        soundEnabled,
        setSoundEnabled
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
}

export function useNotifications() {
  return useContext(NotificationContext);
}
