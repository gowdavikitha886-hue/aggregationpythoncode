const Product = require('../models/Product');

exports.recommendProducts = async (req, res) => {
  try {
    const user = req.user;
    const preferences = user.preferences || {};

    const filter = { status: 'active' };

    if (preferences.categories && preferences.categories.length > 0) {
      filter.category = { $in: preferences.categories };
    }
    if (preferences.priceRange && preferences.priceRange.max) {
      filter.price = { $lte: preferences.priceRange.max };
    }

    const products = await Product.find(filter).limit(8);
    res.json(products);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.aiSearch = async (req, res) => {
  try {
    const { query } = req.query;
    if (!query) return res.status(400).json({ message: 'Search query required' });

    const queryLower = query.toLowerCase();
    const priceMatch = queryLower.match(/under\s*₹?(\d+)|₹?(\d+)\s*(and|to|-)\s*₹?(\d+)|below\s*₹?(\d+)/);
    let minPrice, maxPrice;

    if (priceMatch) {
      if (priceMatch[1]) maxPrice = parseInt(priceMatch[1]);
      else if (priceMatch[4]) { minPrice = parseInt(priceMatch[2]); maxPrice = parseInt(priceMatch[4]); }
      else if (priceMatch[5]) maxPrice = parseInt(priceMatch[5]);
    }

    const categoryMap = { men: 'Men', women: 'Women', kids: 'Kids', shoes: 'Shoes', accessories: 'Accessories', footwear: 'Shoes', 'winter wear': 'Men', 'summer outfits': 'Women' };
    let category;
    for (const [key, value] of Object.entries(categoryMap)) {
      if (queryLower.includes(key)) { category = value; break; }
    }

    const searchWords = queryLower.replace(/under\s*₹?\d+|₹?\d+\s*(and|to|-)\s*₹?\d+|below\s*₹?\d+|buy|get|show|find|search|for|me|a|an|the|of|in|with/gi, '').trim();
    const filter = { status: 'active' };
    if (category) filter.category = category;
    if (minPrice || maxPrice) { filter.price = {}; if (minPrice) filter.price.$gte = minPrice; if (maxPrice) filter.price.$lte = maxPrice; }
    if (searchWords) filter.$text = { $search: searchWords };

    const products = await Product.find(filter).limit(12);
    res.json({ products, searchContext: { query, category, priceRange: { minPrice, maxPrice } } });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.chatbot = async (req, res) => {
  try {
    const { message } = req.body;
    const lowerMsg = message.toLowerCase();

    const greetings = ['hello', 'hi', 'hey', 'greetings'];
    if (greetings.some(g => lowerMsg.includes(g))) {
      return res.json({ reply: "Hello! Welcome to StyleCart. I'm your AI fashion assistant. How can I help you today? You can ask me about products, recommendations, size guides, or order status." });
    }

    if (lowerMsg.includes('size') || lowerMsg.includes('fit')) {
      return res.json({ reply: "Our sizes range from XS to XXL. For accurate fitting, please check the size guide on the product page. Generally, we recommend going with your regular size. Would you like me to help you find something specific?" });
    }

    if (lowerMsg.includes('order') || lowerMsg.includes('shipping') || lowerMsg.includes('delivery')) {
      return res.json({ reply: "Orders typically ship within 24 hours and deliver within 3-7 business days. You can track your order from your profile dashboard. Need help with anything else?" });
    }

    if (lowerMsg.includes('return') || lowerMsg.includes('refund') || lowerMsg.includes('exchange')) {
      return res.json({ reply: "We offer free returns within 30 days of delivery. Items must be unworn with tags attached. Refunds are processed within 5-7 business days after we receive the return. Would you like to initiate a return?" });
    }

    if (lowerMsg.includes('payment') || lowerMsg.includes('pay')) {
      return res.json({ reply: "We accept all major credit/debit cards, UPI, Net Banking, and Cash on Delivery. All payments are processed securely. Need help with a specific payment issue?" });
    }

    if (lowerMsg.includes('discount') || lowerMsg.includes('coupon') || lowerMsg.includes('offer') || lowerMsg.includes('sale')) {
      return res.json({ reply: "We have exciting offers! Check our homepage for current deals. Use code 'STYLE10' for 10% off your first order. Sign up for our newsletter to get exclusive discount offers!" });
    }

    const productKeywords = ['shirt', 't-shirt', 'jeans', 'dress', 'hoodie', 'jacket', 'shoes', 'sneakers', 'kurti', 'saree', 'trouser', 'short', 'top', 'watch', 'bag', 'belt', 'sunglasses'];
    if (productKeywords.some(p => lowerMsg.includes(p))) {
      const matchedKeyword = productKeywords.find(p => lowerMsg.includes(p));
      const products = await Product.find({ tags: matchedKeyword, status: 'active' }).limit(3).select('name price discountPrice images');
      if (products.length > 0) {
        const productList = products.map(p => `${p.name} - ₹${p.discountPrice || p.price}`).join('\n');
        return res.json({ reply: `Great choice! Here are some ${matchedKeyword}s we recommend:\n${productList}\n\nWould you like more options or help with something else?` });
      }
    }

    return res.json({ reply: "I'm here to help! You can ask me about products, sizes, orders, returns, payments, or get personalized fashion recommendations. What would you like to know?" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getTrending = async (req, res) => {
  try {
    const products = await Product.find({ status: 'active', isTrending: true }).limit(10);
    res.json(products);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getPersonalizedRecommendations = async (req, res) => {
  try {
    const user = req.user;
    const recentlyViewed = user.recentlyViewed || [];
    const viewedCategories = [...new Set((await Promise.all(recentlyViewed.map(async r => {
      const p = await Product.findById(r.product);
      return p ? p.category : null;
    }))).filter(Boolean))];

    const filter = { status: 'active' };
    if (viewedCategories.length > 0) {
      filter.category = { $in: viewedCategories };
    } else if (user.preferences?.categories?.length > 0) {
      filter.category = { $in: user.preferences.categories };
    }

    const products = await Product.find(filter).limit(8);
    res.json(products);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
