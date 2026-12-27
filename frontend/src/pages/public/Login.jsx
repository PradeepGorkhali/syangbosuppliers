import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { User, Lock, ArrowRight, AlertCircle } from 'lucide-react';

export default function Login() {
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { login, loginWithGoogle, loading } = useAuth();
  const navigate = useNavigate();

  const routeByUser = (usr) => {
    if (['admin', 'sales_person', 'customer_support', 'order_management'].includes(usr?.role)) {
      navigate('/admin');
    } else if (usr?.role === 'technician') {
      navigate('/technician');
    } else {
      navigate('/customer/dashboard');
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const usr = await login(identifier, password);
      routeByUser(usr);
    } catch (err) {
      setError(err.response?.data?.error || 'Sign in failed. Please verify your credentials.');
    }
  };

  const handleGoogle = async () => {
    setError('');
    try {
      const usr = await loginWithGoogle();
      routeByUser(usr);
    } catch (err) {
      setError(err.response?.data?.error || 'Google sign in failed.');
    }
  };

  return (
    <div className="bg-slate-50 text-slate-900 min-h-[80vh] flex items-center justify-center py-12 px-4">
      <div className="bg-white border border-slate-200 rounded-2xl p-8 max-w-md w-full shadow-sm space-y-6">
        <div className="space-y-1.5">
          <p className="text-xs font-semibold uppercase tracking-wider text-blue-700">Account Access</p>
          <h1 className="text-2xl font-bold text-slate-950">Sign in to Syangbo Suppliers</h1>
          <p className="text-xs text-slate-500">
            Customers, staff, and technicians can sign in below using Google or assigned username/password.
          </p>
        </div>

        <button
          type="button"
          onClick={handleGoogle}
          disabled={loading}
          className="w-full h-11 bg-white hover:bg-slate-50 border border-slate-300 text-slate-800 font-semibold text-sm rounded-lg flex items-center justify-center gap-2.5 transition-colors"
        >
          <svg className="w-4 h-4" viewBox="0 0 24 24">
            <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
            <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
            <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"/>
            <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"/>
          </svg>
          <span>Continue with Google (Firebase)</span>
        </button>

        <div className="relative flex items-center">
          <div className="flex-grow border-t border-slate-200" />
          <span className="mx-3 text-xs text-slate-400">or sign in with username / email</span>
          <div className="flex-grow border-t border-slate-200" />
        </div>

        {error && (
          <div className="p-3 bg-rose-50 border border-rose-200 rounded-lg text-xs text-rose-700 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Username or Email</label>
            <div className="relative">
              <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                required
                placeholder="e.g. bikash.tech or your@email.com"
                value={identifier}
                onChange={e => setIdentifier(e.target.value)}
                className="w-full h-11 bg-white border border-slate-300 rounded-lg pl-10 pr-4 text-sm focus:outline-none focus:border-blue-700"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Password</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                required
                placeholder="••••••••"
                value={password}
                onChange={e => setPassword(e.target.value)}
                className="w-full h-11 bg-white border border-slate-300 rounded-lg pl-10 pr-4 text-sm focus:outline-none focus:border-blue-700"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full h-11 bg-blue-700 hover:bg-blue-800 text-white font-semibold text-sm rounded-lg transition-colors flex items-center justify-center gap-2"
          >
            <span>{loading ? 'Signing In...' : 'Sign In'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <p className="text-center text-xs text-slate-500">
          Super Admin: <span className="font-mono text-slate-700">adhikaripradeep11@gmail.com</span> ·{' '}
          <Link to="/register" className="text-blue-700 font-semibold hover:underline">Register</Link>
        </p>
      </div>
    </div>
  );
}
