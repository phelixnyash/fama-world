# M-PESA Integration Guide

Complete guide for integrating M-PESA payments using Safaricom Daraja API.

## Table of Contents

1. [Overview](#overview)
2. [Setup](#setup)
3. [Implementation](#implementation)
4. [Testing](#testing)
5. [Troubleshooting](#troubleshooting)

## Overview

### What is M-PESA?

M-PESA is a mobile money service operated by Safaricom Kenya that allows users to send and receive money using their mobile phones.

### Payment Flow

1. Customer selects M-PESA as payment method
2. Backend initiates STK Push to customer's phone
3. Customer enters M-PESA PIN on their phone
4. Daraja API sends callback to backend
5. Backend updates order status
6. Customer receives confirmation

## Setup

### 1. Register on Daraja

1. Visit [Safaricom Daraja Portal](https://developer.safaricom.co.ke/)
2. Create a new account or login
3. Create a new application
4. Get your credentials:
   - Consumer Key
   - Consumer Secret
   - Shortcode (Business Till Number)
   - Passkey

### 2. Environment Configuration

```env
# Sandbox (Development)
MPESA_ENVIRONMENT=sandbox
MPESA_CONSUMER_KEY=your_sandbox_consumer_key
MPESA_CONSUMER_SECRET=your_sandbox_consumer_secret
MPESA_SHORTCODE=174379
MPESA_PASSKEY=bfb279f9aa9bdbcf158e97dd1a503b30
MPESA_CALLBACK_URL=http://localhost:5000/api/mpesa/callback

# Production
MPESA_ENVIRONMENT=production
MPESA_CONSUMER_KEY=your_production_consumer_key
MPESA_CONSUMER_SECRET=your_production_consumer_secret
MPESA_SHORTCODE=your_business_shortcode
MPESA_PASSKEY=your_production_passkey
MPESA_CALLBACK_URL=https://yourdomain.com/api/mpesa/callback
```

### 3. Configure Callback URL

1. Log in to Daraja Portal
2. Go to your application settings
3. Set Callback URL to: `https://yourdomain.com/api/mpesa/callback`
4. Save changes

## Implementation

### Backend Implementation

#### 1. M-PESA Service (`src/services/mpesa.service.ts`)

```typescript
// Get OAuth Token
const token = await mpesaService.getAccessToken();

// Initiate STK Push
const result = await mpesaService.initiateSTKPush(
  phoneNumber,      // 254712345678
  amount,           // 1000
  orderNumber,      // ORD-123456
  description       // "Order payment"
);

// Query Payment Status
const status = await mpesaService.querySTKPushStatus(
  checkoutRequestId,
  merchantRequestId
);

// Handle Callback
const callbackResult = mpesaService.handleCallback(payload);
```

#### 2. Order Creation with M-PESA

```typescript
// POST /api/orders
{
  "items": [
    { "productId": "id1", "quantity": 2 }
  ],
  "customer": {
    "name": "John Doe",
    "email": "john@example.com",
    "phone": "+254712345678"
  },
  "paymentMethod": "MPESA"
}
```

**Response:**
```json
{
  "orderId": "uuid",
  "orderNumber": "ORD-1234567890",
  "status": "PENDING_PAYMENT",
  "mpesa": {
    "checkoutRequestId": "ws_CO_..."
  }
}
```

#### 3. Callback Handler

```typescript
// POST /api/mpesa/callback
// Daraja sends callback with payment result

// Success Callback (ResultCode: 0)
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

// Failure Callback (ResultCode: 1)
{
  "Body": {
    "stkCallback": {
      "MerchantRequestID": "...",
      "CheckoutRequestID": "...",
      "ResultCode": 1,
      "ResultDesc": "Bad request - Invalid parameters."
    }
  }
}
```

### Frontend Implementation

#### 1. Checkout Page

```typescript
// pages/checkout.tsx
const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();
  
  // Create order
  const response = await axios.post('/api/orders', {
    items: cart,
    customer: formData,
    paymentMethod: 'MPESA'
  });

  if (response.data.mpesa) {
    // Redirect to payment status page
    router.push(`/payment-status?orderId=${response.data.orderId}`);
  }
};
```

#### 2. Payment Status Page

```typescript
// pages/payment-status.tsx
const checkPaymentStatus = async () => {
  const response = await axios.post('/api/mpesa/query-status', {
    orderId
  });

  if (response.data.paymentStatus === 'COMPLETED') {
    // Payment successful
    router.push(`/order-confirmation?orderNumber=${orderNumber}`);
  }
};

// Poll every 3 seconds
useEffect(() => {
  const interval = setInterval(checkPaymentStatus, 3000);
  return () => clearInterval(interval);
}, []);
```

## Testing

### Sandbox Testing

#### Test Credentials

- **Phone Number**: 254708374149
- **Amount**: Any amount (1-100,000)
- **PIN**: 123456

#### Test Scenarios

1. **Successful Payment**
   - Phone: 254708374149
   - Amount: 1000
   - PIN: 123456
   - Result: Payment successful

2. **Failed Payment**
   - Phone: 254708374149
   - Amount: 1
   - PIN: 123456
   - Result: Payment failed

3. **Timeout**
   - Phone: 254708374149
   - Amount: 100
   - No PIN entered
   - Result: Timeout after 60 seconds

### Manual Testing Steps

1. **Create Order**
   ```bash
   curl -X POST http://localhost:5000/api/orders \
     -H "Content-Type: application/json" \
     -d '{
       "items": [{"productId": "1", "quantity": 1}],
       "customer": {
         "name": "Test User",
         "email": "test@example.com",
         "phone": "+254708374149"
       },
       "paymentMethod": "MPESA"
     }'
   ```

2. **Check Payment Status**
   ```bash
   curl -X POST http://localhost:5000/api/mpesa/query-status \
     -H "Content-Type: application/json" \
     -d '{"orderId": "order-uuid"}'
   ```

3. **Simulate Callback**
   ```bash
   curl -X POST http://localhost:5000/api/mpesa/callback \
     -H "Content-Type: application/json" \
     -d '{
       "Body": {
         "stkCallback": {
           "MerchantRequestID": "...",
           "CheckoutRequestID": "...",
           "ResultCode": 0,
           "ResultDesc": "Success"
         }
       }
     }'
   ```

## Production Deployment

### 1. Get Production Credentials

1. Contact Safaricom Business Support
2. Apply for production credentials
3. Provide:
   - Business registration details
   - Website URL
   - Expected transaction volume
   - Use case description

### 2. Update Environment Variables

```env
MPESA_ENVIRONMENT=production
MPESA_CONSUMER_KEY=production_key
MPESA_CONSUMER_SECRET=production_secret
MPESA_SHORTCODE=your_shortcode
MPESA_PASSKEY=production_passkey
MPESA_CALLBACK_URL=https://yourdomain.com/api/mpesa/callback
```

### 3. Security Checklist

- [ ] HTTPS enabled on callback URL
- [ ] Callback URL is publicly accessible
- [ ] Validate callback signature
- [ ] Implement request logging
- [ ] Monitor for failed payments
- [ ] Set up alerts for errors
- [ ] Regular security audits

### 4. Testing in Production

1. Start with small transaction amounts
2. Monitor all transactions
3. Verify email notifications
4. Check order status updates
5. Test error scenarios

## Troubleshooting

### Common Issues

#### 1. "Invalid Consumer Key/Secret"
- Verify credentials in `.env`
- Check credentials match your app
- Ensure no extra spaces in credentials

#### 2. "Invalid Phone Number"
- Phone must be in format: 254XXXXXXXXX
- Remove leading 0 if present
- Ensure 12 digits total

#### 3. "Callback Not Received"
- Verify callback URL is publicly accessible
- Check firewall rules
- Ensure URL is HTTPS in production
- Check backend logs for errors

#### 4. "STK Push Not Appearing"
- Verify phone number is valid
- Check M-PESA is active on phone
- Ensure sufficient balance
- Try with test credentials first

#### 5. "Payment Status Not Updating"
- Check callback handler is working
- Verify database connection
- Check email service configuration
- Review backend logs

### Debug Logging

Enable debug logging in `mpesa.service.ts`:

```typescript
console.log('M-PESA Request:', payload);
console.log('M-PESA Response:', response.data);
console.log('Callback Received:', callbackData);
```

### Monitoring

Monitor these metrics:

- Transaction success rate
- Average transaction time
- Failed payment reasons
- Callback response times
- Email delivery status

## Support

For issues or questions:

1. Check [Safaricom Daraja Documentation](https://developer.safaricom.co.ke/docs)
2. Review backend logs
3. Contact Safaricom support
4. Open GitHub issue

---

**Last Updated**: October 2024
**Version**: 1.0.0
