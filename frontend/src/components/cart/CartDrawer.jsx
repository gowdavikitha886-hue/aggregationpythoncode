import React from 'react';
import { Link } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { motion, AnimatePresence } from 'framer-motion';
import { setCartOpen } from '../../redux/slices/uiSlice';
import { removeFromCart, updateQuantity, selectCartTotal } from '../../redux/slices/cartSlice';
import { formatPrice, getImageUrl } from '../../utils/helpers';
import { FiX, FiTrash2, FiShoppingBag } from 'react-icons/fi';
import toast from 'react-hot-toast';

export default function CartDrawer() {
  const dispatch = useDispatch();
  const { items } = useSelector((state) => state.cart);
  const isOpen = useSelector((state) => state.ui.cartOpen);
  const subtotal = useSelector(selectCartTotal);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50" onClick={() => dispatch(setCartOpen(false))} />
          <motion.div
            initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed top-0 right-0 h-full w-full max-w-md bg-white dark:bg-dark-900 shadow-2xl z-50 flex flex-col"
          >
            <div className="flex items-center justify-between p-4 border-b border-dark-100 dark:border-dark-800">
              <div className="flex items-center gap-3">
                <FiShoppingBag size={20} className="text-dark-900 dark:text-white" />
                <h2 className="text-lg font-semibold text-dark-900 dark:text-white">Cart ({items.length})</h2>
              </div>
              <button onClick={() => dispatch(setCartOpen(false))} className="p-2 hover:bg-dark-100 dark:hover:bg-dark-800 rounded-xl transition-colors">
                <FiX size={20} />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {items.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-center">
                  <FiShoppingBag size={48} className="text-dark-300 dark:text-dark-600 mb-4" />
                  <p className="text-dark-500 dark:text-dark-400 font-medium">Your cart is empty</p>
                  <Link to="/shop" onClick={() => dispatch(setCartOpen(false))} className="btn-primary mt-4 !px-6 !py-2.5 text-sm">Start Shopping</Link>
                </div>
              ) : (
                items.map((item, i) => (
                  <motion.div key={`${item._id}-${item.selectedSize}-${item.selectedColor}-${i}`} layout initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="flex gap-3 p-3 glass rounded-xl">
                    <img src={getImageUrl(item.images?.[0])} alt={item.name} className="w-20 h-24 object-cover rounded-lg" />
                    <div className="flex-1 min-w-0">
                      <h3 className="font-medium text-sm text-dark-900 dark:text-white line-clamp-1">{item.name}</h3>
                      <p className="text-xs text-dark-400 mt-0.5">{item.selectedSize && `Size: ${item.selectedSize}`} {item.selectedColor && `/ ${item.selectedColor}`}</p>
                      <p className="font-semibold text-sm mt-1 text-dark-900 dark:text-white">{formatPrice(item.discountPrice || item.price)}</p>
                      <div className="flex items-center justify-between mt-2">
                        <div className="flex items-center border border-dark-200 dark:border-dark-700 rounded-lg overflow-hidden">
                          <button onClick={() => { if (item.quantity > 1) dispatch(updateQuantity({ ...item, quantity: item.quantity - 1 })); }} className="px-2.5 py-1 text-sm hover:bg-dark-50 dark:hover:bg-dark-800 transition-colors text-dark-600 dark:text-dark-300">-</button>
                          <span className="px-3 py-1 text-sm font-medium border-x border-dark-200 dark:border-dark-700 text-dark-900 dark:text-white">{item.quantity}</span>
                          <button onClick={() => dispatch(updateQuantity({ ...item, quantity: item.quantity + 1 }))} className="px-2.5 py-1 text-sm hover:bg-dark-50 dark:hover:bg-dark-800 transition-colors text-dark-600 dark:text-dark-300">+</button>
                        </div>
                        <button onClick={() => { dispatch(removeFromCart(item)); toast.error('Removed from cart'); }} className="p-1.5 text-dark-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors">
                          <FiTrash2 size={16} />
                        </button>
                      </div>
                    </div>
                  </motion.div>
                ))
              )}
            </div>
            {items.length > 0 && (
              <div className="border-t border-dark-100 dark:border-dark-800 p-4 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-dark-500 dark:text-dark-400">Subtotal</span>
                  <span className="font-bold text-lg text-dark-900 dark:text-white">{formatPrice(subtotal)}</span>
                </div>
                <Link to="/checkout" onClick={() => dispatch(setCartOpen(false))} className="btn-primary w-full text-center block text-sm">
                  Proceed to Checkout
                </Link>
                <Link to="/cart" onClick={() => dispatch(setCartOpen(false))} className="block text-center text-sm text-primary-600 dark:text-primary-400 hover:underline">
                  View Full Cart
                </Link>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
