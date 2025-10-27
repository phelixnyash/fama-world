import express, { Request, Response } from 'express';
import { pool } from '../server.js';
import mpesaService from '../services/mpesa.service.js';
import emailService from '../services/email.service.js';

const router = express.Router();

/**
 * M-PESA Callback Handler
 * This endpoint receives callbacks from Daraja API after STK Push
 */
router.post('/callback', async (req: Request, res: Response) => {
  try {
    console.log('M-PESA Callback received:', JSON.stringify(req.body, null, 2));

    // Acknowledge receipt immediately
    res.json({ ResultCode: 0, ResultDesc: 'Callback received' });

    // Process callback asynchronously
    const callbackData = req.body;

    if (!callbackData.Body || !callbackData.Body.stkCallback) {
      console.error('Invalid callback format');
      return;
    }

    const callback = callbackData.Body.stkCallback;
    const checkoutRequestId = callback.CheckoutRequestID;
    const resultCode = callback.ResultCode;

    // Find order by checkout request ID
    const orderResult = await pool.query(
      'SELECT * FROM orders WHERE mpesa_checkout_request_id = $1',
      [checkoutRequestId]
    );

    if (orderResult.rows.length === 0) {
      console.error(`Order not found for checkout request: ${checkoutRequestId}`);
      return;
    }

    const order = orderResult.rows[0];

    if (resultCode === 0) {
      // Payment successful
      console.log(`Payment successful for order: ${order.order_number}`);

      // Extract M-PESA receipt number
      let mpesaReceiptNumber = null;
      if (callback.CallbackMetadata && callback.CallbackMetadata.Item) {
        const items = callback.CallbackMetadata.Item;
        const receiptItem = items.find((item: any) => item.Name === 'MpesaReceiptNumber');
        if (receiptItem) {
          mpesaReceiptNumber = receiptItem.Value;
        }
      }

      // Update order status
      await pool.query(
        `UPDATE orders 
        SET status = $1, payment_status = $2, updated_at = CURRENT_TIMESTAMP
        WHERE id = $3`,
        ['PROCESSING', 'COMPLETED', order.id]
      );

      // Send payment confirmation email
      await emailService.sendPaymentConfirmation(order, mpesaReceiptNumber);

      // Send admin notification
      const adminHtml = `
        <p>Payment received for order ${order.order_number}</p>
        <p>Amount: KES ${order.total_amount}</p>
        ${mpesaReceiptNumber ? `<p>M-PESA Receipt: ${mpesaReceiptNumber}</p>` : ''}
      `;

      await pool.query(
        `INSERT INTO audit_logs (action, entity_type, entity_id, changes)
        VALUES ($1, $2, $3, $4)`,
        ['PAYMENT_RECEIVED', 'ORDER', order.id, JSON.stringify({ mpesaReceiptNumber })]
      );
    } else {
      // Payment failed
      console.log(`Payment failed for order: ${order.order_number}, Result Code: ${resultCode}`);

      // Update order status
      await pool.query(
        `UPDATE orders 
        SET payment_status = $1, updated_at = CURRENT_TIMESTAMP
        WHERE id = $2`,
        ['FAILED', order.id]
      );

      // Restore product stock
      const itemsResult = await pool.query(
        'SELECT product_id, quantity FROM order_items WHERE order_id = $1',
        [order.id]
      );

      for (const item of itemsResult.rows) {
        await pool.query(
          'UPDATE products SET stock = stock + $1 WHERE id = $2',
          [item.quantity, item.product_id]
        );
      }

      // Send failure notification to customer
      const failureHtml = `
        <p>Your payment for order ${order.order_number} was not successful.</p>
        <p>Please try again or contact our support team.</p>
      `;

      await pool.query(
        `INSERT INTO audit_logs (action, entity_type, entity_id, changes)
        VALUES ($1, $2, $3, $4)`,
        ['PAYMENT_FAILED', 'ORDER', order.id, JSON.stringify({ resultCode: callback.ResultCode })]
      );
    }
  } catch (error: any) {
    console.error('M-PESA callback error:', error);
    // Still acknowledge to prevent retries
    res.json({ ResultCode: 0, ResultDesc: 'Callback processed' });
  }
});

/**
 * Query M-PESA payment status
 */
router.post('/query-status', async (req: Request, res: Response) => {
  try {
    const { orderId } = req.body;

    if (!orderId) {
      return res.status(400).json({ error: 'Order ID is required' });
    }

    const orderResult = await pool.query('SELECT * FROM orders WHERE id = $1', [orderId]);

    if (orderResult.rows.length === 0) {
      return res.status(404).json({ error: 'Order not found' });
    }

    const order = orderResult.rows[0];

    if (!order.mpesa_checkout_request_id) {
      return res.status(400).json({ error: 'No M-PESA payment initiated for this order' });
    }

    try {
      const status = await mpesaService.querySTKPushStatus(
        order.mpesa_checkout_request_id,
        order.mpesa_merchant_request_id
      );

      res.json({
        orderNumber: order.order_number,
        paymentStatus: order.payment_status,
        queryResult: status,
      });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  } catch (error: any) {
    console.error('Query status error:', error);
    res.status(500).json({ error: 'Failed to query payment status' });
  }
});

export default router;
