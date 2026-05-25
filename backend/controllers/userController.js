const User = require('../models/User');
const Product = require('../models/Product');

exports.getUsers = async (req, res) => {
  try {
    const users = await User.find({}).sort('-createdAt');
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.deleteUser = async (req, res) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json({ message: 'User removed' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.toggleWishlist = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    const productId = req.params.productId;
    const index = user.wishlist.indexOf(productId);
    if (index > -1) {
      user.wishlist.splice(index, 1);
    } else {
      user.wishlist.push(productId);
    }
    await user.save();
    const updated = await User.findById(req.user._id).populate('wishlist');
    res.json(updated.wishlist);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.addRecentlyViewed = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    const productId = req.params.productId;
    user.recentlyViewed = user.recentlyViewed.filter(r => r.product.toString() !== productId);
    user.recentlyViewed.unshift({ product: productId, viewedAt: Date.now() });
    if (user.recentlyViewed.length > 20) user.recentlyViewed.pop();
    await user.save();
    res.json({ message: 'Added' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
