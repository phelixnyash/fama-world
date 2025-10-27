// User types
export interface User {
  id: string;
  email: string;
  password_hash: string;
  full_name?: string;
  phone?: string;
  is_admin: boolean;
  created_at: Date;
  updated_at: Date;
}

// Product types
export interface Product {
  id: string;
  title: string;
  slug: string;
  description?: string;
  short_description?: string;
  price: number;
  currency: string;
  sku: string;
  stock: number;
  category: string;
  images: string[];
  attributes?: Record<string, any>;
  created_at: Date;
  updated_at: Date;
}

// Order types
export interface Order {
  id: string;
  order_number: string;
  user_id?: string;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  shipping_address?: string;
  total_amount: number;
  currency: string;
  status: OrderStatus;
  payment_method: PaymentMethod;
  payment_status: PaymentStatus;
  mpesa_checkout_request_id?: string;
  mpesa_merchant_request_id?: string;
  notes?: string;
  created_at: Date;
  updated_at: Date;
}

export interface OrderItem {
  id: string;
  order_id: string;
  product_id: string;
  quantity: number;
  unit_price: number;
  subtotal: number;
  created_at: Date;
}

export type OrderStatus = 
  | 'PENDING_PAYMENT' 
  | 'PENDING_COD' 
  | 'PAID' 
  | 'PROCESSING' 
  | 'SHIPPED' 
  | 'DELIVERED' 
  | 'CANCELLED';

export type PaymentMethod = 'MPESA' | 'COD';
export type PaymentStatus = 'PENDING' | 'COMPLETED' | 'FAILED' | 'REFUNDED';

// Request/Response types
export interface CreateOrderRequest {
  items: Array<{
    productId: string;
    quantity: number;
  }>;
  customer: {
    name: string;
    email: string;
    phone: string;
  };
  paymentMethod: PaymentMethod;
  shippingAddress?: string;
}

export interface CreateOrderResponse {
  orderId: string;
  orderNumber: string;
  status: OrderStatus;
  mpesa?: {
    checkoutRequestId: string;
  };
}

// M-PESA types
export interface MpesaSTKPushRequest {
  BusinessShortCode: string;
  Password: string;
  Timestamp: string;
  TransactionType: string;
  Amount: number;
  PartyA: string;
  PartyB: string;
  PhoneNumber: string;
  CallBackURL: string;
  AccountReference: string;
  TransactionDesc: string;
}

export interface MpesaCallbackPayload {
  Body: {
    stkCallback: {
      MerchantRequestID: string;
      CheckoutRequestID: string;
      ResultCode: number;
      ResultDesc: string;
      CallbackMetadata?: {
        Item: Array<{
          Name: string;
          Value: any;
        }>;
      };
    };
  };
}

// Cart types
export interface CartItem {
  productId: string;
  quantity: number;
}

export interface Cart {
  id: string;
  sessionId?: string;
  userId?: string;
  items: CartItem[];
  createdAt: Date;
  updatedAt: Date;
}
