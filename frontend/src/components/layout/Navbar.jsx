import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { motion, AnimatePresence } from 'framer-motion';
import { toggleSearch, toggleCart, toggleDarkMode, toggleSidebar, setChatOpen } from '../../redux/slices/uiSlice';
import { logout } from '../../redux/slices/authSlice';
import { selectCartCount } from '../../redux/slices/cartSlice';
import { FiSearch, FiShoppingBag, FiHeart, FiUser, FiSun, FiMoon, FiMenu, FiX, FiLogOut, FiPackage, FiMessageCircle } from 'react-icons/fi';

const navCategories = ['Men', 'Women', 'Kids', 'Shoes', 'Accessories'];

export default function Navbar() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  const darkMode = useSelector((state) => state.ui.darkMode);
  const cartCount = useSelector(selectCartCount);
  const wishlistCount = useSelector((state) => state.wishlist.items.length);
  const [searchQuery, setSearchQuery] = useState('');
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [userMenu, setUserMenu] = useState(false);
  const userMenuRef = useRef(null);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const handleClick = (e) => { if (userMenuRef.current && !userMenuRef.current.contains(e.target)) setUserMenu(false); };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/shop?search=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery('');
      dispatch(toggleSearch());
    }
  };

  const handleLogout = () => {
    dispatch(logout());
    navigate('/');
    setUserMenu(false);
  };

  return (
    <header className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${scrolled ? 'glass shadow-lg' : 'bg-transparent'}`}>
      <div className="max-w-7xl mx-auto px-4 md:px-6">
        <div className="flex items-center justify-between h-16 md:h-20">
          <div className="flex items-center gap-4 md:gap-8">
            <button onClick={() => setMobileMenu(!mobileMenu)} className="lg:hidden p-2 hover:bg-dark-100 dark:hover:bg-dark-800 rounded-xl transition-colors">
              {mobileMenu ? <FiX size={22} /> : <FiMenu size={22} />}
            </button>
            <Link to="/" className="flex items-center gap-2">
              <span className="text-2xl font-display font-bold text-gradient">Vishal Trends</span>
            </Link>
            <nav className="hidden lg:flex items-center gap-1">
              {navCategories.map((cat) => (
                <Link key={cat} to={`/shop?category=${cat}`} className="px-4 py-2 text-sm font-medium text-dark-600 dark:text-dark-300 hover:text-dark-900 dark:hover:text-white hover:bg-dark-50 dark:hover:bg-dark-800 rounded-xl transition-all">
                  {cat}
                </Link>
              ))}
            </nav>
          </div>
          <div className="flex items-center gap-2 md:gap-3">
            <form onSubmit={handleSearch} className="hidden md:flex items-center bg-dark-50 dark:bg-dark-800 border border-dark-200 dark:border-dark-700 rounded-xl px-3 py-2 focus-within:ring-2 focus-within:ring-primary-500/50 focus-within:border-primary-500 transition-all">
              <FiSearch className="text-dark-400 shrink-0" size={18} />
              <input type="text" placeholder="Search..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="bg-transparent border-none outline-none text-sm px-2 w-40 lg:w-56 text-dark-900 dark:text-white placeholder:text-dark-400" />
            </form>
            <button onClick={() => dispatch(toggleDarkMode())} className="p-2.5 hover:bg-dark-100 dark:hover:bg-dark-800 rounded-xl transition-colors text-dark-600 dark:text-dark-300">
              {darkMode ? <FiSun size={18} /> : <FiMoon size={18} />}
            </button>
            <Link to="/wishlist" className="relative p-2.5 hover:bg-dark-100 dark:hover:bg-dark-800 rounded-xl transition-colors text-dark-600 dark:text-dark-300 hidden md:block">
              <FiHeart size={18} />
              {wishlistCount > 0 && <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">{wishlistCount}</span>}
            </Link>
            <button onClick={() => dispatch(toggleCart())} className="relative p-2.5 hover:bg-dark-100 dark:hover:bg-dark-800 rounded-xl transition-colors text-dark-600 dark:text-dark-300">
              <FiShoppingBag size={18} />
              {cartCount > 0 && <span className="absolute -top-1 -right-1 w-4 h-4 bg-primary-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">{cartCount}</span>}
            </button>
            {user ? (
              <div className="relative" ref={userMenuRef}>
                <button onClick={() => setUserMenu(!userMenu)} className="p-2.5 hover:bg-dark-100 dark:hover:bg-dark-800 rounded-xl transition-colors text-dark-600 dark:text-dark-300">
                  <FiUser size={18} />
                </button>
                <AnimatePresence>
                  {userMenu && (
                    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10 }} className="absolute right-0 top-12 w-56 glass rounded-2xl shadow-xl border border-dark-100 dark:border-dark-700 p-2">
                      <div className="px-4 py-3 border-b border-dark-100 dark:border-dark-700">
                        <p className="font-semibold text-dark-900 dark:text-white text-sm">{user.name}</p>
                        <p className="text-xs text-dark-400">{user.email}</p>
                      </div>
                      {user.role === 'admin' && (
                        <Link to="/admin" onClick={() => setUserMenu(false)} className="flex items-center gap-3 px-4 py-2.5 text-sm text-dark-600 dark:text-dark-300 hover:bg-dark-50 dark:hover:bg-dark-800 rounded-xl transition-colors">
                          <FiPackage size={16} /> Admin Dashboard
                        </Link>
                      )}
                      <Link to="/profile" onClick={() => setUserMenu(false)} className="flex items-center gap-3 px-4 py-2.5 text-sm text-dark-600 dark:text-dark-300 hover:bg-dark-50 dark:hover:bg-dark-800 rounded-xl transition-colors">
                        <FiUser size={16} /> My Profile
                      </Link>
                      <Link to="/orders" onClick={() => setUserMenu(false)} className="flex items-center gap-3 px-4 py-2.5 text-sm text-dark-600 dark:text-dark-300 hover:bg-dark-50 dark:hover:bg-dark-800 rounded-xl transition-colors">
                        <FiPackage size={16} /> My Orders
                      </Link>
                      <Link to="/wishlist" onClick={() => setUserMenu(false)} className="flex items-center gap-3 px-4 py-2.5 text-sm text-dark-600 dark:text-dark-300 hover:bg-dark-50 dark:hover:bg-dark-800 rounded-xl transition-colors">
                        <FiHeart size={16} /> Wishlist
                      </Link>
                      <button onClick={() => { dispatch(setChatOpen(true)); setUserMenu(false); }} className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-dark-600 dark:text-dark-300 hover:bg-dark-50 dark:hover:bg-dark-800 rounded-xl transition-colors">
                        <FiMessageCircle size={16} /> AI Chat Support
                      </button>
                      <div className="border-t border-dark-100 dark:border-dark-700 mt-1 pt-1">
                        <button onClick={handleLogout} className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-xl transition-colors">
                          <FiLogOut size={16} /> Sign Out
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <Link to="/login" className="btn-primary text-sm !px-4 !py-2 hidden md:block">Sign In</Link>
            )}
          </div>
        </div>
      </div>

      <AnimatePresence>
        {mobileMenu && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="lg:hidden glass border-t border-dark-100 dark:border-dark-700 overflow-hidden">
            <div className="px-4 py-4 space-y-1">
              <form onSubmit={handleSearch} className="flex items-center bg-dark-50 dark:bg-dark-800 border border-dark-200 dark:border-dark-700 rounded-xl px-3 py-2.5 mb-3">
                <FiSearch className="text-dark-400 shrink-0" size={18} />
                <input type="text" placeholder="Search products..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="bg-transparent border-none outline-none text-sm px-2 w-full text-dark-900 dark:text-white placeholder:text-dark-400" />
              </form>
              {navCategories.map((cat) => (
                <Link key={cat} to={`/shop?category=${cat}`} onClick={() => setMobileMenu(false)} className="block px-4 py-3 text-sm font-medium text-dark-600 dark:text-dark-300 hover:bg-dark-50 dark:hover:bg-dark-800 rounded-xl transition-all">
                  {cat}
                </Link>
              ))}
              <div className="border-t border-dark-100 dark:border-dark-700 pt-3 mt-3">
                {!user && (
                  <Link to="/login" onClick={() => setMobileMenu(false)} className="block px-4 py-3 text-sm font-medium text-primary-600 hover:bg-primary-50 dark:hover:bg-primary-900/20 rounded-xl transition-all">
                    Sign In / Register
                  </Link>
                )}
                {user && (
                  <>
                    <Link to="/profile" onClick={() => setMobileMenu(false)} className="block px-4 py-3 text-sm font-medium text-dark-600 dark:text-dark-300 hover:bg-dark-50 dark:hover:bg-dark-800 rounded-xl transition-all">
                      My Profile
                    </Link>
                    <Link to="/orders" onClick={() => setMobileMenu(false)} className="block px-4 py-3 text-sm font-medium text-dark-600 dark:text-dark-300 hover:bg-dark-50 dark:hover:bg-dark-800 rounded-xl transition-all">
                      My Orders
                    </Link>
                    <button onClick={() => { dispatch(setChatOpen(true)); setMobileMenu(false); }} className="w-full text-left px-4 py-3 text-sm font-medium text-dark-600 dark:text-dark-300 hover:bg-dark-50 dark:hover:bg-dark-800 rounded-xl transition-all">
                      AI Chat Support
                    </button>
                  </>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
