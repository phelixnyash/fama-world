# Fama World Architecture

Comprehensive technical architecture documentation for Fama World e-commerce platform.

## System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                        Client Layer                         │
│  ┌──────────────────────────────────────────────────────┐  │
│  │  Web Browser (Next.js Frontend)                      │  │
│  │  - Pages: Home, Products, Cart, Checkout, Orders    │  │
│  │  - Components: Header, Footer, ProductCard, etc.    │  │
│  │  - State: Zustand (Cart), localStorage              │  │
│  └──────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
                            ↕ HTTP/HTTPS
┌─────────────────────────────────────────────────────────────┐
│                    API Gateway Layer                        │
│  ┌──────────────────────────────────────────────────────┐  │
│  │  Nginx / Express (Port 5000)                         │  │
│  │  - CORS handling                                     │  │
│  │  - Rate limiting                                     │  │
│  │  - Request logging                                   │  │
│  │  - SSL/TLS termination                               │  │
│  └──────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
                            ↕
┌─────────────────────────────────────────────────────────────┐
│                  Application Layer                          │
│  ┌──────────────────────────────────────────────────────┐  │
│  │  Express.js Backend (TypeScript)                     │  │
│  │                                                      │  │
│  │  Routes:                                             │  │
│  │  ├─ /products      - Product management             │  │
│  │  ├─ /orders        - Order processing               │  │
│  │  ├─ /auth          - Authentication                 │  │
│  │  ├─ /mpesa         - Payment processing             │  │
│  │  └─ /admin         - Admin operations               │  │
│  │                                                      │  │
│  │  Controllers:                                        │  │
│  │  ├─ ProductController                               │  │
│  │  ├─ OrderController                                 │  │
│  │  ├─ AuthController                                  │  │
│  │  └─ AdminController                                 │  │
│  │                                                      │  │
│  │  Services:                                           │  │
│  │  ├─ MpesaService (Daraja API)                       │  │
│  │  ├─ EmailService (Nodemailer)                       │  │
│  │  └─ AuthService (JWT)                               │  │
│  └──────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
                            ↕
┌─────────────────────────────────────────────────────────────┐
│                   Data Layer                                │
│  ┌──────────────────────────────────────────────────────┐  │
│  │  PostgreSQL Database                                 │  │
│  │                                                      │  │
│  │  Tables:                                             │  │
│  │  ├─ users          - User accounts                  │  │
│  │  ├─ products       - Product catalog                │  │
│  │  ├─ categories     - Product categories             │  │
│  │  ├─ orders         - Customer orders                │  │
│  │  ├─ order_items    - Order line items               │  │
│  │  ├─ carts          - Shopping carts                 │  │
│  │  ├─ wishlist       - User wishlists                 │  │
│  │  └─ audit_logs     - System audit trail             │  │
│  └──────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
                            ↕
┌─────────────────────────────────────────────────────────────┐
│              External Services                              │
│  ┌──────────────────────────────────────────────────────┐  │
│  │  Safaricom Daraja API (M-PESA)                       │  │
│  │  ├─ OAuth Token Generation                          │  │
│  │  ├─ STK Push Initiation                             │  │
│  │  └─ Payment Status Query                            │  │
│  └──────────────────────────────────────────────────────┘  │
│  ┌──────────────────────────────────────────────────────┐  │
│  │  Email Service (SendGrid / SMTP)                     │  │
│  │  ├─ Order Confirmations                             │  │
│  │  ├─ Payment Notifications                           │  │
│  │  └─ Admin Alerts                                    │  │
│  └──────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
```

## Component Architecture

### Frontend Components

```
App
├── Header
│   ├── Logo
│   ├── SearchBar
│   ├── Navigation
│   └── CartIcon
├── Main Content
│   ├── HeroSlider
│   ├── ProductGrid
│   │   └── ProductCard (multiple)
│   │       ├── ProductImage
│   │       ├── ProductInfo
│   │       ├── PriceDisplay
│   │       └── AddToCartButton
│   └── CategorySection
└── Footer
    ├── CompanyInfo
    ├── QuickLinks
    ├── CustomerService
    └── ContactInfo
