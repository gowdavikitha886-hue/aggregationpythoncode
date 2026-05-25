import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { motion } from 'framer-motion';
import { login, clearError } from '../redux/slices/authSlice';
import toast from 'react-hot-toast';
import { FiMail, FiLock, FiEye, FiEyeOff } from 'react-icons/fi';

export default function Login() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { loading, error, user } = useSelector((state) => state.auth);
  const redirect = searchParams.get('redirect') || '/';

  useEffect(() => {
    if (user) navigate(redirect);
  }, [user, navigate, redirect]);

  useEffect(() => { dispatch(clearError()); }, [dispatch]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const result = await dispatch(login(form));
    if (login.fulfilled.match(result)) {
      toast.success(`Welcome back, ${result.payload.name}!`);
      navigate(redirect);
    } else {
      toast.error(result.payload || 'Login failed');
    }
  };

  return (
    <div className="pt-20 min-h-screen flex items-center justify-center px-4">
      <div className="absolute inset-0 bg-grid opacity-30 dark:opacity-10" />
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md">
        <div className="glass-card p-8 relative">
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-primary-500 to-blue-500 rounded-t-2xl" />
          <div className="text-center mb-6">
            <h1 className="text-2xl font-display font-bold text-dark-900 dark:text-white">Welcome Back</h1>
            <p className="text-dark-400 text-sm mt-1">Sign in to your StyleCart account</p>
          </div>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-sm font-medium text-dark-700 dark:text-dark-200 block mb-1.5">Email</label>
              <div className="relative"><FiMail size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-dark-400" /><input type="email" value={form.email} onChange={(e) => setForm(f => ({ ...f, email: e.target.value }))} className="input-field !pl-10" placeholder="you@example.com" required /></div>
            </div>
            <div>
              <label className="text-sm font-medium text-dark-700 dark:text-dark-200 block mb-1.5">Password</label>
              <div className="relative"><FiLock size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-dark-400" /><input type={showPassword ? 'text' : 'password'} value={form.password} onChange={(e) => setForm(f => ({ ...f, password: e.target.value }))} className="input-field !pl-10 !pr-10" placeholder="Enter password" required /><button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-dark-400 hover:text-dark-600">{showPassword ? <FiEyeOff size={18} /> : <FiEye size={18} />}</button></div>
            </div>
            {error && <p className="text-sm text-red-500 bg-red-50 dark:bg-red-900/20 p-3 rounded-xl">{error}</p>}
            <button type="submit" disabled={loading} className="btn-primary w-full">{loading ? 'Signing in...' : 'Sign In'}</button>
          </form>
          <div className="mt-6 text-center">
            <p className="text-sm text-dark-400">Don't have an account? <Link to="/register" className="text-primary-600 dark:text-primary-400 font-medium hover:underline">Sign Up</Link></p>
          </div>
          <div className="mt-4 p-3 bg-dark-50 dark:bg-dark-800 rounded-xl">
            <p className="text-xs text-dark-400 text-center">Demo Accounts:</p>
            <p className="text-xs text-dark-500 text-center mt-1">Admin: admin@stylecart.com / Admin@123</p>
            <p className="text-xs text-dark-500 text-center">User: user@stylecart.com / User@123</p>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
