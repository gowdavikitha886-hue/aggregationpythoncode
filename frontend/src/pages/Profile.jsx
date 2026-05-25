import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { motion } from 'framer-motion';
import { updateProfile } from '../redux/slices/authSlice';
import toast from 'react-hot-toast';
import { FiUser, FiPackage, FiHeart, FiSettings, FiLogOut } from 'react-icons/fi';
import { logout } from '../redux/slices/authSlice';

export default function Profile() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user, profile } = useSelector((state) => state.auth);
  const [form, setForm] = useState({ name: '', email: '' });

  useEffect(() => {
    if (!user) { navigate('/login'); return; }
    setForm({ name: user.name || '', email: user.email || '' });
  }, [user, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const result = await dispatch(updateProfile(form));
    if (updateProfile.fulfilled.match(result)) {
      toast.success('Profile updated!');
    } else {
      toast.error(result.payload || 'Update failed');
    }
  };

  const handleLogout = () => {
    dispatch(logout());
    navigate('/');
  };

  const tabs = [
    { label: 'Profile', icon: FiUser, active: true },
    { label: 'Orders', icon: FiPackage, href: '/orders' },
    { label: 'Wishlist', icon: FiHeart, href: '/wishlist' },
  ];

  return (
    <div className="pt-20 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 md:px-6 py-8">
        <h1 className="text-2xl md:text-3xl font-display font-bold text-dark-900 dark:text-white mb-8">My Account</h1>
        <div className="grid lg:grid-cols-4 gap-8">
          <div className="lg:col-span-1">
            <div className="glass-card p-4 space-y-1">
              {tabs.map((tab) => {
                const Tag = tab.href ? Link : 'button';
                return (
                  <Tag key={tab.label} to={tab.href} className="flex items-center gap-3 w-full px-4 py-3 rounded-xl text-sm font-medium text-dark-600 dark:text-dark-300 hover:bg-dark-50 dark:hover:bg-dark-800 transition-colors">
                    <tab.icon size={18} /> {tab.label}
                  </Tag>
                );
              })}
              <button onClick={handleLogout} className="flex items-center gap-3 w-full px-4 py-3 rounded-xl text-sm font-medium text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors">
                <FiLogOut size={18} /> Sign Out
              </button>
            </div>
          </div>
          <div className="lg:col-span-3">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass-card p-6 md:p-8">
              <h2 className="text-xl font-semibold text-dark-900 dark:text-white mb-6">Profile Information</h2>
              <form onSubmit={handleSubmit} className="space-y-4 max-w-lg">
                <div>
                  <label className="text-sm font-medium text-dark-700 dark:text-dark-200 block mb-1.5">Name</label>
                  <input type="text" value={form.name} onChange={(e) => setForm(f => ({ ...f, name: e.target.value }))} className="input-field" required />
                </div>
                <div>
                  <label className="text-sm font-medium text-dark-700 dark:text-dark-200 block mb-1.5">Email</label>
                  <input type="email" value={form.email} onChange={(e) => setForm(f => ({ ...f, email: e.target.value }))} className="input-field" required />
                </div>
                <div>
                  <label className="text-sm font-medium text-dark-700 dark:text-dark-200 block mb-1.5">Role</label>
                  <input type="text" value={user?.role || ''} disabled className="input-field !opacity-60" />
                </div>
                <button type="submit" className="btn-primary">Save Changes</button>
              </form>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
}
