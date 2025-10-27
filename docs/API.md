# API Documentation

Complete API reference for Fama World e-commerce platform.

## Base URL

- **Development**: `http://localhost:5000/api`
- **Production**: `https://api.famaworld.com/api`

## Authentication

Most endpoints require JWT authentication. Include token in header:

```
Authorization: Bearer <jwt_token>
```

## Response Format

All responses are JSON:

```json
{
  "data": {},
  "error": null,
  "status": 200
}
```

Error responses:

```json
{
  "error": "Error message",
  "status": 400
}
```

---

## Products

### List Products

```
GET /products
```

**Query Parameters:**
- `page` (integer, default: 1)
- `limit` (integer, default: 20)
- `category` (string, optional)
- `search` (string, optional)

**Response:**
```json
{
  "data": [
    {
      "id": "uuid",
      "title": "iPhone 13 Pro",
      "slug": "iphone-13-pro",
      "price": 149999,
      "currency": "KES",
      "images": ["url1", "url2"],
      "stock": 10
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 100,
    "pages": 5
  }
}
```

### Get Product

```
GET /products/:productId
```

**Response:**
```json
{
  "id": "uuid",
  "title": "iPhone 13 Pro",
  "slug": "iphone-13-pro",
  "description": "...",
  "short_description": "...",
  "price": 149999,
  "sku": "IP13P-128",
  "stock": 10,
  "category": "smartphones",
  "images": ["url1", "url2"],
  "attributes": {
    "color": "black",
    "storage": "128GB"
  }
}
```

### Get Product by Slug

```
GET /products/slug/:slug
```

### Get Featured Products

```
GET /products/featured/all
```

---

## Orders

### Create Order

```
POST /orders
```

**Request Body:**
```json
{
  "items": [
    {
      "productId": "uuid",
      "quantity": 2
    }
  ],
  "customer": {
    "name": "John Doe",
    "email": "john@example.com",
    "phone": "+254712345678"
  },
  "paymentMethod": "MPESA",
  "shippingAddress": "123 Main St, Nairobi"
}
```

**Response:**
```json
{
  "orderId": "uuid",
  "orderNumber": "ORD-1234567890",
  "status": "PENDING_PAYMENT",
  "totalAmount": 299998,
  "mpesa": {
    "checkoutRequestId": "ws_CO_..."
  }
}
```

### Get Order

```
GET /orders/:orderId
```

**Response:**
```json
{
  "id": "uuid",
  "order_number": "ORD-1234567890",
  "customer_name": "John Doe",
  "customer_email": "john@example.com",
  "customer_phone": "+254712345678",
  "total_amount": 299998,
  "status": "PENDING_PAYMENT",
  "payment_method": "MPESA",
  "payment_status": "PENDING",
  "items": [
    {
      "id": "uuid",
      "product_id": "uuid",
      "quantity": 2,
      "unit_price": 149999,
      "subtotal": 299998
    }
  ],
  "created_at": "2024-10-27T10:00:00Z",
  "updated_at": "2024-10-27T10:00:00Z"
}
```

### Get Order by Number

```
GET /orders/number/:orderNumber
```

### Retry M-PESA Payment

```
POST /orders/:orderId/retry-payment
```

**Response:**
```json
{
  "success": true,
  "checkoutRequestId": "ws_CO_..."
}
```

---

## M-PESA

### M-PESA Callback

```
POST /mpesa/callback
```

**Request Body (from Daraja):**
```json
{
  "Body": {
    "stkCallback": {
      "MerchantRequestID": "...",
      "CheckoutRequestID": "...",
      "ResultCode": 0,
      "ResultDesc": "The service request has been processed successfully.",
      "CallbackMetadata": {
        "Item": [
          { "Name": "Amount", "Value": 1000 },
          { "Name": "MpesaReceiptNumber", "Value": "LHG31AL4V61" },
          { "Name": "PhoneNumber", "Value": 254712345678 }
        ]
      }
    }
  }
}
```

### Query Payment Status

```
POST /mpesa/query-status
```

**Request Body:**
```json
{
  "orderId": "uuid"
}
```

**Response:**
```json
{
  "orderNumber": "ORD-1234567890",
  "paymentStatus": "COMPLETED",
  "queryResult": {}
}
```

---

## Authentication

### Register

