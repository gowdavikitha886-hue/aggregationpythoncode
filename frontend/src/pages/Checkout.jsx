import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { motion } from 'framer-motion';
import { clearCart, selectCartTotal, removeCoupon } from '../redux/slices/cartSlice';
import { ordersAPI } from '../utils/api';
import { formatPrice, getImageUrl, getWhatsAppLink, generateCartWhatsAppMsg, STORE_UPI_ID } from '../utils/helpers';
import toast from 'react-hot-toast';
import { FiShoppingBag, FiArrowLeft, FiLock, FiMessageCircle, FiCopy, FiCheck } from 'react-icons/fi';

const UPI_ID = 'stylecart@upi';

const paymentMethods = [
  {
    group: 'UPI Apps',
    methods: [
      { value: 'phonepay', label: 'PhonePe', desc: 'Pay via PhonePe UPI', color: 'purple' },
      { value: 'gpay', label: 'Google Pay', desc: 'Pay via GPay UPI', color: 'blue' },
      { value: 'paytm', label: 'Paytm UPI', desc: 'Pay via Paytm', color: 'cyan' },
      { value: 'other_upi', label: 'Other UPI', desc: 'Any UPI app (BHIM, etc.)', color: 'indigo' },
    ],
  },
  {
    group: 'Cards & Net Banking',
    methods: [
      { value: 'stripe', label: 'Credit / Debit Card', desc: 'Visa, Mastercard, RuPay' },
      { value: 'razorpay', label: 'Net Banking', desc: 'All major banks' },
    ],
  },
  {
    group: 'Buy Now, Pay Later',
    methods: [
      { value: 'slice', label: 'Slice', desc: 'Pay in 3 interest-free instalments' },
      { value: 'navi', label: 'Navi', desc: 'Instant EMI & pay later' },
    ],
  },
  {
    group: 'Other Options',
    methods: [
      { value: 'cod', label: 'Cash on Delivery', desc: 'Pay when you receive' },
      { value: 'whatsapp', label: 'Order via WhatsApp', desc: 'Chat & pay on WhatsApp', icon: FiMessageCircle },
    ],
  },
];

