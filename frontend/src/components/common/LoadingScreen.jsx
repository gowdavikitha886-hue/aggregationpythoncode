import React from 'react';
import { motion } from 'framer-motion';

export default function LoadingScreen() {
  return (
    <div className="fixed inset-0 flex items-center justify-center bg-white/80 dark:bg-dark-950/80 backdrop-blur-sm z-50">
      <div className="text-center">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1.5, repeat: Infinity, ease: 'linear' }}
          className="w-12 h-12 border-4 border-primary-200 dark:border-primary-900 border-t-primary-600 rounded-full mx-auto mb-4"
        />
        <p className="text-dark-500 dark:text-dark-400 font-medium">Loading...</p>
      </div>
    </div>
  );
}

export const ProductSkeleton = () => (
  <div className="animate-pulse">
    <div className="bg-dark-100 dark:bg-dark-800 rounded-2xl aspect-[3/4] mb-3" />
    <div className="h-4 bg-dark-100 dark:bg-dark-800 rounded w-3/4 mb-2" />
    <div className="h-4 bg-dark-100 dark:bg-dark-800 rounded w-1/2 mb-2" />
    <div className="h-4 bg-dark-100 dark:bg-dark-800 rounded w-1/4" />
  </div>
);

export const ProductGridSkeleton = ({ count = 8 }) => (
  <div className="product-grid">
    {Array.from({ length: count }).map((_, i) => (
      <ProductSkeleton key={i} />
    ))}
  </div>
);