```
POST /auth/register
```

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "securepassword",
  "fullName": "John Doe"
}
```

**Response:**
```json
{
  "user": {
    "id": "uuid",
    "email": "user@example.com",
    "full_name": "John Doe"
  },
  "token": "eyJhbGciOiJIUzI1NiIs..."
}
```

### Login

```
POST /auth/login
```

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "securepassword"
}
```

**Response:**
```json
{
  "user": {
    "id": "uuid",
    "email": "user@example.com",
    "fullName": "John Doe",
    "isAdmin": false
  },
  "token": "eyJhbGciOiJIUzI1NiIs..."
}
```

### Verify Token

```
POST /auth/verify
```

**Request Body:**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIs..."
}
```

**Response:**
```json
{
  "valid": true,
  "user": {
    "userId": "uuid",
    "email": "user@example.com",
    "isAdmin": false
  }
}
```

---

## Admin (Requires Admin Token)

### List Orders

```
GET /admin/orders
```

**Query Parameters:**
- `page` (integer, default: 1)
- `limit` (integer, default: 20)
- `status` (string, optional)
- `paymentStatus` (string, optional)

### Update Order

```
PATCH /admin/orders/:orderId
```

**Request Body:**
```json
{
  "status": "PROCESSING",
  "paymentStatus": "COMPLETED",
  "notes": "Order is being prepared"
}
```

### Create Product

```
POST /admin/products
```

**Request Body:**
```json
{
  "title": "iPhone 13 Pro",
  "slug": "iphone-13-pro",
  "description": "...",
  "shortDescription": "...",
  "price": 149999,
  "sku": "IP13P-128",
  "stock": 10,
  "category": "smartphones",
  "images": ["url1", "url2"],
  "attributes": {
    "color": "black",
    "storage": "128GB"
  }
}
```

### Update Product

```
PATCH /admin/products/:productId
```

**Request Body:** (same as create, all fields optional)

### Delete Product

```
DELETE /admin/products/:productId
```

### Sales Report

```
GET /admin/reports/sales
```

**Query Parameters:**
- `startDate` (ISO date, optional)
- `endDate` (ISO date, optional)

**Response:**
```json
[
  {
    "date": "2024-10-27",
    "total_orders": 5,
    "total_revenue": 500000,
    "avg_order_value": 100000
  }
]
```

---

## Error Codes

| Code | Message | Solution |
|------|---------|----------|
| 400 | Bad Request | Check request body and parameters |
| 401 | Unauthorized | Provide valid JWT token |
| 403 | Forbidden | Admin access required |
| 404 | Not Found | Resource doesn't exist |
| 409 | Conflict | Resource already exists |
| 429 | Too Many Requests | Rate limit exceeded, wait before retry |
| 500 | Server Error | Contact support |

---

## Rate Limiting

- **General endpoints**: 100 requests per 15 minutes
- **Auth endpoints**: 5 requests per 15 minutes
- **M-PESA endpoints**: 50 requests per 15 minutes

---

## Pagination

All list endpoints support pagination:

```
GET /products?page=2&limit=20
```

Response includes:
```json
{
  "data": [...],
  "pagination": {
    "page": 2,
    "limit": 20,
    "total": 100,
    "pages": 5
  }
}
```

---

## Filtering

### By Category

```
GET /products?category=smartphones
```

### By Search

```
GET /products?search=iphone
```

### By Status

```
GET /admin/orders?status=PROCESSING&paymentStatus=COMPLETED
```

---

## Sorting

Default sorting is by `created_at DESC`. Custom sorting available on:

- Products: `created_at`, `price`
- Orders: `created_at`, `total_amount`

---

## Examples

### Create Order with M-PESA

```bash
curl -X POST http://localhost:5000/api/orders \
  -H "Content-Type: application/json" \
  -d '{
    "items": [
      {"productId": "123e4567-e89b-12d3-a456-426614174000", "quantity": 1}
    ],
    "customer": {
      "name": "John Doe",
      "email": "john@example.com",
      "phone": "+254712345678"
    },
    "paymentMethod": "MPESA"
  }'
```

### Get Order Status

```bash
curl -X GET http://localhost:5000/api/orders/123e4567-e89b-12d3-a456-426614174000 \
  -H "Authorization: Bearer <token>"
```

### List Products with Search

```bash
curl -X GET "http://localhost:5000/api/products?search=iphone&category=smartphones&page=1&limit=20"
```

---

**Last Updated**: October 2024
**Version**: 1.0.0
