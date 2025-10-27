import express from 'express';
import {
  createOrder,
  getOrder,
  getOrderByNumber,
  retryMpesaPayment,
} from '../controllers/orders.controller.js';

const router = express.Router();

// Create order
router.post('/', createOrder);

// Get order by ID
router.get('/:orderId', getOrder);

// Get order by order number
router.get('/number/:orderNumber', getOrderByNumber);

// Retry M-PESA payment
router.post('/:orderId/retry-payment', retryMpesaPayment);

export default router;
