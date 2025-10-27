# Fama World E-commerce Platform - Setup Guide

A production-ready e-commerce platform with M-PESA integration, built with Next.js, Express.js, and PostgreSQL.

## 📋 Prerequisites

- Node.js >= 18.0.0
- npm >= 9.0.0
- PostgreSQL >= 12
- Git

## 🚀 Quick Start

### 1. Clone and Install Dependencies

```bash
# Clone the repository
git clone <repository-url>
cd fama-world

# Install root dependencies
npm install

# Install workspace dependencies
npm install --workspace=frontend
npm install --workspace=backend
```

### 2. Database Setup

```bash
# Create PostgreSQL database
createdb fama_world

# Run migrations
npm run migrate --workspace=backend

# Seed sample data (optional)
npm run seed --workspace=backend
```

### 3. Environment Configuration

#### Backend (.env)

```bash
# Copy example env file
cp backend/.env.example backend/.env

# Edit backend/.env with your values
```

**Required variables:**
- `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD` - PostgreSQL credentials
- `JWT_SECRET` - Random string for JWT signing
- `MPESA_CONSUMER_KEY`, `MPESA_CONSUMER_SECRET` - From Safaricom Daraja
- `MPESA_SHORTCODE`, `MPESA_PASSKEY` - M-PESA configuration
- `MPESA_CALLBACK_URL` - Your server's callback endpoint
- `SMTP_HOST`, `SMTP_USER`, `SMTP_PASS` - Email configuration

#### Frontend (.env.local)

```bash
# Copy example env file
cp frontend/.env.example frontend/.env.local

# Edit frontend/.env.local
NEXT_PUBLIC_API_URL=http://localhost:5000/api
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

### 4. Start Development Servers

```bash
# Start both frontend and backend concurrently
npm run dev

# Or start individually:
npm run dev --workspace=frontend  # http://localhost:3000
npm run dev --workspace=backend   # http://localhost:5000
```

## 📦 Project Structure

```
fama-world/
├── frontend/                 # Next.js application
│   ├── pages/               # Next.js pages
│   ├── components/          # React components
│   ├── hooks/               # Custom React hooks
│   ├── lib/                 # Utilities and helpers
│   └── public/              # Static assets
├── backend/                 # Express.js API
│   ├── src/
│   │   ├── controllers/     # Route controllers
│   │   ├── routes/          # API routes
│   │   ├── services/        # Business logic
│   │   ├── middleware/      # Express middleware
│   │   ├── db/              # Database setup
│   │   └── types/           # TypeScript types
│   └── dist/                # Compiled JavaScript
└── package.json             # Root package.json
```

## 🔐 M-PESA Integration

### Sandbox Setup (Development)

1. Register at [Safaricom Daraja](https://developer.safaricom.co.ke/)
2. Create a new app and get credentials
3. Update `.env` with sandbox credentials:
   ```
   MPESA_ENVIRONMENT=sandbox
   MPESA_CONSUMER_KEY=your_sandbox_key
   MPESA_CONSUMER_SECRET=your_sandbox_secret
   ```

### Production Setup

1. Apply for production credentials through Safaricom
2. Update `.env` with production credentials:
   ```
   MPESA_ENVIRONMENT=production
   MPESA_CONSUMER_KEY=your_production_key
   MPESA_CONSUMER_SECRET=your_production_secret
   ```
3. Ensure `MPESA_CALLBACK_URL` points to your production domain

### Testing M-PESA

```bash
# Use Daraja sandbox test credentials
# Phone: 254708374149
# Amount: Any amount
# PIN: 123456
```

## 📧 Email Configuration

### Using SendGrid

```env
SMTP_HOST=smtp.sendgrid.net
SMTP_PORT=587
SMTP_USER=apikey
SMTP_PASS=SG.your_sendgrid_api_key
SMTP_FROM=noreply@famaworld.com
```

### Using Gmail

```env
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_app_password
SMTP_FROM=your_email@gmail.com
```

## 🗄️ Database Schema

### Key Tables

- **users** - User accounts and authentication
- **products** - Product catalog
- **categories** - Product categories
- **orders** - Customer orders
- **order_items** - Items in each order
- **carts** - Shopping carts
- **wishlist** - User wishlists
- **audit_logs** - System audit trail

## 🛠️ API Endpoints

### Products
- `GET /api/products` - List all products
- `GET /api/products/:productId` - Get product details
- `GET /api/products/slug/:slug` - Get product by slug
- `GET /api/products/featured/all` - Get featured products

### Orders
- `POST /api/orders` - Create new order
- `GET /api/orders/:orderId` - Get order details
- `GET /api/orders/number/:orderNumber` - Get order by number
- `POST /api/orders/:orderId/retry-payment` - Retry M-PESA payment

### M-PESA
- `POST /api/mpesa/callback` - M-PESA callback handler
- `POST /api/mpesa/query-status` - Query payment status

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `POST /api/auth/verify` - Verify JWT token

### Admin
- `GET /api/admin/orders` - List all orders (admin only)
- `PATCH /api/admin/orders/:orderId` - Update order status
- `POST /api/admin/products` - Create product
- `PATCH /api/admin/products/:productId` - Update product
- `DELETE /api/admin/products/:productId` - Delete product
- `GET /api/admin/reports/sales` - Sales report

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

## 📝 Admin Credentials

Default admin user (created during seed):
- Email: `admin@famaworld.com`
- Password: `change_me_in_production`

**⚠️ Change these credentials immediately in production!**

## 🚢 Deployment

### Frontend (Vercel)

```bash
# Deploy to Vercel
vercel deploy --prod
```

### Backend (Heroku/Railway)

```bash
# Deploy to Heroku
heroku create fama-world-api
git push heroku main

