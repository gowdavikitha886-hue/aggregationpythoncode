import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { productsAPI, aiAPI } from '../utils/api';
import ProductCard from '../components/common/ProductCard';
import { ProductGridSkeleton } from '../components/common/LoadingScreen';
import { categories as categoriesList, formatPrice } from '../utils/helpers';
import { FiArrowRight, FiStar, FiTruck, FiShield, FiRefreshCw, FiHeadphones } from 'react-icons/fi';

const fadeUp = { initial: { opacity: 0, y: 30 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true }, transition: { duration: 0.6 } };

export default function Home() {
  const [featured, setFeatured] = useState([]);
  const [trending, setTrending] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [featuredRes, trendingRes] = await Promise.all([
          productsAPI.getAll({ featured: true, limit: 8 }),
          aiAPI.getTrending(),
        ]);
        setFeatured(featuredRes.data.products);
        setTrending(trendingRes.data);
      } catch (err) {
        console.error('Failed to load products:', err);
      }
      setLoading(false);
    };
    fetchData();
  }, []);

  return (
    <div>
      <HeroSection />
      <CategoriesSection />
      <FeaturedSection products={featured} loading={loading} />
      <TrendingSection products={trending} loading={loading} />
      <FeaturesSection />
      <NewsletterSection />
    </div>
  );
}

function HeroSection() {
  return (
    <section className="relative min-h-screen flex items-center overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-primary-900 via-dark-900 to-dark-950" />
      <div className="absolute inset-0 bg-grid opacity-20" />
      <div className="absolute top-20 left-10 w-72 h-72 bg-primary-500/20 rounded-full blur-[100px]" />
      <div className="absolute bottom-20 right-10 w-96 h-96 bg-blue-500/10 rounded-full blur-[120px]" />
      <div className="relative max-w-7xl mx-auto px-4 md:px-6 py-20 md:py-32">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <motion.div initial={{ opacity: 0, x: -50 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.8 }}>
            <span className="inline-flex items-center gap-2 px-4 py-2 bg-white/10 backdrop-blur-sm rounded-full text-white/80 text-sm mb-6">
              <span className="w-2 h-2 bg-primary-400 rounded-full animate-pulse" /> AI-Powered Fashion
            </span>
            <h1 className="text-4xl md:text-6xl lg:text-7xl font-display font-bold text-white leading-tight">
              Style Meets{' '}
              <span className="text-gradient">Intelligence</span>
            </h1>
            <p className="mt-6 text-lg text-white/60 max-w-lg leading-relaxed">
              Discover fashion that understands you. AI-powered recommendations, personalized styling, 
              and the latest trends delivered to your doorstep.
            </p>
            <div className="flex flex-wrap gap-4 mt-8">
              <Link to="/shop" className="btn-primary flex items-center gap-2 text-base !px-8 !py-4">
                Shop Now <FiArrowRight />
              </Link>
              <Link to="/shop?category=Women" className="btn-secondary text-base !px-8 !py-4 text-white border border-white/20 hover:bg-white/10">
                Women's Collection
              </Link>
            </div>
            <div className="flex items-center gap-8 mt-10">
              {[{ count: '10K+', label: 'Products' }, { count: '50K+', label: 'Happy Customers' }, { count: '4.8', label: 'Average Rating' }].map((stat) => (
                <div key={stat.label}>
                  <p className="text-2xl font-bold text-white">{stat.count}</p>
                  <p className="text-sm text-white/50">{stat.label}</p>
                </div>
              ))}
            </div>
          </motion.div>
          <motion.div initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.8, delay: 0.2 }} className="relative hidden lg:block">
            <div className="relative aspect-[3/4] rounded-3xl overflow-hidden">
              <img src="https://images.unsplash.com/photo-1581044777550-4c0a0e6b3e9b?w=800" alt="Fashion" className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-dark-900/60 via-transparent to-transparent" />
            </div>
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }} className="absolute -bottom-6 -left-6 glass rounded-2xl p-4 shadow-xl">
              <div className="flex items-center gap-3">
                <div className="flex -space-x-2"><div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary-400 to-primary-600 border-2 border-white" /><div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 border-2 border-white" /><div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-400 to-purple-600 border-2 border-white" /></div>
                <div><p className="text-sm font-semibold text-dark-900 dark:text-white">AI Stylists</p><p className="text-xs text-dark-400">Ready to help</p></div>
              </div>
            </motion.div>
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.8 }} className="absolute -top-4 -right-4 glass rounded-2xl p-4 shadow-xl">
              <div className="flex items-center gap-2"><FiStar className="text-yellow-500 fill-yellow-500" /><span className="font-bold text-dark-900 dark:text-white">4.8</span><span className="text-xs text-dark-400">Rating</span></div>
            </motion.div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

