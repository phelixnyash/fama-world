import { Request, Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { pool } from '../server.js';
import { CreateOrderRequest, Order, OrderItem } from '../types/index.js';
import mpesaService from '../services/mpesa.service.js';
import emailService from '../services/email.service.js';

/**
 * Create a new order
 */
export async function createOrder(req: Request, res: Response) {
  try {
    const { items, customer, paymentMethod, shippingAddress }: CreateOrderRequest = req.body;

    // Validate input
    if (!items || items.length === 0) {
      return res.status(400).json({ error: 'Order must contain at least one item' });
    }

    if (!customer || !customer.name || !customer.email || !customer.phone) {
      return res.status(400).json({ error: 'Customer information is incomplete' });
    }

    if (!paymentMethod || !['MPESA', 'COD'].includes(paymentMethod)) {
      return res.status(400).json({ error: 'Invalid payment method' });
    }

    const client = await pool.connect();

    try {
      await client.query('BEGIN');

      // Calculate total amount and validate stock
      let totalAmount = 0;
      const orderItems: Array<{ productId: string; quantity: number; unitPrice: number }> = [];

      for (const item of items) {
        const productResult = await client.query(
          'SELECT id, price, stock FROM products WHERE id = $1',
          [item.productId]
        );

        if (productResult.rows.length === 0) {
          throw new Error(`Product ${item.productId} not found`);
        }

        const product = productResult.rows[0];

        if (product.stock < item.quantity) {
          throw new Error(`Insufficient stock for product ${item.productId}`);
        }

        const subtotal = product.price * item.quantity;
        totalAmount += subtotal;

        orderItems.push({
          productId: item.productId,
          quantity: item.quantity,
          unitPrice: product.price,
        });

        // Update product stock
        await client.query(
          'UPDATE products SET stock = stock - $1 WHERE id = $2',
          [item.quantity, item.productId]
        );
      }

      // Create order
      const orderId = uuidv4();
      const orderNumber = `ORD-${Date.now()}`;
      const orderStatus = paymentMethod === 'MPESA' ? 'PENDING_PAYMENT' : 'PENDING_COD';

      const orderResult = await client.query(
        `INSERT INTO orders 
        (id, order_number, customer_name, customer_email, customer_phone, shipping_address, total_amount, status, payment_method, payment_status)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
        RETURNING *`,
        [
          orderId,
          orderNumber,
          customer.name,
          customer.email,
          customer.phone,
          shippingAddress || null,
          totalAmount,
          orderStatus,
          paymentMethod,
          'PENDING',
        ]
      );

      const order = orderResult.rows[0];

      // Create order items
      for (const item of orderItems) {
        await client.query(
          `INSERT INTO order_items (order_id, product_id, quantity, unit_price, subtotal)
          VALUES ($1, $2, $3, $4, $5)`,
          [orderId, item.productId, item.quantity, item.unitPrice, item.unitPrice * item.quantity]
        );
      }

      await client.query('COMMIT');

      // Get order items for email
      const itemsResult = await client.query(
        'SELECT * FROM order_items WHERE order_id = $1',
        [orderId]
      );

      const orderItems_data = itemsResult.rows;

      // Get products for email
      const productIds = orderItems_data.map((item: any) => item.product_id);
      const productsResult = await client.query(
        'SELECT id, title FROM products WHERE id = ANY($1)',
        [productIds]
      );

      const productsMap = new Map(productsResult.rows.map((p: any) => [p.id, p]));

      // Send confirmation emails
      await emailService.sendOrderConfirmation(order, orderItems_data, productsMap);
      await emailService.sendAdminNotification(order, orderItems_data);

      // Handle M-PESA payment initiation
      let mpesaResponse = null;

      if (paymentMethod === 'MPESA') {
        try {
          const mpesaResult = await mpesaService.initiateSTKPush(
            customer.phone,
            totalAmount,
            orderNumber,
            `Fama World Order ${orderNumber}`
          );

          // Update order with M-PESA details
          await pool.query(
            `UPDATE orders 
            SET mpesa_checkout_request_id = $1, mpesa_merchant_request_id = $2
            WHERE id = $3`,
            [mpesaResult.checkoutRequestId, mpesaResult.merchantRequestId, orderId]
          );

          mpesaResponse = {
            checkoutRequestId: mpesaResult.checkoutRequestId,
          };
        } catch (error: any) {
          console.error('M-PESA STK Push failed:', error);
          // Don't fail the order creation, just log the error
          // User can retry payment
        }
      }

      res.status(201).json({
        orderId,
        orderNumber,
        status: orderStatus,
        totalAmount,
        mpesa: mpesaResponse,
      });
    } catch (error: any) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  } catch (error: any) {
    console.error('Create order error:', error);
    res.status(500).json({ error: error.message || 'Failed to create order' });
  }
}

/**
 * Get order by ID
 */
export async function getOrder(req: Request, res: Response) {
  try {
    const { orderId } = req.params;

    const orderResult = await pool.query('SELECT * FROM orders WHERE id = $1', [orderId]);

    if (orderResult.rows.length === 0) {
      return res.status(404).json({ error: 'Order not found' });
    }

    const order = orderResult.rows[0];

    const itemsResult = await pool.query(
      'SELECT * FROM order_items WHERE order_id = $1',
      [orderId]
    );

    res.json({
      ...order,
      items: itemsResult.rows,
    });
  } catch (error: any) {
    console.error('Get order error:', error);
    res.status(500).json({ error: 'Failed to fetch order' });
  }
}

/**
 * Get order by order number
 */
export async function getOrderByNumber(req: Request, res: Response) {
  try {
    const { orderNumber } = req.params;

    const orderResult = await pool.query('SELECT * FROM orders WHERE order_number = $1', [
      orderNumber,
    ]);

    if (orderResult.rows.length === 0) {
      return res.status(404).json({ error: 'Order not found' });
    }

    const order = orderResult.rows[0];

    const itemsResult = await pool.query(
      'SELECT * FROM order_items WHERE order_id = $1',
      [order.id]
    );

    res.json({
      ...order,
      items: itemsResult.rows,
    });
  } catch (error: any) {
    console.error('Get order error:', error);
    res.status(500).json({ error: 'Failed to fetch order' });
  }
}

/**
 * Retry M-PESA payment
 */
export async function retryMpesaPayment(req: Request, res: Response) {
  try {
    const { orderId } = req.params;

    const orderResult = await pool.query('SELECT * FROM orders WHERE id = $1', [orderId]);

    if (orderResult.rows.length === 0) {
      return res.status(404).json({ error: 'Order not found' });
    }

    const order = orderResult.rows[0];

    if (order.payment_method !== 'MPESA') {
      return res.status(400).json({ error: 'Order is not a M-PESA payment' });
    }

    try {
      const mpesaResult = await mpesaService.initiateSTKPush(
        order.customer_phone,
        order.total_amount,
        order.order_number,
        `Fama World Order ${order.order_number}`
      );

      // Update order with new M-PESA details
      await pool.query(
        `UPDATE orders 
        SET mpesa_checkout_request_id = $1, mpesa_merchant_request_id = $2
        WHERE id = $3`,
        [mpesaResult.checkoutRequestId, mpesaResult.merchantRequestId, orderId]
      );

      res.json({
        success: true,
        checkoutRequestId: mpesaResult.checkoutRequestId,
      });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  } catch (error: any) {
    console.error('Retry M-PESA payment error:', error);
    res.status(500).json({ error: 'Failed to retry payment' });
  }
}