export default function Checkout() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const { items, discount, coupon } = useSelector((state) => state.cart);
  const subtotal = useSelector(selectCartTotal);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    address: '', city: '', state: '', zip: '', country: 'India',
    paymentMethod: 'cod',
    phone: '',
  });
  const [upiCopied, setUpiCopied] = useState(false);

  useEffect(() => {
    if (!user) { navigate('/login?redirect=/checkout'); return; }
    if (items.length === 0) { navigate('/cart'); }
  }, [user, items]);

  const shipping = subtotal > 999 ? 0 : 49;
  const total = Math.max(0, subtotal + shipping - discount);

  const getUpiDeepLink = (app) => {
    const orderId = `SC${Date.now()}`;
    const base = `upi://pay?pa=${UPI_ID}&pn=StyleCart&am=${total}&cu=INR&tn=Order%20${orderId}`;
    const apps = {
      phonepay: `phonepe://pay?pa=${UPI_ID}&pn=StyleCart&am=${total}&cu=INR&tn=Order%20${orderId}`,
      gpay: `tez://upi/pay?pa=${UPI_ID}&pn=StyleCart&am=${total}&cu=INR&tn=Order%20${orderId}`,
      paytm: `paytmmp://pay?pa=${UPI_ID}&pn=StyleCart&am=${total}&cu=INR&tn=Order%20${orderId}`,
      other_upi: base,
    };
    return apps[app] || base;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.address || !form.city || !form.state || !form.zip) {
      toast.error('Please fill all shipping fields');
      return;
    }

    if (form.paymentMethod === 'whatsapp') {
      const msgLines = [
        'Hi StyleCart! I want to place an order:',
        '',
        ...items.map((item, i) => {
          const price = item.discountPrice || item.price;
          let line = `${i + 1}. ${item.name} - Qty: ${item.quantity} x ₹${price} = ₹${price * item.quantity}`;
          if (item.selectedSize) line += ` [Size: ${item.selectedSize}]`;
          if (item.selectedColor) line += ` [Color: ${item.selectedColor}]`;
          return line;
        }),
        '',
        `*Total: ₹${total}*`,
        '',
        '*Shipping Address:*',
        `${form.address}`,
        `${form.city}, ${form.state} - ${form.zip}`,
        `${form.country}`,
        '',
        'Please confirm availability and share payment details.',
      ];
      window.open(getWhatsAppLink(msgLines.join('\n')), '_blank');
      toast.success('Redirecting to WhatsApp...');
      return;
    }

    const upiMethods = ['phonepay', 'gpay', 'paytm', 'other_upi'];
    if (upiMethods.includes(form.paymentMethod)) {
      const link = getUpiDeepLink(form.paymentMethod);
      if (form.paymentMethod === 'other_upi') {
        setUpiCopied(true);
        await navigator.clipboard.writeText(UPI_ID);
        toast.success('UPI ID copied! Open your UPI app and pay.');
        setTimeout(() => setUpiCopied(false), 3000);
        return;
      }
      window.open(link, '_blank');
      toast.success(`${paymentMethods.flatMap(g => g.methods).find(m => m.value === form.paymentMethod)?.label} opened! Complete payment there.`);
      return;
    }

    setLoading(true);
    try {
      const orderData = {
        orderItems: items.map(item => ({
          product: item._id, name: item.name, image: item.images?.[0], price: item.discountPrice || item.price, quantity: item.quantity, size: item.selectedSize, color: item.selectedColor,
        })),
        shippingAddress: form,
        paymentMethod: form.paymentMethod,
        coupon: coupon || '',
      };
      const res = await ordersAPI.create(orderData);
      dispatch(clearCart());
      toast.success('Order placed successfully!');
      navigate(`/orders/${res.data._id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to place order');
    }
    setLoading(false);
  };

  const getMethodStyle = (method) => {
    if (form.paymentMethod === method.value) {
      if (method.value === 'whatsapp') return 'border-green-500 bg-green-50 dark:bg-green-900/20';
      if (['phonepay', 'gpay', 'paytm', 'other_upi'].includes(method.value)) return 'border-purple-500 bg-purple-50 dark:bg-purple-900/20';
      if (['slice', 'navi'].includes(method.value)) return 'border-pink-500 bg-pink-50 dark:bg-pink-900/20';
      return 'border-primary-500 bg-primary-50 dark:bg-primary-900/20';
    }
    return 'border-dark-200 dark:border-dark-700 hover:border-dark-300';
  };

  const getRadioColor = (method) => {
    if (method.value === 'whatsapp') return 'text-green-500';
    if (['phonepay', 'gpay', 'paytm', 'other_upi'].includes(method.value)) return 'text-purple-500';
    if (['slice', 'navi'].includes(method.value)) return 'text-pink-500';
    return 'text-primary-500';
  };

  const getSubmitButtonStyle = () => {
    const m = form.paymentMethod;
    if (m === 'whatsapp') return 'bg-green-500 hover:bg-green-600 text-white shadow-lg shadow-green-500/25';
    if (['phonepay', 'gpay', 'paytm', 'other_upi'].includes(m)) return 'bg-purple-600 hover:bg-purple-700 text-white shadow-lg shadow-purple-500/25';
    if (['slice', 'navi'].includes(m)) return 'bg-pink-600 hover:bg-pink-700 text-white shadow-lg shadow-pink-500/25';
    return 'btn-primary';
  };

  const getSubmitButtonContent = () => {
    if (loading) return 'Processing...';
    const m = form.paymentMethod;
    const amount = formatPrice(total);
    if (m === 'phonepay') return <><img src="https://img.icons8.com/color/24/phone-pe.png" alt="" className="w-5 h-5" /> Pay with PhonePe - {amount}</>;
    if (m === 'gpay') return <><img src="https://img.icons8.com/color/24/google-pay.png" alt="" className="w-5 h-5" /> Pay with GPay - {amount}</>;
    if (m === 'paytm') return <><img src="https://img.icons8.com/color/24/paytm.png" alt="" className="w-5 h-5" /> Pay with Paytm - {amount}</>;
    if (m === 'other_upi') return <><FiCopy size={16} /> Copy UPI ID & Pay - {amount}</>;
    if (m === 'whatsapp') return <><FiMessageCircle size={18} /> Order via WhatsApp - {amount}</>;
    if (m === 'slice') return <>💰 Pay with Slice - {amount}</>;
    if (m === 'navi') return <>💰 Pay with Navi - {amount}</>;
    if (m === 'cod') return <>💵 Cash on Delivery - {amount}</>;
    return <><FiLock size={16} /> Pay Now - {amount}</>;
  };

  return (
    <div className="pt-20 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 md:px-6 py-8">
        <Link to="/cart" className="inline-flex items-center gap-1 text-sm text-primary-600 dark:text-primary-400 hover:underline mb-6"><FiArrowLeft /> Back to Cart</Link>
        <h1 className="text-2xl md:text-3xl font-display font-bold text-dark-900 dark:text-white mb-8">Checkout</h1>
        <form onSubmit={handleSubmit} className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <div className="glass-card p-6">
              <h3 className="font-semibold text-dark-900 dark:text-white mb-4">Shipping Address</h3>
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2"><input type="text" placeholder="Address" value={form.address} onChange={(e) => setForm(f => ({ ...f, address: e.target.value }))} className="input-field" required /></div>
                <input type="text" placeholder="City" value={form.city} onChange={(e) => setForm(f => ({ ...f, city: e.target.value }))} className="input-field" required />
                <input type="text" placeholder="State" value={form.state} onChange={(e) => setForm(f => ({ ...f, state: e.target.value }))} className="input-field" required />
                <input type="text" placeholder="ZIP Code" value={form.zip} onChange={(e) => setForm(f => ({ ...f, zip: e.target.value }))} className="input-field" required />
                <input type="tel" placeholder="Phone Number" value={form.phone} onChange={(e) => setForm(f => ({ ...f, phone: e.target.value }))} className="input-field" required />
                <input type="text" placeholder="Country" value={form.country} disabled className="input-field" />
              </div>
            </div>
            <div className="glass-card p-6">
              <h3 className="font-semibold text-dark-900 dark:text-white mb-4">Payment Method</h3>
              <div className="space-y-5">
                {paymentMethods.map((group) => (
                  <div key={group.group}>
                    <h4 className="text-xs font-semibold text-dark-400 dark:text-dark-500 uppercase tracking-wider mb-3">{group.group}</h4>
                    <div className="space-y-2">
                      {group.methods.map((method) => (
                        <label key={method.value} className={`flex items-center gap-4 p-4 rounded-xl border cursor-pointer transition-all ${getMethodStyle(method)}`}>
                          <input type="radio" name="payment" value={method.value} checked={form.paymentMethod === method.value} onChange={(e) => setForm(f => ({ ...f, paymentMethod: e.target.value }))} className={getRadioColor(method)} />
                          <div className="flex items-center gap-3">
                            {method.icon && <method.icon size={20} className="text-green-500 shrink-0" />}
                            {method.value === 'phonepay' && <img src="https://img.icons8.com/color/24/phone-pe.png" alt="" className="w-6 h-6" />}
                            {method.value === 'gpay' && <img src="https://img.icons8.com/color/24/google-pay.png" alt="" className="w-6 h-6" />}
                            {method.value === 'paytm' && <img src="https://img.icons8.com/color/24/paytm.png" alt="" className="w-6 h-6" />}
                            {method.value === 'slice' && <span className="text-lg">💳</span>}
                            {method.value === 'navi' && <span className="text-lg">🏦</span>}
                            {method.value === 'cod' && <span className="text-lg">💵</span>}
                            {!method.icon && !['phonepay', 'gpay', 'paytm', 'slice', 'navi', 'cod'].includes(method.value) && <div className="w-5 h-5 rounded-full border-2 border-dark-300" />}
                            <div>
                              <p className="font-medium text-sm text-dark-900 dark:text-white">{method.label}</p>
                              <p className="text-xs text-dark-400">{method.desc}</p>
                            </div>
                          </div>
                        </label>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
              {form.paymentMethod === 'other_upi' && (
                <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mt-4 p-4 bg-dark-50 dark:bg-dark-800 rounded-xl">
                  <p className="text-sm text-dark-500 dark:text-dark-400 mb-2">Pay to this UPI ID:</p>
                  <div className="flex items-center gap-3">
                    <code className="flex-1 px-4 py-2.5 bg-white dark:bg-dark-900 border border-dark-200 dark:border-dark-700 rounded-xl font-mono text-sm text-dark-900 dark:text-white">{UPI_ID}</code>
                    <button type="button" onClick={() => { navigator.clipboard.writeText(UPI_ID); setUpiCopied(true); toast.success('UPI ID copied!'); setTimeout(() => setUpiCopied(false), 2000); }} className="p-2.5 bg-purple-500 hover:bg-purple-600 text-white rounded-xl transition-colors">
                      {upiCopied ? <FiCheck size={18} /> : <FiCopy size={18} />}
                    </button>
                  </div>
                  <p className="text-xs text-dark-400 mt-2">After payment, place the order to confirm.</p>
                </motion.div>
              )}
            </div>
          </div>
          <div>
            <div className="glass-card p-6 space-y-4 sticky top-24">
              <h3 className="font-semibold text-dark-900 dark:text-white">Order Summary</h3>
              <div className="space-y-3 max-h-48 overflow-y-auto">
                {items.map((item, i) => (
                  <div key={i} className="flex items-center gap-3">
                    <img src={getImageUrl(item.images?.[0])} alt={item.name} className="w-12 h-14 object-cover rounded-lg" />
                    <div className="flex-1 min-w-0"><p className="text-sm font-medium text-dark-900 dark:text-white line-clamp-1">{item.name}</p><p className="text-xs text-dark-400">Qty: {item.quantity}</p></div>
                    <p className="text-sm font-medium text-dark-900 dark:text-white">{formatPrice((item.discountPrice || item.price) * item.quantity)}</p>
                  </div>
                ))}
              </div>
              <div className="border-t border-dark-100 dark:border-dark-800 pt-3 space-y-2 text-sm">
                <div className="flex justify-between"><span className="text-dark-500">Subtotal</span><span>{formatPrice(subtotal)}</span></div>
                <div className="flex justify-between"><span className="text-dark-500">Shipping</span><span>{shipping === 0 ? 'FREE' : formatPrice(shipping)}</span></div>
                {discount > 0 && <div className="flex justify-between"><span className="text-green-500">Discount</span><span className="text-green-500">-{formatPrice(discount)}</span></div>}
              </div>
              <div className="border-t border-dark-100 dark:border-dark-800 pt-3 flex justify-between items-center">
                <span className="font-semibold text-dark-900 dark:text-white">Total</span>
                <span className="font-bold text-xl text-dark-900 dark:text-white">{formatPrice(total)}</span>
              </div>
              <button type="submit" disabled={loading} className={`w-full flex items-center justify-center gap-2 py-3 font-semibold rounded-xl transition-all duration-300 active:scale-[0.98] ${getSubmitButtonStyle()}`}>
                {getSubmitButtonContent()}
              </button>
              <p className="text-xs text-center text-dark-400">Your payment info is secure and encrypted</p>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
