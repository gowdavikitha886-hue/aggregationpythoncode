import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { motion, AnimatePresence } from 'framer-motion';
import { productsAPI } from '../utils/api';
import { formatPrice, getImageUrl } from '../utils/helpers';
import toast from 'react-hot-toast';
import { FiPackage, FiShoppingBag, FiPercent, FiPlus, FiEdit2, FiTrash2, FiX, FiUpload, FiImage, FiCheck } from 'react-icons/fi';
import axios from 'axios';

const defaultForm = { name: '', description: '', price: '', discountPrice: '', category: 'Men', brand: '', stock: '', sizes: '', colors: '', tags: '', material: '', careInstructions: '' };

export default function AdminDashboard() {
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  const [tab, setTab] = useState('products');
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editProduct, setEditProduct] = useState(null);
  const [productForm, setProductForm] = useState(defaultForm);
  const [images, setImages] = useState([]);
  const [imagePreviews, setImagePreviews] = useState([]);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (!user || user.role !== 'admin') { navigate('/'); return; }
    fetchProducts();
  }, [user, navigate]);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const res = await productsAPI.getAll({ limit: 100 });
      setProducts(res.data.products);
    } catch (err) { toast.error('Failed to fetch products'); }
    setLoading(false);
  };

  const handleImageSelect = (e) => {
    const files = Array.from(e.target.files);
    if (files.length + images.length > 6) {
      toast.error('Maximum 6 images allowed');
      return;
    }
    const newImages = [...images, ...files];
    setImages(newImages);
    const previews = newImages.map((f) => URL.createObjectURL(f));
    setImagePreviews(previews);
  };

  const removeImage = (index) => {
    const newImages = images.filter((_, i) => i !== index);
    const newPreviews = imagePreviews.filter((_, i) => i !== index);
    setImages(newImages);
    setImagePreviews(newPreviews);
  };

  const handleDeleteProduct = async (id) => {
    if (!window.confirm('Delete this product permanently?')) return;
    try {
      await axios.delete(`/api/products/${id}`, { headers: { Authorization: `Bearer ${user.token}` } });
      toast.success('Product deleted');
      fetchProducts();
    } catch (err) { toast.error('Delete failed'); }
  };

  const handleProductSubmit = async (e) => {
    e.preventDefault();
    setUploading(true);
    try {
      let imageUrls = [];
      if (images.length > 0) {
        const formData = new FormData();
        images.forEach((img) => formData.append('images', img));
        const uploadRes = await axios.post('/api/upload', formData, {
          headers: { Authorization: `Bearer ${user.token}`, 'Content-Type': 'multipart/form-data' },
        });
        imageUrls = uploadRes.data.images;
      } else if (productForm.images) {
        imageUrls = productForm.images.split(',').map((s) => s.trim()).filter(Boolean);
      }

      const productData = {
        name: productForm.name,
        description: productForm.description,
        price: Number(productForm.price),
        discountPrice: Number(productForm.discountPrice) || undefined,
        category: productForm.category,
        brand: productForm.brand,
        stock: Number(productForm.stock),
        sizes: productForm.sizes.split(',').map((s) => s.trim()).filter(Boolean),
        colors: productForm.colors ? productForm.colors.split(',').map((c) => ({ name: c.trim(), hex: '#000000' })) : [],
        tags: productForm.tags.split(',').map((t) => t.trim()).filter(Boolean),
        material: productForm.material,
        careInstructions: productForm.careInstructions,
        images: imageUrls,
      };

      if (editProduct) {
        await axios.put(`/api/products/${editProduct._id}`, productData, { headers: { Authorization: `Bearer ${user.token}` } });
        toast.success('Product updated!');
      } else {
        await axios.post('/api/products', productData, { headers: { Authorization: `Bearer ${user.token}` } });
        toast.success('Product listed for sale!');
      }

      closeModal();
      fetchProducts();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save product');
    }
    setUploading(false);
  };

  const openAddModal = () => {
    setEditProduct(null);
    setProductForm(defaultForm);
    setImages([]);
    setImagePreviews([]);
    setShowModal(true);
  };

  const openEditModal = (product) => {
    setEditProduct(product);
    setProductForm({
      name: product.name, description: product.description, price: String(product.price),
      discountPrice: String(product.discountPrice || ''),
      category: product.category, brand: product.brand || '', stock: String(product.stock),
      sizes: product.sizes?.join(', ') || '', colors: product.colors?.map((c) => c.name).join(', ') || '',
      images: product.images?.join(', ') || '', tags: product.tags?.join(', ') || '',
      material: product.material || '', careInstructions: product.careInstructions || '',
    });
    setImages([]);
    setImagePreviews(product.images?.slice(0, 6).map((url) => getImageUrl(url)) || []);
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditProduct(null);
    setProductForm(defaultForm);
    setImages([]);
    setImagePreviews([]);
  };

  const stockColor = (stock) => stock > 10 ? 'text-green-600 dark:text-green-400' : stock > 0 ? 'text-yellow-600 dark:text-yellow-400' : 'text-red-600 dark:text-red-400';

  return (
    <div className="pt-20 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 md:px-6 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl md:text-3xl font-display font-bold text-dark-900 dark:text-white">Seller Dashboard</h1>
            <p className="text-dark-400 text-sm mt-1">Manage your products and orders</p>
          </div>
          <button onClick={openAddModal} className="btn-primary flex items-center gap-2 !py-2.5 text-sm">
            <FiPlus size={16} /> Add Product
          </button>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {[
            { label: 'Total Products', value: products.length, icon: FiShoppingBag, color: 'text-primary-500 bg-primary-50 dark:bg-primary-900/20' },
            { label: 'In Stock', value: products.filter((p) => p.stock > 0).length, icon: FiCheck, color: 'text-green-500 bg-green-50 dark:bg-green-900/20' },
            { label: 'Out of Stock', value: products.filter((p) => p.stock === 0).length, icon: FiX, color: 'text-red-500 bg-red-50 dark:bg-red-900/20' },
            { label: 'Categories', value: [...new Set(products.map((p) => p.category))].length, icon: FiPackage, color: 'text-purple-500 bg-purple-50 dark:bg-purple-900/20' },
          ].map((stat) => (
            <div key={stat.label} className="glass-card p-4">
              <div className="flex items-center justify-between">
                <div><p className="text-2xl font-bold text-dark-900 dark:text-white">{stat.value}</p><p className="text-xs text-dark-400 mt-1">{stat.label}</p></div>
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${stat.color}`}><stat.icon size={20} /></div>
              </div>
            </div>
          ))}
        </div>

        {loading ? (
          <div className="flex justify-center py-20"><div className="w-10 h-10 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin" /></div>
        ) : products.length === 0 ? (
          <div className="glass-card p-16 text-center">
            <FiShoppingBag size={48} className="mx-auto text-dark-300 dark:text-dark-600 mb-4" />
            <h2 className="text-xl font-semibold text-dark-900 dark:text-white mb-2">No products yet</h2>
            <p className="text-dark-400 mb-6">Start selling by adding your first product</p>
            <button onClick={openAddModal} className="btn-primary">Add Your First Product</button>
          </div>
        ) : (
          <div className="glass-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-dark-100 dark:border-dark-800 bg-dark-50 dark:bg-dark-800/50">
                    <th className="text-left p-4 font-medium text-dark-400">Product</th>
                    <th className="text-left p-4 font-medium text-dark-400">Category</th>
                    <th className="text-left p-4 font-medium text-dark-400">Price</th>
                    <th className="text-left p-4 font-medium text-dark-400">Stock</th>
                    <th className="text-left p-4 font-medium text-dark-400 hidden md:table-cell">Sold</th>
                    <th className="text-right p-4 font-medium text-dark-400">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map((product) => (
                    <tr key={product._id} className="border-b border-dark-100 dark:border-dark-800 hover:bg-dark-50 dark:hover:bg-dark-800/50 transition-colors">
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <img src={getImageUrl(product.images?.[0])} alt="" className="w-12 h-14 object-cover rounded-lg" />
                          <div>
                            <p className="font-medium text-dark-900 dark:text-white line-clamp-1">{product.name}</p>
                            <p className="text-xs text-dark-400">{product.brand || 'No brand'}</p>
                          </div>
                        </div>
                      </td>
                      <td className="p-4"><span className="badge-primary text-xs">{product.category}</span></td>
                      <td className="p-4">
                        <p className="font-medium text-dark-900 dark:text-white">{formatPrice(product.discountPrice || product.price)}</p>
                        {product.discountPrice && <p className="text-xs text-dark-400 line-through">{formatPrice(product.price)}</p>}
                      </td>
                      <td className="p-4"><span className={`font-medium ${stockColor(product.stock)}`}>{product.stock}</span></td>
                      <td className="p-4 hidden md:table-cell text-dark-500">{product.sold || 0}</td>
                      <td className="p-4 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <button onClick={() => openEditModal(product)} className="p-2 text-primary-600 hover:bg-primary-50 dark:hover:bg-primary-900/20 rounded-lg transition-colors" title="Edit"><FiEdit2 size={16} /></button>
                          <button onClick={() => handleDeleteProduct(product._id)} className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors" title="Delete"><FiTrash2 size={16} /></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        <AnimatePresence>
          {showModal && (
            <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-start justify-center p-4 pt-16 overflow-y-auto" onClick={closeModal}>
              <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="w-full max-w-3xl glass rounded-2xl p-6 md:p-8" onClick={(e) => e.stopPropagation()}>
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h2 className="text-xl font-semibold text-dark-900 dark:text-white">{editProduct ? 'Edit Product' : 'Add New Product'}</h2>
                    <p className="text-sm text-dark-400 mt-1">{editProduct ? 'Update your product details' : 'List a new product for sale'}</p>
                  </div>
                  <button onClick={closeModal} className="p-2 hover:bg-dark-100 dark:hover:bg-dark-800 rounded-xl transition-colors"><FiX size={20} /></button>
                </div>
                <form onSubmit={handleProductSubmit} className="space-y-6">
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div className="sm:col-span-2">
                      <label className="text-sm font-medium text-dark-700 dark:text-dark-200 block mb-1">Product Name *</label>
                      <input type="text" value={productForm.name} onChange={(e) => setProductForm((f) => ({ ...f, name: e.target.value }))} className="input-field" placeholder="e.g. Classic Cotton T-Shirt" required />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="text-sm font-medium text-dark-700 dark:text-dark-200 block mb-1">Description *</label>
                      <textarea value={productForm.description} onChange={(e) => setProductForm((f) => ({ ...f, description: e.target.value }))} className="input-field" rows={3} placeholder="Describe your product..." required />
                    </div>
                    <div>
                      <label className="text-sm font-medium text-dark-700 dark:text-dark-200 block mb-1">Price (₹) *</label>
                      <input type="number" value={productForm.price} onChange={(e) => setProductForm((f) => ({ ...f, price: e.target.value }))} className="input-field" placeholder="999" min="0" required />
                    </div>
                    <div>
                      <label className="text-sm font-medium text-dark-700 dark:text-dark-200 block mb-1">Discount Price (₹)</label>
                      <input type="number" value={productForm.discountPrice} onChange={(e) => setProductForm((f) => ({ ...f, discountPrice: e.target.value }))} className="input-field" placeholder="699" min="0" />
                    </div>
                    <div>
                      <label className="text-sm font-medium text-dark-700 dark:text-dark-200 block mb-1">Category *</label>
                      <select value={productForm.category} onChange={(e) => setProductForm((f) => ({ ...f, category: e.target.value }))} className="input-field">
                        {['Men', 'Women', 'Kids', 'Shoes', 'Accessories'].map((c) => (<option key={c}>{c}</option>))}
                      </select>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-dark-700 dark:text-dark-200 block mb-1">Brand</label>
                      <input type="text" value={productForm.brand} onChange={(e) => setProductForm((f) => ({ ...f, brand: e.target.value }))} className="input-field" placeholder="Your brand name" />
                    </div>
                    <div>
                      <label className="text-sm font-medium text-dark-700 dark:text-dark-200 block mb-1">Stock Quantity *</label>
                      <input type="number" value={productForm.stock} onChange={(e) => setProductForm((f) => ({ ...f, stock: e.target.value }))} className="input-field" placeholder="100" min="0" required />
                    </div>
                    <div>
                      <label className="text-sm font-medium text-dark-700 dark:text-dark-200 block mb-1">Sizes (comma separated)</label>
                      <input type="text" value={productForm.sizes} onChange={(e) => setProductForm((f) => ({ ...f, sizes: e.target.value }))} className="input-field" placeholder="S, M, L, XL" />
                    </div>
                    <div>
                      <label className="text-sm font-medium text-dark-700 dark:text-dark-200 block mb-1">Colors (comma separated)</label>
                      <input type="text" value={productForm.colors} onChange={(e) => setProductForm((f) => ({ ...f, colors: e.target.value }))} className="input-field" placeholder="Black, White, Blue" />
                    </div>
                    <div>
                      <label className="text-sm font-medium text-dark-700 dark:text-dark-200 block mb-1">Material</label>
                      <input type="text" value={productForm.material} onChange={(e) => setProductForm((f) => ({ ...f, material: e.target.value }))} className="input-field" placeholder="100% Cotton" />
                    </div>
                    <div>
                      <label className="text-sm font-medium text-dark-700 dark:text-dark-200 block mb-1">Care Instructions</label>
                      <input type="text" value={productForm.careInstructions} onChange={(e) => setProductForm((f) => ({ ...f, careInstructions: e.target.value }))} className="input-field" placeholder="Machine wash cold" />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="text-sm font-medium text-dark-700 dark:text-dark-200 block mb-1">Tags (comma separated)</label>
                      <input type="text" value={productForm.tags} onChange={(e) => setProductForm((f) => ({ ...f, tags: e.target.value }))} className="input-field" placeholder="casual, summer, cotton" />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="text-sm font-medium text-dark-700 dark:text-dark-200 block mb-2">Product Images</label>
                      <div className="flex flex-wrap gap-3 mb-3">
                        {imagePreviews.map((preview, i) => (
                          <div key={i} className="relative w-20 h-20 rounded-xl overflow-hidden border border-dark-200 dark:border-dark-700 group">
                            <img src={preview} alt="" className="w-full h-full object-cover" />
                            <button type="button" onClick={() => removeImage(i)} className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                              <FiX size={16} className="text-white" />
                            </button>
                          </div>
                        ))}
                        {imagePreviews.length < 6 && (
                          <button type="button" onClick={() => fileInputRef.current?.click()} className="w-20 h-20 rounded-xl border-2 border-dashed border-dark-300 dark:border-dark-600 flex items-center justify-center hover:border-primary-500 dark:hover:border-primary-500 transition-colors bg-dark-50 dark:bg-dark-800">
                            <FiUpload size={20} className="text-dark-400" />
                          </button>
                        )}
                      </div>
                      <input ref={fileInputRef} type="file" accept="image/*" multiple onChange={handleImageSelect} className="hidden" />
                      <p className="text-xs text-dark-400">Upload up to 6 images. First image is the cover. Supported: JPG, PNG, WebP</p>
                    </div>
                  </div>
                  <div className="flex gap-3 pt-2">
                    <button type="submit" disabled={uploading} className="btn-primary flex-1 flex items-center justify-center gap-2">
                      {uploading ? (
                        <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Uploading...</>
                      ) : editProduct ? (
                        <><FiCheck size={18} /> Update Product</>
                      ) : (
                        <><FiPlus size={18} /> List Product for Sale</>
                      )}
                    </button>
                    <button type="button" onClick={closeModal} className="btn-secondary flex-1">Cancel</button>
                  </div>
                </form>
              </motion.div>
            </div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