# Or use Railway
railway up
```

### Database (Heroku Postgres/AWS RDS)

```bash
# Create Heroku Postgres addon
heroku addons:create heroku-postgresql:standard-0

# Or use AWS RDS
# Create PostgreSQL instance and update DB_URL
```

## 📊 Monitoring

### Logs

```bash
# Backend logs
npm run dev --workspace=backend

# Frontend logs (browser console)
# Check Application tab in DevTools
```

### Database

```bash
# Connect to database
psql -h localhost -U postgres -d fama_world

# View orders
SELECT * FROM orders ORDER BY created_at DESC;

# View audit logs
SELECT * FROM audit_logs ORDER BY created_at DESC;
```

## 🔒 Security Checklist

- [ ] Change default admin password
- [ ] Update JWT_SECRET to a strong random string
- [ ] Enable HTTPS in production
- [ ] Set secure CORS origins
- [ ] Use environment variables for all secrets
- [ ] Enable rate limiting on API endpoints
- [ ] Validate and sanitize all inputs
- [ ] Use HTTPS for M-PESA callbacks
- [ ] Implement request logging and monitoring
- [ ] Regular security audits

## 🐛 Troubleshooting

### M-PESA STK Push not working

1. Check M-PESA credentials in `.env`
2. Verify phone number format (254XXXXXXXXX)
3. Check callback URL is accessible
4. Review backend logs for errors

### Database connection errors

1. Verify PostgreSQL is running
2. Check DB credentials in `.env`
3. Ensure database exists: `createdb fama_world`
4. Check firewall rules

### Email not sending

1. Verify SMTP credentials
2. Check email provider's app password requirements
3. Review backend logs for SMTP errors
4. Test with `npm run test:email`

## 📚 Documentation

- [M-PESA Integration Guide](./docs/MPESA.md)
- [API Documentation](./docs/API.md)
- [Database Schema](./docs/DATABASE.md)
- [Deployment Guide](./docs/DEPLOYMENT.md)

## 🤝 Contributing

1. Create a feature branch
2. Make your changes
3. Write tests
4. Submit a pull request

## 📄 License

MIT License - see LICENSE file for details

## 📞 Support

- Email: support@famaworld.com
- Phone: +254 700 000000
- Website: https://famaworld.com

---

**Last Updated:** October 2024
**Version:** 1.0.0
