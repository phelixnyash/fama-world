# Getting Started with Fama World

Welcome to Fama World! This guide will help you get up and running quickly.

## 📋 Prerequisites

Before you begin, ensure you have:

- **Node.js** 18.0.0 or higher ([Download](https://nodejs.org/))
- **npm** 9.0.0 or higher (comes with Node.js)
- **PostgreSQL** 12 or higher ([Download](https://www.postgresql.org/download/))
- **Git** ([Download](https://git-scm.com/))
- A code editor (VS Code recommended)

### Verify Installation

```bash
node --version    # Should be v18.0.0 or higher
npm --version     # Should be 9.0.0 or higher
psql --version    # Should be 12 or higher
git --version     # Should be 2.0 or higher
```

## 🚀 5-Minute Quick Start

### 1. Clone the Repository

```bash
git clone https://github.com/yourusername/fama-world.git
cd fama-world
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Setup Database

```bash
# Create database
createdb fama_world

# Run migrations
npm run migrate --workspace=backend

# Seed sample data (optional)
npm run seed --workspace=backend
```

### 4. Configure Environment

```bash
# Copy environment template
cp .env.example .env

# Edit .env with your values (optional for local development)
# Default values work for local development
```

### 5. Start Development Servers

```bash
npm run dev
```

**That's it!** Your application is now running:

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000/api
- **Database**: localhost:5432

## 📱 First Steps

### 1. Browse Products

1. Open http://localhost:3000
2. Click on "Products" or browse categories
3. View product listings

### 2. Add to Cart

1. Click on a product
2. Click "Add to Cart"
3. View cart (shopping cart icon)

### 3. Checkout

1. Click "Proceed to Checkout"
2. Enter customer information
3. Select payment method:
   - **Pay on Delivery**: Order created immediately
   - **M-PESA**: Simulated payment (sandbox mode)

### 4. Test M-PESA (Sandbox)

For testing M-PESA in sandbox mode:

- Phone: `254708374149`
- Amount: Any amount
- PIN: `123456`

## 🛠️ Development Workflow

### Project Structure

```
fama-world/
├── frontend/          # Next.js app (port 3000)
├── backend/           # Express API (port 5000)
└── docs/              # Documentation
```

### Useful Commands

```bash
# Development
npm run dev                    # Start both servers
npm run dev --workspace=frontend  # Frontend only
npm run dev --workspace=backend   # Backend only

# Building
npm run build                  # Build both
npm run build --workspace=frontend
npm run build --workspace=backend

# Testing
npm test                       # Run all tests
npm test --workspace=backend
npm test --workspace=frontend

# Database
npm run migrate --workspace=backend  # Run migrations
npm run seed --workspace=backend     # Seed data

# Linting
npm run lint                   # Lint all
npm run lint --workspace=frontend
npm run lint --workspace=backend
```

## 🔧 Configuration

### Environment Variables

Key variables for local development:

```env
# Frontend
NEXT_PUBLIC_API_URL=http://localhost:5000/api

# Backend
DB_HOST=localhost
DB_NAME=fama_world
DB_USER=postgres
DB_PASSWORD=postgres

# M-PESA (Sandbox)
MPESA_ENVIRONMENT=sandbox
MPESA_CONSUMER_KEY=your_key
MPESA_CONSUMER_SECRET=your_secret
```

See [.env.example](./.env.example) for all variables.

## 📚 Documentation

| Document | Purpose |
|----------|---------|
| [SETUP.md](./SETUP.md) | Detailed setup guide |
| [PRODUCTION_README.md](./PRODUCTION_README.md) | Production overview |
| [PROJECT_SUMMARY.md](./PROJECT_SUMMARY.md) | Project overview |
| [docs/MPESA.md](./docs/MPESA.md) | M-PESA integration |
| [docs/API.md](./docs/API.md) | API reference |
| [docs/DEPLOYMENT.md](./docs/DEPLOYMENT.md) | Deployment guide |

## 🐛 Troubleshooting

### Port Already in Use

```bash
# Find process using port
lsof -i :3000    # Frontend
lsof -i :5000    # Backend

# Kill process
kill -9 <PID>
```

### Database Connection Error

```bash
# Check PostgreSQL is running
psql -U postgres -c "SELECT 1"

# Check database exists
psql -l | grep fama_world

# Create database if missing
createdb fama_world
```

### Dependencies Not Installing

```bash
# Clear cache
npm cache clean --force

# Delete node_modules
rm -rf node_modules package-lock.json

# Reinstall
npm install
```

### Port 5432 Already in Use

```bash
# PostgreSQL might be running on different port
# Update DB_PORT in .env
DB_PORT=5433
```

## 🎯 Next Steps

1. **Explore the Code**
   - Check `frontend/pages/` for page structure
   - Check `backend/src/routes/` for API endpoints
   - Review `backend/src/db/schema.sql` for database design

2. **Make Changes**
   - Edit files in `frontend/` or `backend/`
   - Changes auto-reload in development
   - Check console for errors

3. **Add Features**
   - Create new pages in `frontend/pages/`
   - Add new routes in `backend/src/routes/`
   - Update database schema if needed

4. **Test Your Changes**
   - Test frontend at http://localhost:3000
   - Test API at http://localhost:5000/api
   - Check browser console for errors

## 📖 Learning Resources

### Frontend
- [Next.js Documentation](https://nextjs.org/docs)
- [React Documentation](https://react.dev)
- [Tailwind CSS](https://tailwindcss.com/docs)

### Backend
- [Express.js Guide](https://expressjs.com/)
- [PostgreSQL Documentation](https://www.postgresql.org/docs/)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)

### Payment Integration
- [Safaricom Daraja API](https://developer.safaricom.co.ke/docs)
- [M-PESA Integration Guide](./docs/MPESA.md)

## 🆘 Getting Help

### Common Issues

1. **"Cannot find module"**
   - Run `npm install`
   - Restart development server

2. **"Port already in use"**
   - Change port in environment variables
   - Or kill existing process

3. **"Database connection failed"**
   - Ensure PostgreSQL is running
   - Check database credentials in `.env`

4. **"M-PESA not working"**
   - Check credentials in `.env`
   - Verify callback URL
   - Check backend logs

### Getting Support

- 📖 Check [SETUP.md](./SETUP.md) for detailed setup
- 📚 Read [docs/API.md](./docs/API.md) for API details
- 🔍 Search GitHub issues
- 💬 Open a new issue with details

## ✅ Verification Checklist

After setup, verify everything works:

- [ ] Frontend loads at http://localhost:3000
- [ ] Backend API responds at http://localhost:5000/api/products
- [ ] Database is connected (no errors in console)
- [ ] Can add products to cart
- [ ] Can proceed to checkout
- [ ] Can see order confirmation

## 🎉 You're Ready!

You now have a fully functional e-commerce platform running locally. Start exploring and building!

### Quick Links

- 🏠 [Home Page](http://localhost:3000)
- 🛍️ [Products](http://localhost:3000/products)
- 🛒 [Cart](http://localhost:3000/cart)
- 📚 [API Docs](./docs/API.md)
- 🚀 [Deployment Guide](./docs/DEPLOYMENT.md)

---

**Happy coding!** 🚀

For detailed information, see the full [SETUP.md](./SETUP.md) guide.
