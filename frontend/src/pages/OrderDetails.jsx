import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { ordersAPI } from '../utils/api';
import { formatPrice, getImageUrl } from '../utils/helpers';
import { FiArrowLeft, FiPackage, FiMapPin, FiCreditCard, FiCheckCircle, FiClock } from 'react-icons/fi';

const statusColors = { pending: 'bg-yellow-100 text-yellow-700', confirmed: 'bg-blue-100 text-blue-700', shipped: 'bg-purple-100 text-purple-700', delivered: 'bg-green-100 text-green-700', cancelled: 'bg-red-100 text-red-700' };
const statusSteps = ['pending', 'confirmed', 'shipped', 'delivered'];

export default function OrderDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) { navigate('/login'); return; }
    ordersAPI.getById(id).then((res) => setOrder(res.data)).catch(console.error).finally(() => setLoading(false));
  }, [id, user, navigate]);

  if (loading) return <div className="pt-20 min-h-screen flex items-center justify-center"><div className="w-10 h-10 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin" /></div>;
  if (!order) return <div className="pt-20 min-h-screen flex items-center justify-center"><p className="text-dark-400">Order not found</p></div>;

  const currentStep = statusSteps.indexOf(order.status);

  return (
    <div className="pt-20 min-h-screen">
      <div className="max-w-4xl mx-auto px-4 md:px-6 py-8">
        <Link to="/orders" className="inline-flex items-center gap-1 text-sm text-primary-600 dark:text-primary-400 hover:underline mb-6"><FiArrowLeft /> Back to Orders</Link>
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-display font-bold text-dark-900 dark:text-white">Order #{order._id.slice(-8).toUpperCase()}</h1>
            <p className="text-sm text-dark-400 mt-1">Placed on {new Date(order.createdAt).toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</p>
          </div>
          <span className={`px-4 py-2 rounded-full text-sm font-medium ${statusColors[order.status] || 'bg-dark-100 text-dark-600'}`}>{order.status.charAt(0).toUpperCase() + order.status.slice(1)}</span>
        </div>

        <div className="glass-card p-6 mb-6">
          <h3 className="font-semibold text-dark-900 dark:text-white mb-4">Order Status</h3>
          <div className="flex items-center justify-between">
            {statusSteps.map((step, i) => (
              <div key={step} className="flex flex-col items-center">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center ${i <= currentStep ? 'bg-primary-500 text-white' : 'bg-dark-100 dark:bg-dark-800 text-dark-400'} transition-all`}>
                  {i < currentStep ? <FiCheckCircle size={20} /> : i === currentStep ? <FiClock size={20} /> : <div className="w-3 h-3 rounded-full bg-current" />}
                </div>
                <span className={`text-xs mt-2 capitalize ${i <= currentStep ? 'text-dark-900 dark:text-white font-medium' : 'text-dark-400'}`}>{step}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-6 mb-6">
          <div className="glass-card p-6">
            <h3 className="font-semibold text-dark-900 dark:text-white mb-3 flex items-center gap-2"><FiMapPin /> Shipping Address</h3>
            <div className="text-sm text-dark-600 dark:text-dark-300 space-y-1">
              <p>{order.shippingAddress?.address}</p>
              <p>{order.shippingAddress?.city}, {order.shippingAddress?.state} {order.shippingAddress?.zip}</p>
              <p>{order.shippingAddress?.country}</p>
            </div>
          </div>
          <div className="glass-card p-6">
            <h3 className="font-semibold text-dark-900 dark:text-white mb-3 flex items-center gap-2"><FiCreditCard /> Payment</h3>
            <div className="text-sm text-dark-600 dark:text-dark-300 space-y-1">
              <p>Method: {order.paymentMethod?.toUpperCase()}</p>
              <p>Status: {order.isPaid ? 'Paid' : 'Pending'}</p>
              {order.isPaid && <p>Paid on {new Date(order.paidAt).toLocaleDateString()}</p>}
            </div>
          </div>
        </div>

        <div className="glass-card p-6 mb-6">
          <h3 className="font-semibold text-dark-900 dark:text-white mb-4">Order Items</h3>
          <div className="space-y-4">
            {order.orderItems?.map((item, i) => (
              <div key={i} className="flex items-center gap-4 pb-4 border-b border-dark-100 dark:border-dark-800 last:border-0 last:pb-0">
                <img src={getImageUrl(item.image)} alt={item.name} className="w-16 h-20 object-cover rounded-lg" />
                <div className="flex-1">
                  <p className="font-medium text-dark-900 dark:text-white">{item.name}</p>
                  <p className="text-sm text-dark-400">{item.size && `Size: ${item.size}`} {item.color && `/ ${item.color}`}</p>
                  <p className="text-sm text-dark-400">Qty: {item.quantity}</p>
                </div>
                <p className="font-medium text-dark-900 dark:text-white">{formatPrice(item.price * item.quantity)}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="glass-card p-6">
          <h3 className="font-semibold text-dark-900 dark:text-white mb-4">Order Summary</h3>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between"><span className="text-dark-400">Subtotal</span><span>{formatPrice(order.subtotal)}</span></div>
            <div className="flex justify-between"><span className="text-dark-400">Shipping</span><span>{order.shipping === 0 ? 'FREE' : formatPrice(order.shipping)}</span></div>
            <div className="flex justify-between"><span className="text-dark-400">Tax</span><span>{formatPrice(order.tax)}</span></div>
            {order.discount > 0 && <div className="flex justify-between"><span className="text-green-500">Discount</span><span className="text-green-500">-{formatPrice(order.discount)}</span></div>}
            <div className="border-t border-dark-100 dark:border-dark-800 pt-2 flex justify-between font-bold text-lg"><span>Total</span><span>{formatPrice(order.total)}</span></div>
          </div>
        </div>
      </div>
    </div>
  );
}