function CategoriesSection() {
  return (
    <section className="py-16 md:py-24 px-4 md:px-6 max-w-7xl mx-auto">
      <motion.div {...fadeUp} className="text-center mb-12">
        <span className="badge-primary mb-4 inline-block">Categories</span>
        <h2 className="section-title">Shop by Category</h2>
        <p className="section-subtitle">Find exactly what you're looking for</p>
      </motion.div>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 md:gap-6">
        {categoriesList.map((cat, i) => (
          <motion.div key={cat.name} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }}>
            <Link to={`/shop?category=${cat.name}`} className="group block relative overflow-hidden rounded-2xl aspect-[4/5]">
              <div className={`absolute inset-0 bg-gradient-to-br ${cat.color} opacity-90 group-hover:opacity-100 transition-opacity duration-300`} />
              <div className="relative h-full flex flex-col items-center justify-center p-6 text-center">
                <span className="text-5xl mb-4 group-hover:scale-110 transition-transform duration-300">{cat.icon}</span>
                <h3 className="text-xl font-bold text-white">{cat.name}</h3>
                <p className="text-sm text-white/70 mt-1">{cat.description}</p>
              </div>
            </Link>
          </motion.div>
        ))}
      </div>
    </section>
  );
}

function FeaturedSection({ products, loading }) {
  return (
    <section className="py-16 md:py-24 px-4 md:px-6 max-w-7xl mx-auto">
      <motion.div {...fadeUp} className="flex items-end justify-between mb-10">
        <div>
          <span className="badge-primary mb-4 inline-block">Featured</span>
          <h2 className="section-title">Featured Products</h2>
          <p className="section-subtitle">Handpicked just for you</p>
        </div>
        <Link to="/shop" className="hidden md:flex items-center gap-2 text-primary-600 dark:text-primary-400 font-medium hover:gap-3 transition-all">
          View All <FiArrowRight />
        </Link>
      </motion.div>
      {loading ? <ProductGridSkeleton /> : (
        <div className="product-grid">
          {products.map((product, i) => (
            <ProductCard key={product._id} product={product} index={i} />
          ))}
        </div>
      )}
      <div className="text-center mt-8 md:hidden">
        <Link to="/shop" className="btn-primary inline-flex items-center gap-2">View All Products <FiArrowRight /></Link>
      </div>
    </section>
  );
}

function TrendingSection({ products, loading }) {
  return (
    <section className="py-16 md:py-24 bg-dark-50 dark:bg-dark-900/50">
      <div className="px-4 md:px-6 max-w-7xl mx-auto">
        <motion.div {...fadeUp} className="flex items-end justify-between mb-10">
          <div>
            <span className="badge-trending mb-4 inline-block">Trending Now</span>
            <h2 className="section-title">Trending Products</h2>
            <p className="section-subtitle">What everyone's talking about</p>
          </div>
        </motion.div>
        {loading ? <ProductGridSkeleton /> : (
          <div className="product-grid">
            {products.map((product, i) => (
              <ProductCard key={product._id} product={product} index={i} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

function FeaturesSection() {
  const features = [
    { icon: FiTruck, title: 'Free Shipping', description: 'On orders above ₹999' },
    { icon: FiShield, title: 'Secure Payment', description: '100% secure transactions' },
    { icon: FiRefreshCw, title: 'Easy Returns', description: '30-day return policy' },
    { icon: FiHeadphones, title: '24/7 Support', description: 'AI-powered assistance' },
  ];

  return (
    <section className="py-16 px-4 md:px-6 max-w-7xl mx-auto">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-8">
        {features.map((feat, i) => (
          <motion.div key={feat.title} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }} className="glass-card p-6 text-center">
            <div className="w-12 h-12 bg-primary-100 dark:bg-primary-900/30 rounded-xl flex items-center justify-center mx-auto mb-4">
              <feat.icon size={24} className="text-primary-600 dark:text-primary-400" />
            </div>
            <h3 className="font-semibold text-dark-900 dark:text-white">{feat.title}</h3>
            <p className="text-sm text-dark-500 dark:text-dark-400 mt-1">{feat.description}</p>
          </motion.div>
        ))}
      </div>
    </section>
  );
}

function NewsletterSection() {
  return (
    <section className="py-16 md:py-24 px-4 md:px-6">
      <motion.div {...fadeUp} className="max-w-3xl mx-auto glass-card p-8 md:p-12 text-center relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-primary-500/10 rounded-full blur-[60px]" />
        <div className="absolute bottom-0 left-0 w-32 h-32 bg-blue-500/10 rounded-full blur-[60px]" />
        <h2 className="text-3xl md:text-4xl font-display font-bold text-dark-900 dark:text-white mb-4">Stay in Style</h2>
        <p className="text-dark-500 dark:text-dark-400 mb-6 max-w-md mx-auto">Subscribe to get exclusive offers, style tips, and early access to new collections.</p>
        <form className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto" onSubmit={(e) => e.preventDefault()}>
          <input type="email" placeholder="Enter your email" className="input-field flex-1" />
          <button type="submit" className="btn-primary whitespace-nowrap">Subscribe</button>
        </form>
      </motion.div>
    </section>
  );
}
