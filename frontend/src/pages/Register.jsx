import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { motion } from 'framer-motion';
import { register, clearError } from '../redux/slices/authSlice';
import toast from 'react-hot-toast';
import { FiUser, FiMail, FiLock } from 'react-icons/fi';

export default function Register() {
  const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '' });
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, error, user } = useSelector((state) => state.auth);

  useEffect(() => { if (user) navigate('/'); }, [user, navigate]);
  useEffect(() => { dispatch(clearError()); }, [dispatch]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password !== form.confirmPassword) { toast.error('Passwords do not match'); return; }
    if (form.password.length < 6) { toast.error('Password must be at least 6 characters'); return; }
    const result = await dispatch(register({ name: form.name, email: form.email, password: form.password }));
    if (register.fulfilled.match(result)) {
      toast.success('Account created successfully!');
      navigate('/');
    } else {
      toast.error(result.payload || 'Registration failed');
    }
  };

  return (
    <div className="pt-20 min-h-screen flex items-center justify-center px-4">
      <div className="absolute inset-0 bg-grid opacity-30 dark:opacity-10" />
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md">
        <div className="glass-card p-8 relative">
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-primary-500 to-blue-500 rounded-t-2xl" />
          <div className="text-center mb-6">
            <h1 className="text-2xl font-display font-bold text-dark-900 dark:text-white">Create Account</h1>
            <p className="text-dark-400 text-sm mt-1">Join StyleCart today</p>
          </div>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-sm font-medium text-dark-700 dark:text-dark-200 block mb-1.5">Full Name</label>
              <div className="relative"><FiUser size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-dark-400" /><input type="text" value={form.name} onChange={(e) => setForm(f => ({ ...f, name: e.target.value }))} className="input-field !pl-10" placeholder="John Doe" required /></div>
            </div>
            <div>
              <label className="text-sm font-medium text-dark-700 dark:text-dark-200 block mb-1.5">Email</label>
              <div className="relative"><FiMail size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-dark-400" /><input type="email" value={form.email} onChange={(e) => setForm(f => ({ ...f, email: e.target.value }))} className="input-field !pl-10" placeholder="you@example.com" required /></div>
            </div>
            <div>
              <label className="text-sm font-medium text-dark-700 dark:text-dark-200 block mb-1.5">Password</label>
              <div className="relative"><FiLock size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-dark-400" /><input type="password" value={form.password} onChange={(e) => setForm(f => ({ ...f, password: e.target.value }))} className="input-field !pl-10" placeholder="Min 6 characters" required /></div>
            </div>
            <div>
              <label className="text-sm font-medium text-dark-700 dark:text-dark-200 block mb-1.5">Confirm Password</label>
              <div className="relative"><FiLock size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-dark-400" /><input type="password" value={form.confirmPassword} onChange={(e) => setForm(f => ({ ...f, confirmPassword: e.target.value }))} className="input-field !pl-10" placeholder="Confirm password" required /></div>
            </div>
            {error && <p className="text-sm text-red-500 bg-red-50 dark:bg-red-900/20 p-3 rounded-xl">{error}</p>}
            <button type="submit" disabled={loading} className="btn-primary w-full">{loading ? 'Creating Account...' : 'Create Account'}</button>
          </form>
          <div className="mt-6 text-center">
            <p className="text-sm text-dark-400">Already have an account? <Link to="/login" className="text-primary-600 dark:text-primary-400 font-medium hover:underline">Sign In</Link></p>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
