import React from 'react';
import { Link } from 'react-router-dom';
import { FiInstagram, FiTwitter, FiFacebook, FiYoutube, FiMail, FiMapPin, FiPhone } from 'react-icons/fi';

export default function Footer() {
  return (
    <footer className="bg-dark-900 dark:bg-dark-950 text-dark-300 border-t border-dark-800">
      <div className="max-w-7xl mx-auto px-4 md:px-6 py-12 md:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8 lg:gap-12">
          <div className="lg:col-span-2">
            <Link to="/" className="text-2xl font-display font-bold text-white">Vishal Trends</Link>
            <p className="mt-3 text-dark-400 text-sm leading-relaxed max-w-sm">
              Your trusted fashion destination. Quality clothing and accessories at the best prices.
            </p>
            <div className="flex items-center gap-3 mt-6">
              {[FiInstagram, FiTwitter, FiFacebook, FiYoutube].map((Icon, i) => (
                <a key={i} href="#" className="w-10 h-10 flex items-center justify-center rounded-xl bg-dark-800 hover:bg-primary-600 text-dark-400 hover:text-white transition-all duration-300">
                  <Icon size={18} />
                </a>
              ))}
            </div>
          </div>
          <div>
            <h4 className="text-white font-semibold mb-4">Shop</h4>
            <ul className="space-y-3">
              {['Men', 'Women', 'Kids', 'Shoes', 'Accessories'].map((cat) => (
                <li key={cat}><Link to={`/shop?category=${cat}`} className="text-sm text-dark-400 hover:text-white transition-colors">{cat}</Link></li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="text-white font-semibold mb-4">Support</h4>
            <ul className="space-y-3">
              {[['Contact Us', '#'], ['FAQs', '#'], ['Shipping Info', '#'], ['Returns', '#'], ['Size Guide', '#']].map(([label, href]) => (
                <li key={label}><Link to={href} className="text-sm text-dark-400 hover:text-white transition-colors">{label}</Link></li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="text-white font-semibold mb-4">Contact</h4>
            <ul className="space-y-3">
              <li className="flex items-start gap-3 text-sm text-dark-400"><FiMapPin className="mt-0.5 shrink-0" size={16} /> Balaji Layout, Hongasandhra, Bommanahalli, Bangalore - 64</li>
              <li className="flex items-center gap-3 text-sm text-dark-400"><FiPhone size={16} /> +91 9686811302</li>
              <li className="flex items-center gap-3 text-sm text-dark-400"><FiMail size={16} /> xxyz33623@gmail.com</li>
            </ul>
          </div>
        </div>
        <div className="border-t border-dark-800 mt-10 pt-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-sm text-dark-500">&copy; {new Date().getFullYear()} StyleCart. All rights reserved.</p>
          <div className="flex items-center gap-6 text-sm text-dark-500">
            <Link to="#" className="hover:text-dark-300 transition-colors">Privacy Policy</Link>
            <Link to="#" className="hover:text-dark-300 transition-colors">Terms of Service</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
