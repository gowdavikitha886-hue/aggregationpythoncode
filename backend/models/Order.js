const mongoose = require('mongoose');

const orderItemSchema = new mongoose.Schema({
  product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
  name: { type: String, required: true },
  image: { type: String, required: true },
  size: { type: String },
  color: { type: String },
  price: { type: Number, required: true },
  quantity: { type: Number, required: true, min: 1 },
});

const orderSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  orderItems: [orderItemSchema],
  shippingAddress: {
    address: { type: String, required: true },
    city: { type: String, required: true },
    state: { type: String, required: true },
    zip: { type: String, required: true },
    country: { type: String, required: true, default: 'India' },
  },
  paymentMethod: { type: String, required: true, enum: ['stripe', 'razorpay', 'cod', 'phonepay', 'gpay', 'paytm', 'other_upi', 'slice', 'navi', 'whatsapp'] },
  paymentResult: {
    id: String, status: String, update_time: String, email_address: String,
  },
  subtotal: { type: Number, required: true },
  tax: { type: Number, required: true, default: 0 },
  shipping: { type: Number, required: true, default: 0 },
  discount: { type: Number, default: 0 },
  coupon: { type: String, default: '' },
  total: { type: Number, required: true },
  status: {
    type: String, enum: ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled', 'refunded'], default: 'pending',
  },
  isPaid: { type: Boolean, default: false },
  paidAt: Date,
  isDelivered: { type: Boolean, default: false },
  deliveredAt: Date,
  trackingNumber: { type: String, default: '' },
}, { timestamps: true });

module.exports = mongoose.model('Order', orderSchema);