```

### Backend Route Structure

```
/api
├── /products
│   ├── GET /                    - List products
│   ├── GET /:productId          - Get product
│   ├── GET /slug/:slug          - Get by slug
│   └── GET /featured/all        - Featured products
├── /orders
│   ├── POST /                   - Create order
│   ├── GET /:orderId            - Get order
│   ├── GET /number/:orderNumber - Get by number
│   └── POST /:orderId/retry-payment - Retry payment
├── /mpesa
│   ├── POST /callback           - Payment callback
│   └── POST /query-status       - Query status
├── /auth
│   ├── POST /register           - Register user
│   ├── POST /login              - Login user
│   └── POST /verify             - Verify token
└── /admin
    ├── GET /orders              - List orders
    ├── PATCH /orders/:orderId   - Update order
    ├── POST /products           - Create product
    ├── PATCH /products/:id      - Update product
    ├── DELETE /products/:id     - Delete product
    └── GET /reports/sales       - Sales report
```

## Data Flow Diagrams

### Product Browsing Flow

```
User                Frontend              Backend              Database
 │                    │                    │                    │
 ├─ Browse ──────────→│                    │                    │
 │                    ├─ GET /products ───→│                    │
 │                    │                    ├─ Query products ──→│
 │                    │                    │←─ Product list ────┤
 │                    │←─ JSON response ───┤                    │
 │←─ Display products─┤                    │                    │
 │                    │                    │                    │
```

### Order Creation Flow

```
User                Frontend              Backend              Database
 │                    │                    │                    │
 ├─ Checkout ────────→│                    │                    │
 │                    ├─ POST /orders ────→│                    │
 │                    │                    ├─ Validate items ──→│
 │                    │                    │←─ Stock check ─────┤
 │                    │                    ├─ Create order ────→│
 │                    │                    │←─ Order created ───┤
 │                    │←─ Order details ───┤                    │
 │←─ Confirmation ────┤                    │                    │
 │                    │                    │                    │
```

### M-PESA Payment Flow

```
User Phone          Frontend              Backend              Daraja API
    │                   │                    │                    │
    │                   ├─ POST /orders ────→│                    │
    │                   │                    ├─ Get Token ───────→│
    │                   │                    │←─ Token ───────────┤
    │                   │                    ├─ STK Push ────────→│
    │                   │                    │←─ CheckoutReqID ───┤
    │                   │←─ Payment page ────┤                    │
    │←─ STK Prompt ─────┤                    │                    │
    │                   │                    │                    │
    ├─ Enter PIN ──────→│                    │                    │
    │                   │                    │                    │
    │                   │                    │←─ Callback ────────┤
    │                   │                    ├─ Update order     │
    │                   │                    ├─ Send email       │
    │                   │                    │                    │
    │                   │←─ Success ─────────┤                    │
    │←─ Confirmation ───┤                    │                    │
```

## Database Schema

### Entity Relationship Diagram

```
┌─────────────┐
│   users     │
├─────────────┤
│ id (PK)     │
│ email       │
│ password    │
│ full_name   │
│ is_admin    │
└──────┬──────┘
       │
       ├─────────────────┬──────────────────┐
       │                 │                  │
       ▼                 ▼                  ▼
┌─────────────┐  ┌──────────────┐  ┌──────────────┐
│   orders    │  │   wishlist   │  │    carts     │
├─────────────┤  ├──────────────┤  ├──────────────┤
│ id (PK)     │  │ id (PK)      │  │ id (PK)      │
│ user_id (FK)│  │ user_id (FK) │  │ user_id (FK) │
│ order_num   │  │ product_id   │  │ items (JSON) │
│ total_amt   │  │              │  │              │
│ status      │  └──────────────┘  └──────────────┘
│ payment_mth │
└──────┬──────┘
       │
       ▼
┌──────────────────┐
│  order_items     │
├──────────────────┤
│ id (PK)          │
│ order_id (FK)    │
│ product_id (FK)  │
│ quantity         │
│ unit_price       │
└────────┬─────────┘
         │
         ▼
┌──────────────┐
│  products    │
├──────────────┤
│ id (PK)      │
│ title        │
│ slug         │
│ price        │
│ stock        │
│ category     │
│ images       │
└──────────────┘
```

## Authentication Flow

```
┌─────────────────────────────────────────────────────────┐
│                  Authentication Flow                    │
└─────────────────────────────────────────────────────────┘

