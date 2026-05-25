export const formatPrice = (price) => {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(price);
};

export const truncateText = (text, length = 50) => {
  if (!text) return '';
  return text.length > length ? text.substring(0, length) + '...' : text;
};

export const getDiscountPercent = (price, discountPrice) => {
  if (!discountPrice || discountPrice >= price) return 0;
  return Math.round(((price - discountPrice) / price) * 100);
};

export const generateStars = (rating) => {
  const stars = [];
  for (let i = 1; i <= 5; i++) {
    if (i <= Math.floor(rating)) stars.push('full');
    else if (i - rating < 1) stars.push('half');
    else stars.push('empty');
  }
  return stars;
};

export const getImageUrl = (url) => {
  if (!url) return 'https://via.placeholder.com/400x500?text=StyleCart';
  return url;
};

export const categories = [
  { name: 'Men', icon: '👔', description: 'Trendy apparel for men', color: 'from-blue-500 to-blue-600' },
  { name: 'Women', icon: '👗', description: 'Latest fashion for women', color: 'from-pink-500 to-rose-500' },
  { name: 'Kids', icon: '🧒', description: 'Cute outfits for kids', color: 'from-yellow-400 to-orange-500' },
  { name: 'Shoes', icon: '👟', description: 'Footwear for every occasion', color: 'from-green-500 to-emerald-600' },
  { name: 'Accessories', icon: '👜', description: 'Complete your look', color: 'from-purple-500 to-violet-600' },
];

export const sortOptions = [
  { value: 'newest', label: 'Newest First' },
  { value: 'price_asc', label: 'Price: Low to High' },
  { value: 'price_desc', label: 'Price: High to Low' },
  { value: 'rating', label: 'Top Rated' },
  { value: 'popular', label: 'Most Popular' },
];

const WHATSAPP_NUMBER = '919686811302';
const STORE_UPI_ID = 'xxyz33623@upi';

export const getWhatsAppLink = (message) => {
  const text = encodeURIComponent(message);
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${text}`;
};

export const generateProductWhatsAppMsg = (product, quantity = 1, size = '', color = '') => {
  const price = product.discountPrice || product.price;
  const lines = [
    'Hi StyleCart! I want to order:',
    '',
    `*Product:* ${product.name}`,
    `*Price:* ₹${price}`,
    `*Quantity:* ${quantity}`,
  ];
  if (size) lines.push(`*Size:* ${size}`);
  if (color) lines.push(`*Color:* ${color}`);
  lines.push('', 'Please confirm availability and share payment details.');
  return lines.join('\n');
};

export const generateCartWhatsAppMsg = (items, total) => {
  const lines = [
    'Hi StyleCart! I want to order the following items:',
    '',
  ];
  items.forEach((item, i) => {
    const price = item.discountPrice || item.price;
    lines.push(`${i + 1}. ${item.name}`);
    lines.push(`   Qty: ${item.quantity} x ₹${price} = ₹${price * item.quantity}`);
    if (item.selectedSize) lines.push(`   Size: ${item.selectedSize}`);
    if (item.selectedColor) lines.push(`   Color: ${item.selectedColor}`);
    lines.push('');
  });
  lines.push(`*Total: ₹${total}*`);
  lines.push('', 'Please confirm availability and share payment details.');
  return lines.join('\n');
};

export { STORE_UPI_ID };
