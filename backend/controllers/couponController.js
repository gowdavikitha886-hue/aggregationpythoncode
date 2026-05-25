const Coupon = require('../models/Coupon');

exports.createCoupon = async (req, res) => {
  try {
    const coupon = await Coupon.create(req.body);
    res.status(201).json(coupon);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.validateCoupon = async (req, res) => {
  try {
    const { code, cartTotal, category } = req.body;
    const coupon = await Coupon.findOne({ code: code.toUpperCase(), isActive: true, expiresAt: { $gt: Date.now() } });
    if (!coupon) return res.status(400).json({ valid: false, message: 'Invalid or expired coupon' });
    if (coupon.usedCount >= coupon.usageLimit) return res.status(400).json({ valid: false, message: 'Coupon usage limit reached' });
    if (cartTotal < coupon.minCartValue) return res.status(400).json({ valid: false, message: `Minimum cart value of ₹${coupon.minCartValue} required` });
    if (coupon.applicableCategories.length > 0 && category && !coupon.applicableCategories.includes(category)) {
      return res.status(400).json({ valid: false, message: 'Coupon not applicable for this category' });
    }
    let discount = coupon.type === 'percentage' ? (cartTotal * coupon.value) / 100 : coupon.value;
    if (coupon.maxDiscount > 0 && discount > coupon.maxDiscount) discount = coupon.maxDiscount;
    res.json({ valid: true, discount, code: coupon.code, type: coupon.type, value: coupon.value });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getCoupons = async (req, res) => {
  try {
    const coupons = await Coupon.find({}).sort('-createdAt');
    res.json(coupons);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.deleteCoupon = async (req, res) => {
  try {
    await Coupon.findByIdAndDelete(req.params.id);
    res.json({ message: 'Coupon removed' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
