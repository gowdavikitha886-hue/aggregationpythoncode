# StyleCart API Documentation

Base URL: `http://localhost:5000/api`

## Authentication

### Register
```
POST /auth/register
Body: { "name": "string", "email": "string", "password": "string" }
Response: { _id, name, email, role, token }
```

### Login
```
POST /auth/login
Body: { "email": "string", "password": "string" }
Response: { _id, name, email, role, avatar, token }
```

### Get Profile
```
GET /auth/me
Headers: Authorization: Bearer <token>
Response: User object with populated wishlist & recentlyViewed
```

### Update Profile
```
PUT /auth/profile
Headers: Authorization: Bearer <token>
Body: { name?, email?, shippingAddress?, preferences? }
```

## Products

### Get All Products
```
GET /products
Query: ?category=Men&search=hoodie&sort=price_asc&minPrice=500&maxPrice=2000&page=1&limit=12&featured=true&trending=true&newArrival=true&tag=casual
Response: { products: [], page, pages, total }
```

### Get Product by Slug
```
GET /products/slug/:slug
```

### Get Product by ID
```
GET /products/:id
```

### Get Categories
```
GET /products/categories
Response: [{ _id: "Men", count: 12 }, ...]
```

### Get Related Products
```
GET /products/related/:productId
```

### Create Product (Admin)
```
POST /products
Headers: Authorization: Bearer <admin-token>
Body: { name, description, price, category, stock, ... }
```

### Update Product (Admin)
```
PUT /products/:id
```

### Delete Product (Admin)
```
DELETE /products/:id
```

### Create Review
```
POST /products/:id/reviews
Headers: Authorization: Bearer <token>
Body: { rating: 1-5, comment: "string" }
```

## Orders

### Create Order
```
POST /orders
Headers: Authorization: Bearer <token>
Body: { orderItems: [{ product, quantity, size?, color? }], shippingAddress, paymentMethod, coupon? }
```

### Get My Orders
```
GET /orders/mine
```

### Get Order by ID
```
GET /orders/:id
```

### Get All Orders (Admin)
```
GET /orders
```

### Update Order to Paid
```
PUT /orders/:id/pay
Body: { id, status, update_time, email_address }
```

### Update Order to Delivered (Admin)
```
PUT /orders/:id/deliver
```

## Users

### Get All Users (Admin)
```
GET /users
```

### Get User by ID (Admin)
```
GET /users/:id
```

### Delete User (Admin)
```
DELETE /users/:id
```

### Toggle Wishlist
```
POST /users/wishlist/:productId
Headers: Authorization: Bearer <token>
Response: Updated wishlist array
```

### Add Recently Viewed
```
POST /users/recently-viewed/:productId
```

## Coupons

### Validate Coupon
```
POST /coupons/validate
Body: { code: "WELCOME10", cartTotal: 1500, category?: "Men" }
Response: { valid: boolean, discount: number, code, type, value }
```

### Get All Coupons (Admin)
```
GET /coupons
```

### Create Coupon (Admin)
```
POST /coupons
```

### Delete Coupon (Admin)
```
DELETE /coupons/:id
```

## AI Features

### Get Recommendations
```
GET /ai/recommend
Headers: Authorization: Bearer <token>
Response: Product[] based on user preferences
```

### Get Personalized Recommendations
```
GET /ai/personalized
Headers: Authorization: Bearer <token>
Response: Product[] based on recently viewed categories
```

### AI Search
```
GET /ai/search?query=black hoodie under ₹1000
Response: { products: Product[], searchContext: { query, category, priceRange } }
```

### Chatbot
```
POST /ai/chatbot
Body: { "message": "What sizes do you have?" }
Response: { reply: "string" }
```

### Get Trending
```
GET /ai/trending
Response: Product[]
```

## Health Check

```
GET /health
Response: { status: "ok", timestamp: number }
```

## Error Responses

All errors return:
```json
{
  "message": "Error description"
}
```

Status codes:
- 200: Success
- 201: Created
- 400: Bad Request
- 401: Unauthorized
- 403: Forbidden (not admin)
- 404: Not Found
- 500: Server Error
