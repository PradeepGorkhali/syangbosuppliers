import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { User, Mail, Phone, Lock, ArrowRight, AlertCircle } from 'lucide-react';

export default function Register() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { register, loginWithGoogle, loading } = useAuth();
  const navigate = useNavigate();

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await register(name, email, phone, password);
      navigate('/customer/dashboard');
    } catch (err) {
      setError(err.response?.data?.error || 'Registration failed.');
    }
  };

  const handleGoogle = async () => {
    setError('');
    try {
      const usr = await loginWithGoogle();
      navigate(usr?.role === 'admin' ? '/admin' : usr?.role === 'technician' ? '/technician' : '/customer/dashboard');
    } catch (err) {
      setError('Google sign in failed.');
    }
  };

  return (
    <div className="bg-slate-50 text-slate-900 min-h-[85vh] flex items-center justify-center py-12 px-4">
      <div className="bg-white border border-slate-200 rounded-2xl p-8 max-w-md w-full shadow-sm space-y-6">
        <div className="space-y-1.5">
          <p className="text-xs font-semibold uppercase tracking-wider text-blue-700">New Account</p>
          <h1 className="text-2xl font-bold text-slate-950">Create Customer Account</h1>
          <p className="text-xs text-slate-500">Track hardware purchases and scheduled repair pickups.</p>
        </div>

        <button
          type="button"
          onClick={handleGoogle}
          disabled={loading}
          className="w-full h-11 bg-white hover:bg-slate-50 border border-slate-300 text-slate-800 font-semibold text-sm rounded-lg flex items-center justify-center gap-2.5 transition-colors"
        >
          <span>Continue with Google</span>
        </button>

        {error && (
          <div className="p-3 bg-rose-50 border border-rose-200 rounded-lg text-xs text-rose-700 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleRegister} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Full Name</label>
            <div className="relative">
              <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                required
                placeholder="Ram Bahadur Thapa"
                value={name}
                onChange={e => setName(e.target.value)}
                className="w-full h-11 bg-white border border-slate-300 rounded-lg pl-10 pr-4 text-sm focus:outline-none focus:border-blue-700"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Email Address</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                placeholder="ram@gmail.com"
                value={email}
                onChange={e => setEmail(e.target.value)}
                className="w-full h-11 bg-white border border-slate-300 rounded-lg pl-10 pr-4 text-sm focus:outline-none focus:border-blue-700"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Phone Number</label>
            <div className="relative">
              <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="tel"
                required
                placeholder="9842012345"
                value={phone}
                onChange={e => setPhone(e.target.value)}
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
                minLength={4}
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
            <span>Create Account</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <p className="text-center text-xs text-slate-500">
          Already registered? <Link to="/login" className="text-blue-700 font-semibold hover:underline">Sign In</Link>
        </p>
      </div>
    </div>
  );
}
