import React from 'react';
import { Link } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { motion } from 'framer-motion';
import { toggleWishlist } from '../redux/slices/wishlistSlice';
import { addToCart } from '../redux/slices/cartSlice';
import { formatPrice, getImageUrl, getDiscountPercent } from '../utils/helpers';
import toast from 'react-hot-toast';
import { FiHeart, FiShoppingBag, FiTrash2 } from 'react-icons/fi';

export default function Wishlist() {
  const dispatch = useDispatch();
  const { items } = useSelector((state) => state.wishlist);

  const handleAddToCart = (product) => {
    dispatch(addToCart({ ...product, quantity: 1 }));
    toast.success('Added to cart!');
  };

  const handleRemove = (product) => {
    dispatch(toggleWishlist(product));
    toast.error('Removed from wishlist');
  };

  if (items.length === 0) {
    return (
      <div className="pt-20 min-h-screen flex items-center justify-center">
        <div className="text-center">
          <FiHeart size={64} className="mx-auto text-dark-300 dark:text-dark-600 mb-4" />
          <h2 className="text-2xl font-display font-bold text-dark-900 dark:text-white mb-2">Your wishlist is empty</h2>
          <p className="text-dark-400 mb-6">Save items you love to your wishlist</p>
          <Link to="/shop" className="btn-primary inline-flex items-center gap-2">Explore Products</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="pt-20 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 md:px-6 py-8">
        <div className="mb-8">
          <h1 className="text-2xl md:text-3xl font-display font-bold text-dark-900 dark:text-white">My Wishlist ({items.length})</h1>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 md:gap-6">
          {items.map((product, i) => {
            const discount = getDiscountPercent(product.price, product.discountPrice);
            const productData = product._id ? product : { ...product, _id: product };
            return (
              <motion.div key={product._id || product} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} className="group">
                <Link to={`/product/${product.slug}`} className="block">
                  <div className="relative overflow-hidden rounded-2xl bg-dark-50 dark:bg-dark-800 aspect-[3/4] mb-3">
                    <img src={getImageUrl(product.images?.[0])} alt={product.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" loading="lazy" />
                    {discount > 0 && <span className="absolute top-3 left-3 badge-discount">{discount}% OFF</span>}
                  </div>
                </Link>
                <div className="space-y-1 px-1">
                  <p className="text-xs text-dark-400 uppercase tracking-wider">{product.brand || product.category}</p>
                  <Link to={`/product/${product.slug}`} className="font-medium text-dark-900 dark:text-white text-sm line-clamp-1 hover:text-primary-600 transition-colors">{product.name}</Link>
                  <div className="flex items-baseline gap-2">
                    <span className="font-bold text-dark-900 dark:text-white">{formatPrice(product.discountPrice || product.price)}</span>
                    {product.discountPrice && <span className="text-xs text-dark-400 line-through">{formatPrice(product.price)}</span>}
                  </div>
                  <div className="flex gap-2 pt-2">
                    <button onClick={() => handleAddToCart(product)} className="flex-1 btn-primary !py-2 !px-3 text-xs flex items-center justify-center gap-1"><FiShoppingBag size={14} /> Add</button>
                    <button onClick={() => handleRemove(product)} className="p-2 text-dark-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-xl transition-colors"><FiTrash2 size={16} /></button>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
