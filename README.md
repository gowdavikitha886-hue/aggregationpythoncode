# StyleCart - AI-Powered Fashion E-Commerce

![StyleCart](frontend/public/vite.svg)

A modern, full-stack AI-powered clothing e-commerce website built with React.js + Tailwind CSS (frontend) and Node.js + Express + MongoDB (backend).

## Features

### Frontend
- Beautiful landing page with hero section and parallax effects
- Responsive navbar with search, categories, cart, and auth
- Product cards with images, prices, discounts, ratings
- Category sections (Men, Women, Kids, Shoes, Accessories)
- Product details page with multiple images, size/color selection, reviews
- Shopping cart with quantity controls and coupon system
- Wishlist management
- Checkout with shipping address and payment method selection
- User profile dashboard and order history
- Admin dashboard for product/order management
- Dark mode support with smooth toggle
- Fully mobile-responsive with glassmorphism UI
- Framer Motion animations throughout
- Loading skeletons for better UX

### Backend
- RESTful API with Express.js
- MongoDB integration with Mongoose ODM
- JWT authentication (register/login/profile)
- Product CRUD with advanced filtering, sorting, and search
- Order management with status tracking
- User management with wishlist and recently viewed
- Coupon system with validation
- AI features: recommendations, chatbot, semantic search

### AI Features
- **Fashion Recommendation**: Personalized product recommendations based on user preferences and browsing history
- **AI Chatbot**: Customer support chatbot that answers queries about products, sizes, orders, returns, and more
- **AI Search**: Natural language product search - e.g., "black hoodie under ₹1000", "summer outfits"
- **Trending Products**: Algorithmically identified trending items
- **Personalized Recommendations**: Based on recently viewed categories and user preferences

## Tech Stack

| Frontend | Backend | Deployment |
|----------|---------|------------|
| React.js | Node.js | Vercel (Frontend) |
| Tailwind CSS | Express.js | Render/Railway (Backend) |
| Redux Toolkit | MongoDB | MongoDB Atlas |
| React Router | Mongoose | |
| Axios | JWT | |
| Framer Motion | Stripe/Razorpay | |
| React Hot Toast | Cloudinary | |

## Quick Start

### Prerequisites
- Node.js 18+
- MongoDB (local or Atlas)
- npm or yarn

### 1. Clone & Install

```bash
git clone <repo-url>
cd stylecart

# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

### 2. Environment Variables

```bash
# Backend
cp backend/.env.example backend/.env
# Edit backend/.env with your MongoDB URI, JWT secret, etc.

# Frontend
cp frontend/.env.example frontend/.env
```

### 3. Seed Database

```bash
cd backend
npm run seed
```

This creates:
- **Admin**: admin@stylecart.com / Admin@123
- **User**: user@stylecart.com / User@123
- **30+ products** across all categories
- **4 coupons** (WELCOME10, STYLE20, FLAT500, FREESHIP)

### 4. Run Development Servers

```bash
# Terminal 1 - Backend (port 5000)
cd backend
npm run dev

# Terminal 2 - Frontend (port 5173)
cd frontend
npm run dev
```

Visit **http://localhost:5173**

### 5. Build for Production

```bash
cd frontend
npm run build
```

## Project Structure

```
stylecart/
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   │   ├── common/        # ProductCard, LoadingScreen
│   │   │   ├── layout/        # Navbar, Footer
│   │   │   ├── cart/          # CartDrawer
│   │   │   ├── ai/            # ChatBot
│   │   │   └── ...
│   │   ├── pages/             # All route pages
│   │   ├── redux/             # Redux store & slices
│   │   ├── utils/             # API client, helpers
│   │   ├── hooks/             # Custom hooks
│   │   └── styles/            # Tailwind CSS
│   ├── package.json
│   ├── tailwind.config.js
│   └── vite.config.js
├── backend/
│   ├── config/                # Database config
│   ├── controllers/           # Route handlers
│   ├── middleware/             # Auth, error handler
│   ├── models/                # Mongoose schemas
│   ├── routes/                # Express routes
│   ├── utils/                 # Token generation, email
│   ├── data/                  # Seed data
│   ├── uploads/
│   ├── server.js
│   └── package.json
├── .env.example
├── API.md
└── README.md
```

## API Endpoints

See [API.md](API.md) for complete API documentation.

## Authentication

JWT-based authentication. Include the token in the `Authorization` header:

```
Authorization: Bearer <token>
```

## Deployment

### Frontend (Vercel)
```bash
cd frontend
npm run build
vercel --prod
```

### Backend (Render/Railway)
```bash
cd backend
# Set environment variables in Render dashboard
# Deploy from GitHub or CLI
```

### Database (MongoDB Atlas)
1. Create a free cluster at atlas.mongodb.com
2. Get your connection string
3. Add it to backend/.env as MONGO_URI

## License

MIT
