# Fama World - Production-Ready E-Commerce Platform

![Fama World](https://img.shields.io/badge/Fama%20World-E--Commerce-blue)
![Node.js](https://img.shields.io/badge/Node.js-18%2B-green)
![Next.js](https://img.shields.io/badge/Next.js-14-black)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-12%2B-blue)
![M-PESA](https://img.shields.io/badge/M--PESA-Integrated-green)

A complete, production-ready e-commerce platform built with modern web technologies, featuring M-PESA payment integration, admin dashboard, and comprehensive order management.

## ✨ Features

### 🛍️ Customer Features
- **Product Catalog**: Browse products with search and filtering
- **Shopping Cart**: Add/remove items, update quantities
- **Checkout**: Multi-step checkout with form validation
- **Payment Options**:
  - M-PESA (STK Push / Lipa Na MPESA Online)
  - Pay on Delivery (COD)
- **Order Tracking**: View order status and history
- **Wishlist**: Save favorite products
- **Responsive Design**: Mobile-first, works on all devices

### 👨‍💼 Admin Features
- **Product Management**: Create, edit, delete products
- **Order Management**: View, update, and track orders
- **Sales Reports**: Analytics and revenue tracking
- **User Management**: Manage customer accounts
- **Audit Logs**: Track all system changes

### 🔐 Security
- JWT-based authentication
- Password hashing with bcrypt
- Rate limiting on API endpoints
- Input validation and sanitization
- HTTPS support
- Secure M-PESA callback handling

### 📧 Communication
- Automated order confirmation emails
- Payment confirmation notifications
- Admin order alerts
- Email templates with branding

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────┐
│                    Frontend (Next.js)                   │
│  ┌──────────────────────────────────────────────────┐  │
│  │ Pages: Home, Products, Cart, Checkout, Account  │  │
│  │ Components: Header, Footer, ProductCard, etc.   │  │
│  │ Hooks: useCart, useAuth                         │  │
│  └──────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────┘
                          ↕ (API)
┌─────────────────────────────────────────────────────────┐
│                   Backend (Express.js)                  │
│  ┌──────────────────────────────────────────────────┐  │
│  │ Routes: /products, /orders, /auth, /admin       │  │
│  │ Controllers: Handle business logic              │  │
│  │ Services: M-PESA, Email, Auth                   │  │
│  │ Middleware: Auth, Validation, Error handling    │  │
│  └──────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────┘
                          ↕
┌─────────────────────────────────────────────────────────┐
│              Database (PostgreSQL)                      │
│  ┌──────────────────────────────────────────────────┐  │
│  │ Tables: users, products, orders, order_items    │  │
│  │ Indexes: For fast queries                       │  │
│  │ Audit logs: Track all changes                   │  │
│  └──────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────┘
                          ↕
┌─────────────────────────────────────────────────────────┐
│         External Services                               │
│  ├─ Safaricom Daraja (M-PESA)                          │
│  ├─ SendGrid / SMTP (Email)                           │
│  └─ Cloud Storage (Images - optional)                 │
└─────────────────────────────────────────────────────────┘
```

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- PostgreSQL 12+
- npm 9+

### Installation

```bash
# 1. Clone repository
git clone https://github.com/yourusername/fama-world.git
cd fama-world

# 2. Install dependencies
npm install

# 3. Setup environment variables
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env.local

# 4. Configure database
createdb fama_world
npm run migrate --workspace=backend

# 5. Start development servers
npm run dev
```

Visit `http://localhost:3000` for the frontend and `http://localhost:5000/api` for the backend.

## 📱 Tech Stack

### Frontend
- **Framework**: Next.js 14 (React 18)
- **Styling**: Tailwind CSS
- **State Management**: Zustand
- **HTTP Client**: Axios
- **UI Components**: React Icons
- **Notifications**: React Hot Toast

### Backend
- **Runtime**: Node.js
- **Framework**: Express.js
- **Language**: TypeScript
- **Database**: PostgreSQL
- **Authentication**: JWT
- **Password Hashing**: bcrypt
- **Email**: Nodemailer
- **Validation**: Joi

### Infrastructure
- **Frontend Hosting**: Vercel / Netlify
- **Backend Hosting**: Heroku / Railway / AWS
- **Database**: AWS RDS / Heroku Postgres
- **Email**: SendGrid / SMTP
- **Payment**: Safaricom Daraja API

## 📊 Database Schema

### Core Tables

**users**
```sql
id, email, password_hash, full_name, phone, is_admin, created_at, updated_at
```

**products**
```sql
id, title, slug, description, price, sku, stock, category, images, attributes
```

**orders**
```sql
id, order_number, customer_name, customer_email, customer_phone, total_amount,
status, payment_method, payment_status, mpesa_checkout_request_id, created_at
```

**order_items**
```sql
id, order_id, product_id, quantity, unit_price, subtotal
```

## 🔄 Order Flow

```
1. Customer browses products
   ↓
2. Adds items to cart (localStorage)
   ↓
3. Proceeds to checkout
   ↓
4. Enters customer information
   ↓
5. Selects payment method
   ├─ Pay on Delivery → Order created with status PENDING_COD
   └─ M-PESA → STK Push initiated
   ↓
6. For M-PESA:
   ├─ User enters PIN on phone
   ├─ Daraja sends callback to backend
   ├─ Backend updates order status to PAID
   └─ Confirmation email sent
   ↓
7. Order confirmation page displayed
   ↓
8. Admin receives notification
   ↓
9. Order processing begins
```

## 🔐 M-PESA Integration

### Flow Diagram

```
Frontend                Backend              Daraja API           User Phone
   │                      │                      │                    │
   ├─ Checkout ──────────→│                      │                    │
   │                      ├─ Get Token ────────→│                    │
   │                      │←─ Token ────────────┤                    │
   │                      ├─ STK Push ────────→│                    │
   │                      │←─ CheckoutRequestID ┤                    │
   │                      │                      ├─ Prompt ──────────→│
   │←─ Payment Status ────┤                      │                    │
   │   (polling)          │                      │                    │
   │                      │                      │←─ User enters PIN ─┤
   │                      │                      │                    │
   │                      │←─ Callback ─────────┤                    │
   │                      ├─ Update Order       │                    │
   │                      ├─ Send Email         │                    │
   │                      │                      │                    │
   │←─ Success ───────────┤                      │                    │
```

### Implementation Details

**Endpoint**: `POST /api/orders`
```json
{
  "items": [{"productId": "id", "quantity": 2}],
  "customer": {"name": "John", "email": "john@example.com", "phone": "+254712345678"},
  "paymentMethod": "MPESA",
  "shippingAddress": "optional"
}
```

**Response**:
```json
{
  "orderId": "uuid",
  "orderNumber": "ORD-1234567890",
  "status": "PENDING_PAYMENT",
  "mpesa": {"checkoutRequestId": "ws_CO_..."}
}
```

**Callback Handler**: `POST /api/mpesa/callback`
- Validates callback signature
- Updates order status
- Sends confirmation emails
- Restores stock on failure

## 📈 Performance Optimization

- **Image Optimization**: Next.js Image component with lazy loading
- **Code Splitting**: Automatic route-based code splitting
- **Database Indexing**: Optimized queries with proper indexes
- **Caching**: Browser caching for static assets
- **API Rate Limiting**: Prevent abuse and DDoS attacks
- **Compression**: Gzip compression for API responses

## 🧪 Testing

### Unit Tests
```bash
npm test --workspace=backend
npm test --workspace=frontend
```

### E2E Tests
```bash
npm run test:e2e --workspace=frontend
```

### Manual Testing Checklist
- [ ] Add product to cart
- [ ] Update cart quantities
- [ ] Proceed to checkout
- [ ] Test COD payment
- [ ] Test M-PESA payment (sandbox)
- [ ] Verify order confirmation email
- [ ] Check admin order notifications
- [ ] Test product search
- [ ] Test category filtering
- [ ] Verify responsive design

## 📦 Deployment

### Frontend (Vercel)
```bash
npm install -g vercel
vercel deploy --prod
```

### Backend (Railway)
```bash
npm install -g railway
railway up
```

### Environment Variables (Production)
```env
NODE_ENV=production
SITE_URL=https://yourdomain.com
MPESA_ENVIRONMENT=production
MPESA_CALLBACK_URL=https://api.yourdomain.com/api/mpesa/callback
```

## 🔒 Security Best Practices

1. **Secrets Management**
   - Use environment variables
   - Never commit `.env` files
   - Rotate secrets regularly

2. **API Security**
   - HTTPS only in production
   - CORS properly configured
   - Rate limiting enabled
   - Input validation on all endpoints

3. **Database Security**
   - Strong passwords
   - Encrypted connections
   - Regular backups
   - Audit logging

4. **Payment Security**
   - Never store card data
   - Use M-PESA for payments
   - Validate all callbacks
   - Implement webhook signatures

## 📞 Support & Documentation

- **Setup Guide**: See [SETUP.md](./SETUP.md)
- **API Documentation**: See [docs/API.md](./docs/API.md)
- **M-PESA Guide**: See [docs/MPESA.md](./docs/MPESA.md)
- **Deployment**: See [docs/DEPLOYMENT.md](./docs/DEPLOYMENT.md)

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

MIT License - see [LICENSE](./LICENSE) file

## 🙏 Acknowledgments

- Safaricom Daraja for M-PESA API
- Next.js and Express.js communities
- All contributors and users

---

**Version**: 1.0.0  
**Last Updated**: October 2024  
**Status**: Production Ready ✅

For questions or issues, please open an issue on GitHub or contact support@famaworld.com
