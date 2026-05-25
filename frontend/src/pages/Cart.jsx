import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { motion } from 'framer-motion';
import { removeFromCart, updateQuantity, selectCartTotal, applyCoupon, removeCoupon } from '../redux/slices/cartSlice';
import { couponsAPI } from '../utils/api';
import { formatPrice, getImageUrl, getWhatsAppLink, generateCartWhatsAppMsg } from '../utils/helpers';
import toast from 'react-hot-toast';
import { FiTrash2, FiMinus, FiPlus, FiShoppingBag, FiArrowLeft, FiPercent, FiMessageCircle } from 'react-icons/fi';

export default function Cart() {
  const dispatch = useDispatch();
  const { items, coupon, discount } = useSelector((state) => state.cart);
  const subtotal = useSelector(selectCartTotal);
  const [couponCode, setCouponCode] = useState('');
  const [applying, setApplying] = useState(false);

  const shipping = subtotal > 999 ? 0 : 49;
  const total = Math.max(0, subtotal + shipping - discount);

  const handleApplyCoupon = async (e) => {
    e.preventDefault();
    if (!couponCode.trim()) return;
    setApplying(true);
    try {
      const res = await couponsAPI.validate({ code: couponCode, cartTotal: subtotal });
      if (res.data.valid) {
        dispatch(applyCoupon({ code: res.data.code, discount: res.data.discount }));
        toast.success(`Coupon applied! You saved ${formatPrice(res.data.discount)}`);
      } else {
        toast.error(res.data.message);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid coupon');
    }
    setApplying(false);
  };

  if (items.length === 0) {
    return (
      <div className="pt-20 min-h-screen flex items-center justify-center">
        <div className="text-center">
          <FiShoppingBag size={64} className="mx-auto text-dark-300 dark:text-dark-600 mb-4" />
          <h2 className="text-2xl font-display font-bold text-dark-900 dark:text-white mb-2">Your cart is empty</h2>
          <p className="text-dark-400 mb-6">Looks like you haven't added anything yet</p>
          <Link to="/shop" className="btn-primary inline-flex items-center gap-2"><FiArrowLeft /> Continue Shopping</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="pt-20 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 md:px-6 py-8">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-2xl md:text-3xl font-display font-bold text-dark-900 dark:text-white">Shopping Cart ({items.length})</h1>
          <Link to="/shop" className="text-sm text-primary-600 dark:text-primary-400 hover:underline flex items-center gap-1"><FiArrowLeft size={14} /> Continue Shopping</Link>
        </div>
        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-4">
            {items.map((item, i) => (
              <motion.div key={`${item._id}-${item.selectedSize}-${item.selectedColor}`} layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex gap-4 p-4 glass rounded-2xl">
                <img src={getImageUrl(item.images?.[0])} alt={item.name} className="w-24 h-28 object-cover rounded-xl" />
                <div className="flex-1 min-w-0">
                  <Link to={`/product/${item.slug}`} className="font-semibold text-dark-900 dark:text-white hover:text-primary-600 dark:hover:text-primary-400 transition-colors">{item.name}</Link>
                  <p className="text-sm text-dark-400 mt-1">{item.selectedSize && `Size: ${item.selectedSize}`} {item.selectedColor && `/ ${item.selectedColor}`}</p>
                  <p className="font-bold text-dark-900 dark:text-white mt-1">{formatPrice(item.discountPrice || item.price)}</p>
                  <div className="flex items-center justify-between mt-3">
                    <div className="flex items-center border border-dark-200 dark:border-dark-700 rounded-xl overflow-hidden">
                      <button onClick={() => { if (item.quantity > 1) dispatch(updateQuantity({ ...item, quantity: item.quantity - 1 })); }} className="px-3 py-1.5 hover:bg-dark-50 dark:hover:bg-dark-800 transition-colors text-dark-600 dark:text-dark-300"><FiMinus size={14} /></button>
                      <span className="px-4 py-1.5 font-medium text-sm border-x border-dark-200 dark:border-dark-700 text-dark-900 dark:text-white">{item.quantity}</span>
                      <button onClick={() => dispatch(updateQuantity({ ...item, quantity: item.quantity + 1 }))} className="px-3 py-1.5 hover:bg-dark-50 dark:hover:bg-dark-800 transition-colors text-dark-600 dark:text-dark-300"><FiPlus size={14} /></button>
                    </div>
                    <button onClick={() => { dispatch(removeFromCart(item)); toast.error('Removed from cart'); }} className="p-2 text-dark-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-xl transition-colors">
                      <FiTrash2 size={18} />
                    </button>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-bold text-dark-900 dark:text-white">{formatPrice((item.discountPrice || item.price) * item.quantity)}</p>
                </div>
              </motion.div>
            ))}
          </div>
          <div className="glass-card p-6 h-fit space-y-4">
            <h3 className="font-semibold text-dark-900 dark:text-white text-lg">Order Summary</h3>
            <div className="space-y-3">
              <div className="flex justify-between text-sm"><span className="text-dark-500">Subtotal</span><span className="text-dark-900 dark:text-white font-medium">{formatPrice(subtotal)}</span></div>
              <div className="flex justify-between text-sm"><span className="text-dark-500">Shipping</span><span className="text-dark-900 dark:text-white font-medium">{shipping === 0 ? 'FREE' : formatPrice(shipping)}</span></div>
              {discount > 0 && (
                <div className="flex justify-between text-sm"><span className="text-green-500">Discount ({coupon})</span><span className="text-green-500">-{formatPrice(discount)}</span></div>
              )}
              <div className="border-t border-dark-100 dark:border-dark-800 pt-3 flex justify-between">
                <span className="font-semibold text-dark-900 dark:text-white">Total</span>
                <span className="font-bold text-xl text-dark-900 dark:text-white">{formatPrice(total)}</span>
              </div>
            </div>
            {!coupon ? (
              <form onSubmit={handleApplyCoupon} className="flex gap-2">
                <div className="relative flex-1"><FiPercent size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-dark-400" /><input type="text" value={couponCode} onChange={(e) => setCouponCode(e.target.value)} placeholder="Coupon code" className="input-field !pl-9 !py-2 text-sm" /></div>
                <button type="submit" disabled={applying} className="btn-primary !py-2 text-sm whitespace-nowrap">{applying ? '...' : 'Apply'}</button>
              </form>
            ) : (
              <div className="flex items-center justify-between p-3 bg-green-50 dark:bg-green-900/20 rounded-xl">
                <span className="text-sm text-green-700 dark:text-green-300 font-medium">Code: {coupon}</span>
                <button onClick={() => { dispatch(removeCoupon()); toast.success('Coupon removed'); }} className="text-xs text-red-500 hover:underline">Remove</button>
              </div>
            )}
            <Link to="/checkout" className="btn-primary w-full text-center block">Proceed to Checkout</Link>
            <a
              href={getWhatsAppLink(generateCartWhatsAppMsg(items, total))}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-green-500 hover:bg-green-600 text-white font-semibold rounded-xl transition-all duration-300 shadow-lg shadow-green-500/25 hover:shadow-green-500/40 active:scale-[0.98]"
            >
              <FiMessageCircle size={18} /> Order via WhatsApp
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
