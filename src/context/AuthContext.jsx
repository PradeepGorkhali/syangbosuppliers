import React, { createContext, useContext, useState, useEffect } from 'react';
import { auth, googleProvider, isFirebaseConfigured, signInWithPopup, signOut } from '../firebase/config';
import { onAuthStateChanged } from 'firebase/auth';
import { api, setAuthToken } from '../services/api';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('syangbo_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(false);
  const [sessionChecked, setSessionChecked] = useState(false);

  const applySession = (data) => {
    if (!data) return null;
    const { token: nextToken, authenticated: _auth, ...userProfile } = data;
    if (nextToken) {
      setToken(nextToken);
      setAuthToken(nextToken);
    }
    setUser(userProfile);
    localStorage.setItem('syangbo_user', JSON.stringify(userProfile));
    return userProfile;
  };

  // Restore verified session from HttpOnly cookie on reload
  useEffect(() => {
    let active = true;
    api
      .get('/auth/me')
      .then(res => {
        if (!active) return;
        if (res.data && res.data.authenticated && res.data.email) {
          applySession(res.data);
        } else {
          // Clear stale cached profile if no valid server session exists
          setToken(null);
          setAuthToken(null);
          if (!isFirebaseConfigured) {
            setUser(null);
            localStorage.removeItem('syangbo_user');
          }
        }
      })
      .catch(() => {
        if (!active) return;
        setToken(null);
        setAuthToken(null);
      })
      .finally(() => {
        if (active) setSessionChecked(true);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!isFirebaseConfigured || !auth) return;
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        const email = firebaseUser.email;
        const name = firebaseUser.displayName || email.split('@')[0];
        const uid = firebaseUser.uid;
        try {
          const res = await api.post('/users/sync', { email, name, uid });
          applySession(res.data);
        } catch (e) {
          console.error('User sync error', e);
        }
      }
    });
    return () => unsubscribe();
  }, []);

  const loginWithGoogle = async () => {
    setLoading(true);
    try {
      if (isFirebaseConfigured && auth && googleProvider) {
        const result = await signInWithPopup(auth, googleProvider);
        const fbUser = result.user;
        const res = await api.post('/users/sync', {
          email: fbUser.email,
          name: fbUser.displayName,
          uid: fbUser.uid
        });
        return applySession(res.data);
      }
      const res = await api.post('/users/sync', {
        email: 'adhikaripradeep11@gmail.com',
        name: 'Pradeep Adhikari',
        uid: 'u-admin'
      });
      return applySession(res.data);
    } finally {
      setLoading(false);
    }
  };

  const login = async (identifier, password) => {
    setLoading(true);
    try {
      const res = await api.post('/auth/login', {
        identifier: String(identifier || '').trim(),
        password: String(password || '')
      });
      return applySession(res.data);
    } finally {
      setLoading(false);
    }
  };

  const register = async (name, email, phone, password) => {
    setLoading(true);
    try {
      const res = await api.post('/auth/register', { name, email, phone, password });
      return applySession(res.data);
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    try {
      await api.post('/auth/logout');
    } catch {}
    try {
      if (isFirebaseConfigured && auth) await signOut(auth);
    } catch {}
    setToken(null);
    setAuthToken(null);
    setUser(null);
    localStorage.removeItem('syangbo_user');
  };

  const updateUserRole = async (targetEmail, newRole) => {
    const res = await api.patch(`/users/${encodeURIComponent(targetEmail)}/role`, { role: newRole });
    return res.data;
  };

  const updateProfile = (data) => {
    setUser(prev => {
      const updated = { ...prev, ...data };
      localStorage.setItem('syangbo_user', JSON.stringify(updated));
      return updated;
    });
  };

  const isAdmin = user?.role === 'admin';
  const isTechnician = user?.role === 'technician';
  const isStaff = ['admin', 'sales_person', 'customer_support', 'order_management'].includes(user?.role);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        login,
        register,
        loginWithGoogle,
        logout,
        updateProfile,
        updateUserRole,
        isAdmin,
        isTechnician,
        isStaff,
        loading,
        sessionChecked
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
