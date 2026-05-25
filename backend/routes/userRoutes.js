const express = require('express');
const router = express.Router();
const { getUsers, getUserById, deleteUser, toggleWishlist, addRecentlyViewed } = require('../controllers/userController');
const { protect, admin } = require('../middleware/auth');

router.get('/', protect, admin, getUsers);
router.get('/:id', protect, admin, getUserById);
router.delete('/:id', protect, admin, deleteUser);
router.post('/wishlist/:productId', protect, toggleWishlist);
router.post('/recently-viewed/:productId', protect, addRecentlyViewed);

module.exports = router;
