import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { motion } from 'framer-motion';
import { productsAPI, usersAPI } from '../utils/api';
import { addToCart } from '../redux/slices/cartSlice';
import { toggleWishlist } from '../redux/slices/wishlistSlice';
import ProductCard from '../components/common/ProductCard';
import { formatPrice, getImageUrl, generateStars, getWhatsAppLink, generateProductWhatsAppMsg } from '../utils/helpers';
import toast from 'react-hot-toast';
import { FiHeart, FiShare2, FiMinus, FiPlus, FiStar, FiCheck, FiTruck, FiShield, FiRefreshCw, FiMessageCircle } from 'react-icons/fi';

export default function ProductDetails() {
  const { slug } = useParams();
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedColor, setSelectedColor] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [reviewForm, setReviewForm] = useState({ rating: 5, comment: '' });
  const wishlist = useSelector((state) => state.wishlist.items);
  const isWishlisted = product ? wishlist.some(item => (item._id || item) === product._id) : false;

  useEffect(() => {
    window.scrollTo(0, 0);
    setLoading(true);
    productsAPI.getBySlug(slug).then((res) => {
      setProduct(res.data);
      setSelectedImage(0);
      setSelectedSize(res.data.sizes?.[0] || '');
      setSelectedColor(res.data.colors?.[0]?.name || '');
      setQuantity(1);
      return productsAPI.getRelated(res.data._id);
    }).then((res) => setRelated(res.data)).catch(console.error).finally(() => setLoading(false));
  }, [slug]);

  const handleAddToCart = () => {
    if (!selectedSize && product.sizes?.length > 0) { toast.error('Please select a size'); return; }
    dispatch(addToCart({ ...product, size: selectedSize, color: selectedColor, quantity }));
    toast.success('Added to cart!');
  };

  const handleToggleWishlist = () => {
    if (!user) { toast.error('Please login to use wishlist'); return; }
    dispatch(toggleWishlist(product));
    usersAPI.toggleWishlist(product._id);
    toast.success(isWishlisted ? 'Removed from wishlist' : 'Added to wishlist!');
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    try {
      await productsAPI.createReview(product._id, reviewForm);
      const res = await productsAPI.getBySlug(slug);
      setProduct(res.data);
      setReviewForm({ rating: 5, comment: '' });
      toast.success('Review submitted!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit review');
    }
  };

  if (loading) return <div className="pt-20 min-h-screen flex items-center justify-center"><div className="w-12 h-12 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin" /></div>;
  if (!product) return <div className="pt-20 min-h-screen flex items-center justify-center"><p className="text-dark-400">Product not found</p></div>;

  const discountPercent = product.discountPrice ? Math.round(((product.price - product.discountPrice) / product.price) * 100) : 0;

  return (
    <div className="pt-20 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 md:px-6 py-8">
        <nav className="flex items-center gap-2 text-sm text-dark-400 mb-8">
          <Link to="/" className="hover:text-primary-600">Home</Link>
          <span>/</span>
          <Link to={`/shop?category=${product.category}`} className="hover:text-primary-600">{product.category}</Link>
          <span>/</span>
          <span className="text-dark-600 dark:text-dark-300">{product.name}</span>
        </nav>
        <div className="grid lg:grid-cols-2 gap-8 lg:gap-12">
          <div>
            <div className="relative aspect-[4/5] rounded-2xl overflow-hidden bg-dark-50 dark:bg-dark-800 mb-4">
              <img src={getImageUrl(product.images?.[selectedImage])} alt={product.name} className="w-full h-full object-cover" />
              <div className="absolute top-4 left-4 flex flex-col gap-2">
                {discountPercent > 0 && <span className="badge-discount">{discountPercent}% OFF</span>}
                {product.isNewArrival && <span className="badge-new">New Arrival</span>}
                {product.isTrending && <span className="badge-trending">Trending</span>}
              </div>
            </div>
            {product.images?.length > 1 && (
              <div className="flex gap-3 overflow-x-auto no-scrollbar">
                {product.images.map((img, i) => (
                  <button key={i} onClick={() => setSelectedImage(i)} className={`w-20 h-20 rounded-xl overflow-hidden shrink-0 border-2 transition-all ${selectedImage === i ? 'border-primary-500 shadow-md' : 'border-transparent opacity-70 hover:opacity-100'}`}>
                    <img src={getImageUrl(img)} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>
          <div>
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
              <p className="text-sm text-primary-600 dark:text-primary-400 font-medium uppercase tracking-wider">{product.brand}</p>
              <h1 className="text-2xl md:text-3xl font-display font-bold text-dark-900 dark:text-white mt-1">{product.name}</h1>
              <div className="flex items-center gap-3 mt-3">
                <div className="flex items-center gap-1">
                  {generateStars(product.ratings).map((star, i) => (
                    <FiStar key={i} size={16} className={star === 'empty' ? 'text-dark-300 dark:text-dark-600' : 'text-yellow-500 fill-yellow-500'} />
                  ))}
                </div>
                <span className="text-sm text-dark-400">{product.ratings?.toFixed(1)} ({product.numReviews} reviews)</span>
              </div>
              <div className="flex items-baseline gap-3 mt-4">
                <span className="text-3xl font-bold text-dark-900 dark:text-white">{formatPrice(product.discountPrice || product.price)}</span>
                {product.discountPrice && <span className="text-lg text-dark-400 line-through">{formatPrice(product.price)}</span>}
                {discountPercent > 0 && <span className="badge-discount">Save {discountPercent}%</span>}
              </div>
              <p className="text-dark-600 dark:text-dark-300 mt-6 leading-relaxed">{product.description}</p>
              <div className="border-t border-dark-100 dark:border-dark-800 mt-6 pt-6 space-y-4">
                {product.sizes?.length > 0 && (
                  <div>
                    <h3 className="text-sm font-medium text-dark-700 dark:text-dark-200 mb-2">Size</h3>
                    <div className="flex flex-wrap gap-2">
                      {product.sizes.map((size) => (
                        <button key={size} onClick={() => setSelectedSize(size)} className={`px-4 py-2.5 rounded-xl text-sm font-medium border transition-all ${selectedSize === size ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300' : 'border-dark-200 dark:border-dark-700 text-dark-600 dark:text-dark-300 hover:border-dark-400 dark:hover:border-dark-500'}`}>
                          {size}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
                {product.colors?.length > 0 && (
                  <div>
                    <h3 className="text-sm font-medium text-dark-700 dark:text-dark-200 mb-2">Color: <span className="text-dark-500">{selectedColor}</span></h3>
                    <div className="flex flex-wrap gap-2">
                      {product.colors.map((color) => (
                        <button key={color.name} onClick={() => setSelectedColor(color.name)} className={`w-10 h-10 rounded-xl border-2 transition-all ${selectedColor === color.name ? 'border-primary-500 shadow-md scale-110' : 'border-dark-200 dark:border-dark-700'}`} style={{ backgroundColor: color.hex }} title={color.name} />
                      ))}
                    </div>
                  </div>
                )}
                <div className="flex items-center gap-4">
                  <div className="flex items-center border border-dark-200 dark:border-dark-700 rounded-xl overflow-hidden">
                    <button onClick={() => quantity > 1 && setQuantity(q => q - 1)} className="px-4 py-2.5 hover:bg-dark-50 dark:hover:bg-dark-800 transition-colors text-dark-600 dark:text-dark-300"><FiMinus size={16} /></button>
                    <span className="px-6 py-2.5 font-medium border-x border-dark-200 dark:border-dark-700 text-dark-900 dark:text-white">{quantity}</span>
                    <button onClick={() => setQuantity(q => q + 1)} className="px-4 py-2.5 hover:bg-dark-50 dark:hover:bg-dark-800 transition-colors text-dark-600 dark:text-dark-300"><FiPlus size={16} /></button>
                  </div>
                </div>
                <div className="flex gap-3 pt-2">
                  <button onClick={handleAddToCart} className="btn-primary flex-1 flex items-center justify-center gap-2 text-base !py-3.5">
                    Add to Cart
                  </button>
                  <button onClick={handleToggleWishlist} className={`p-3.5 rounded-xl border transition-all ${isWishlisted ? 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800 text-red-500' : 'border-dark-200 dark:border-dark-700 text-dark-600 dark:text-dark-300 hover:bg-dark-50 dark:hover:bg-dark-800'}`}>
                    <FiHeart size={20} className={isWishlisted ? 'fill-current' : ''} />
                  </button>
                  <a
                    href={getWhatsAppLink(generateProductWhatsAppMsg(product, quantity, selectedSize, selectedColor))}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-3.5 rounded-xl border border-green-500 text-green-600 bg-green-50 dark:bg-green-900/20 dark:text-green-400 hover:bg-green-100 dark:hover:bg-green-900/40 transition-all"
                    title="Order via WhatsApp"
                  >
                    <FiMessageCircle size={20} />
                  </a>
                </div>
                <div className="grid grid-cols-3 gap-4 pt-4 border-t border-dark-100 dark:border-dark-800">
                  <div className="text-center p-3 rounded-xl bg-dark-50 dark:bg-dark-800"><FiTruck size={20} className="mx-auto text-primary-500 mb-1" /><p className="text-xs text-dark-500">Free Shipping</p></div>
                  <div className="text-center p-3 rounded-xl bg-dark-50 dark:bg-dark-800"><FiShield size={20} className="mx-auto text-primary-500 mb-1" /><p className="text-xs text-dark-500">Secure Payment</p></div>
                  <div className="text-center p-3 rounded-xl bg-dark-50 dark:bg-dark-800"><FiRefreshCw size={20} className="mx-auto text-primary-500 mb-1" /><p className="text-xs text-dark-500">30-Day Returns</p></div>
                </div>
                {product.material && (
                  <div className="text-sm text-dark-500 dark:text-dark-400 space-y-1">
                    <p><span className="font-medium text-dark-700 dark:text-dark-200">Material:</span> {product.material}</p>
                    {product.careInstructions && <p><span className="font-medium text-dark-700 dark:text-dark-200">Care:</span> {product.careInstructions}</p>}
                    <p><span className="font-medium text-dark-700 dark:text-dark-200">Stock:</span> {product.stock > 0 ? `${product.stock} units` : 'Out of stock'}</p>
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        </div>

        <div className="mt-16">
          <h2 className="text-2xl font-display font-bold text-dark-900 dark:text-white mb-6">Reviews ({product.reviews?.length})</h2>
          <div className="grid lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-4">
              {product.reviews?.length === 0 ? (
                <p className="text-dark-400">No reviews yet. Be the first to review!</p>
              ) : (
                product.reviews?.map((review, i) => (
                  <div key={i} className="p-4 glass rounded-xl">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-primary-100 dark:bg-primary-900/40 flex items-center justify-center text-primary-700 dark:text-primary-300 font-medium text-sm">
                          {review.name.charAt(0)}
                        </div>
                        <div>
                          <p className="font-medium text-sm text-dark-900 dark:text-white">{review.name}</p>
                          <p className="text-xs text-dark-400">{new Date(review.createdAt).toLocaleDateString()}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-0.5">
                        {generateStars(review.rating).map((star, si) => (
                          <FiStar key={si} size={14} className={star === 'empty' ? 'text-dark-300 dark:text-dark-600' : 'text-yellow-500 fill-yellow-500'} />
                        ))}
                      </div>
                    </div>
                    <p className="text-sm text-dark-600 dark:text-dark-300">{review.comment}</p>
                  </div>
                ))
              )}
            </div>
            {user && (
              <div className="glass-card p-6 h-fit">
                <h3 className="font-semibold text-dark-900 dark:text-white mb-4">Write a Review</h3>
                <form onSubmit={handleReviewSubmit} className="space-y-4">
                  <div>
                    <label className="text-sm text-dark-500 dark:text-dark-400 block mb-2">Rating</label>
                    <div className="flex gap-1">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button key={star} type="button" onClick={() => setReviewForm(f => ({ ...f, rating: star }))}>
                          <FiStar size={24} className={star <= reviewForm.rating ? 'text-yellow-500 fill-yellow-500' : 'text-dark-300 dark:text-dark-600'} />
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label className="text-sm text-dark-500 dark:text-dark-400 block mb-2">Comment</label>
                    <textarea value={reviewForm.comment} onChange={(e) => setReviewForm(f => ({ ...f, comment: e.target.value }))} rows={3} className="input-field" placeholder="Share your thoughts..." required />
                  </div>
                  <button type="submit" className="btn-primary w-full">Submit Review</button>
                </form>
              </div>
            )}
          </div>
        </div>

        {related.length > 0 && (
          <div className="mt-16">
            <h2 className="text-2xl font-display font-bold text-dark-900 dark:text-white mb-6">You May Also Like</h2>
            <div className="product-grid">
              {related.map((product, i) => (
                <ProductCard key={product._id} product={product} index={i} />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
