import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useDispatch, useSelector } from 'react-redux';
import { addToCart } from '../../redux/slices/cartSlice';
import { toggleWishlist } from '../../redux/slices/wishlistSlice';
import { formatPrice, getDiscountPercent, getImageUrl } from '../../utils/helpers';
import toast from 'react-hot-toast';
import { FiHeart, FiShoppingBag, FiEye } from 'react-icons/fi';

export default function ProductCard({ product, index = 0 }) {
  const dispatch = useDispatch();
  const wishlist = useSelector((state) => state.wishlist.items);
  const isWishlisted = wishlist.some(item => (item._id || item) === product._id);
  const discount = getDiscountPercent(product.price, product.discountPrice);

  const handleAddToCart = (e) => {
    e.preventDefault();
    e.stopPropagation();
    dispatch(addToCart({ ...product, quantity: 1 }));
    toast.success('Added to cart!');
  };

  const handleToggleWishlist = (e) => {
    e.preventDefault();
    e.stopPropagation();
    dispatch(toggleWishlist(product));
    toast.success(isWishlisted ? 'Removed from wishlist' : 'Added to wishlist!');
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.05 }}
    >
      <Link to={`/product/${product.slug}`} className="group block">
        <div className="relative overflow-hidden rounded-2xl bg-dark-50 dark:bg-dark-800 aspect-[3/4] mb-3">
          <img
            src={getImageUrl(product.images?.[0])}
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
            loading="lazy"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
          <div className="absolute top-3 left-3 flex flex-col gap-2">
            {discount > 0 && (
              <span className="badge-discount">{discount}% OFF</span>
            )}
            {product.isNewArrival && <span className="badge-new">New</span>}
            {product.isTrending && <span className="badge-trending">Trending</span>}
          </div>
          <div className="absolute top-3 right-3 flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-all duration-300 transform translate-x-4 group-hover:translate-x-0">
            <button onClick={handleToggleWishlist} className={`p-2.5 rounded-full backdrop-blur-sm transition-all ${isWishlisted ? 'bg-red-500 text-white shadow-lg' : 'bg-white/90 dark:bg-dark-800/90 text-dark-700 dark:text-dark-200 hover:bg-white dark:hover:bg-dark-700'}`}>
              <FiHeart className={isWishlisted ? 'fill-current' : ''} size={18} />
            </button>
            <button onClick={handleAddToCart} className="p-2.5 rounded-full bg-white/90 dark:bg-dark-800/90 text-dark-700 dark:text-dark-200 hover:bg-white dark:hover:bg-dark-700 transition-all">
              <FiShoppingBag size={18} />
            </button>
          </div>
          {product.stock <= 5 && product.stock > 0 && (
            <div className="absolute bottom-3 left-3 right-3">
              <span className="text-xs text-white bg-red-500/80 backdrop-blur-sm px-3 py-1 rounded-full">
                Only {product.stock} left
              </span>
            </div>
          )}
          {product.stock === 0 && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/60 backdrop-blur-sm">
              <span className="text-white font-semibold text-lg">Out of Stock</span>
            </div>
          )}
        </div>
        <div className="space-y-1 px-1">
          <p className="text-xs text-dark-400 dark:text-dark-500 uppercase tracking-wider font-medium">{product.brand || product.category}</p>
          <h3 className="font-medium text-dark-900 dark:text-white text-sm md:text-base line-clamp-1 group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors">{product.name}</h3>
          <div className="flex items-center gap-2">
            <span className="text-sm text-yellow-500">★</span>
            <span className="text-xs text-dark-500 dark:text-dark-400">{product.ratings?.toFixed(1)} ({product.numReviews})</span>
          </div>
          <div className="flex items-center gap-2">
            {product.discountPrice ? (
              <>
                <span className="font-bold text-lg text-dark-900 dark:text-white">{formatPrice(product.discountPrice)}</span>
                <span className="text-sm text-dark-400 dark:text-dark-500 line-through">{formatPrice(product.price)}</span>
              </>
            ) : (
              <span className="font-bold text-lg text-dark-900 dark:text-white">{formatPrice(product.price)}</span>
            )}
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
