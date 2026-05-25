import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { motion } from 'framer-motion';
import { ordersAPI } from '../utils/api';
import { formatPrice, getImageUrl } from '../utils/helpers';
import { FiPackage, FiChevronRight } from 'react-icons/fi';

const statusColors = { pending: 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-300', confirmed: 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300', shipped: 'bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300', delivered: 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300', cancelled: 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300' };

export default function OrderHistory() {
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) { navigate('/login'); return; }
    ordersAPI.getMine().then((res) => setOrders(res.data)).catch(console.error).finally(() => setLoading(false));
  }, [user, navigate]);

  return (
    <div className="pt-20 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 md:px-6 py-8">
        <h1 className="text-2xl md:text-3xl font-display font-bold text-dark-900 dark:text-white mb-8">My Orders</h1>
        {loading ? (
          <div className="flex justify-center py-20"><div className="w-10 h-10 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin" /></div>
        ) : orders.length === 0 ? (
          <div className="text-center py-20">
            <FiPackage size={48} className="mx-auto text-dark-300 dark:text-dark-600 mb-4" />
            <p className="text-dark-400">No orders yet</p>
            <Link to="/shop" className="btn-primary mt-4 inline-block">Start Shopping</Link>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((order, i) => (
              <motion.div key={order._id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
                <Link to={`/orders/${order._id}`} className="block glass-card p-4 md:p-6 hover:shadow-lg transition-shadow">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <p className="text-sm text-dark-400">Order #{order._id.slice(-8).toUpperCase()}</p>
                      <p className="text-xs text-dark-400">{new Date(order.createdAt).toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${statusColors[order.status] || 'bg-dark-100 dark:bg-dark-800 text-dark-600'}`}>{order.status.charAt(0).toUpperCase() + order.status.slice(1)}</span>
                      <FiChevronRight className="text-dark-400" />
                    </div>
                  </div>
                  <div className="flex items-center gap-3 overflow-x-auto no-scrollbar">
                    {order.orderItems?.slice(0, 5).map((item, j) => (
                      <img key={j} src={getImageUrl(item.image)} alt={item.name} className="w-16 h-16 object-cover rounded-lg shrink-0" />
                    ))}
                    {order.orderItems?.length > 5 && <span className="text-xs text-dark-400 shrink-0">+{order.orderItems.length - 5} more</span>}
                  </div>
                  <div className="flex items-center justify-between mt-4 pt-4 border-t border-dark-100 dark:border-dark-800">
                    <span className="text-sm text-dark-500">{order.orderItems?.length} items</span>
                    <span className="font-bold text-dark-900 dark:text-white">{formatPrice(order.total)}</span>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