1. User Registration
   ├─ POST /auth/register
   ├─ Hash password with bcrypt
   ├─ Store in database
   └─ Return JWT token

2. User Login
   ├─ POST /auth/login
   ├─ Verify email exists
   ├─ Compare password hash
   ├─ Generate JWT token
   └─ Return token to client

3. Protected Requests
   ├─ Include token in Authorization header
   ├─ Backend verifies token signature
   ├─ Extract user info from token
   └─ Process request

4. Token Expiration
   ├─ Token expires after 7 days
   ├─ User must login again
   └─ New token issued
```

## Error Handling Architecture

```
┌──────────────────────────────────────────┐
│         Error Handling Pipeline          │
└──────────────────────────────────────────┘

Request
  │
  ▼
Validation Middleware
  ├─ Check required fields
  ├─ Validate data types
  └─ Return 400 if invalid
  │
  ▼
Authentication Middleware
  ├─ Verify JWT token
  ├─ Check user permissions
  └─ Return 401/403 if unauthorized
  │
  ▼
Route Handler
  ├─ Process request
  ├─ Catch errors
  └─ Return 500 if error
  │
  ▼
Error Handler Middleware
  ├─ Log error
  ├─ Format error response
  └─ Return to client
```

## Caching Strategy

### Frontend Caching
- **localStorage**: Shopping cart
- **Browser Cache**: Static assets (images, CSS, JS)
- **HTTP Cache**: API responses with cache headers

### Backend Caching
- **Database Query Cache**: Frequently accessed products
- **API Response Cache**: Product listings
- **M-PESA Token Cache**: OAuth tokens (3500 seconds)

## Security Architecture

```
┌─────────────────────────────────────────────────────────┐
│              Security Layers                            │
└─────────────────────────────────────────────────────────┘

1. Transport Security
   ├─ HTTPS/TLS encryption
   ├─ Certificate validation
   └─ Secure headers (HSTS, CSP)

2. Application Security
   ├─ Input validation
   ├─ SQL injection prevention
   ├─ XSS protection
   └─ CSRF tokens

3. Authentication
   ├─ JWT tokens
   ├─ Password hashing (bcrypt)
   ├─ Rate limiting
   └─ Session management

4. Authorization
   ├─ Role-based access (admin/user)
   ├─ Resource ownership checks
   └─ Permission validation

5. Data Security
   ├─ Encrypted passwords
   ├─ Secure payment data handling
   ├─ PII protection
   └─ Audit logging
```

## Deployment Architecture

### Development Environment
```
Localhost
├─ Frontend (port 3000)
├─ Backend (port 5000)
└─ PostgreSQL (port 5432)
```

### Production Environment
```
┌─────────────────────────────────────────┐
│         CDN / CloudFront                │
│  (Static assets, images)                │
└──────────────┬──────────────────────────┘
               │
┌──────────────▼──────────────────────────┐
│    Load Balancer / Reverse Proxy        │
│  (Nginx, CloudFlare)                    │
└──────────────┬──────────────────────────┘
               │
       ┌───────┴────────┐
       │                │
┌──────▼──────┐  ┌──────▼──────┐
│  Frontend   │  │  Backend    │
│ (Vercel)    │  │ (Railway)   │
└─────────────┘  └──────┬──────┘
                        │
                 ┌──────▼──────┐
                 │ PostgreSQL  │
                 │ (AWS RDS)   │
                 └─────────────┘
```

## Scalability Considerations

### Horizontal Scaling
- Multiple backend instances behind load balancer
- Database read replicas for reporting
- CDN for static content distribution

### Vertical Scaling
- Increase server resources (CPU, RAM)
- Database optimization and indexing
- Connection pooling

### Caching Layer
- Redis for session management
- Memcached for query results
- Browser caching for static assets

## Performance Optimization

### Frontend
- Code splitting by route
- Image lazy loading
- CSS minification
- JavaScript bundling

### Backend
- Database query optimization
- Connection pooling
- Response compression (gzip)
- API caching

### Database
- Proper indexing
- Query optimization
- Partitioning large tables
- Regular maintenance (VACUUM, ANALYZE)

---

**Last Updated**: October 2024
**Version**: 1.0.0
