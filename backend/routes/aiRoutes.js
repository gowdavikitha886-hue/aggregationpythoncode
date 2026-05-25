const express = require('express');
const router = express.Router();
const { recommendProducts, aiSearch, chatbot, getTrending, getPersonalizedRecommendations } = require('../controllers/aiController');
const { protect } = require('../middleware/auth');

router.get('/recommend', protect, recommendProducts);
router.get('/personalized', protect, getPersonalizedRecommendations);
router.get('/search', aiSearch);
router.post('/chatbot', chatbot);
router.get('/trending', getTrending);

module.exports = router;
