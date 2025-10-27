import express, { Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { pool } from '../server.js';
import { v4 as uuidv4 } from 'uuid';

const router = express.Router();

// Middleware to verify admin token
const verifyAdmin = (req: Request, res: Response, next: any) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];

    if (!token) {
      return res.status(401).json({ error: 'No token provided' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret') as any;

    if (!decoded.isAdmin) {
      return res.status(403).json({ error: 'Admin access required' });
    }

    req.user = decoded;
    next();
  } catch (error: any) {
    res.status(401).json({ error: 'Invalid token' });
  }
};

/**
 * Get all orders
 */
router.get('/orders', verifyAdmin, async (req: Request, res: Response) => {
  try {
    const { status, paymentStatus, page = 1, limit = 20 } = req.query;
    const offset = ((parseInt(page as string) || 1) - 1) * (parseInt(limit as string) || 20);

    let query = 'SELECT * FROM orders WHERE 1=1';
    const params: any[] = [];

    if (status) {
      query += ' AND status = $' + (params.length + 1);
      params.push(status);
    }

    if (paymentStatus) {
      query += ' AND payment_status = $' + (params.length + 1);
      params.push(paymentStatus);
    }

    query += ' ORDER BY created_at DESC LIMIT $' + (params.length + 1) + ' OFFSET $' + (params.length + 2);
    params.push(limit, offset);

    const result = await pool.query(query, params);

    res.json({
      data: result.rows,
      pagination: {
        page: parseInt(page as string) || 1,
        limit: parseInt(limit as string) || 20,
      },
    });
  } catch (error: any) {
    console.error('Get orders error:', error);
    res.status(500).json({ error: 'Failed to fetch orders' });
  }
});

/**
 * Update order status
 */
router.patch('/orders/:orderId', verifyAdmin, async (req: Request, res: Response) => {
  try {
    const { orderId } = req.params;
    const { status, paymentStatus, notes } = req.body;

    const updates: string[] = [];
    const params: any[] = [];
    let paramCount = 1;

    if (status) {
      updates.push(`status = $${paramCount}`);
      params.push(status);
      paramCount++;
    }

    if (paymentStatus) {
      updates.push(`payment_status = $${paramCount}`);
      params.push(paymentStatus);
      paramCount++;
    }

    if (notes) {
      updates.push(`notes = $${paramCount}`);
      params.push(notes);
      paramCount++;
    }

    updates.push(`updated_at = CURRENT_TIMESTAMP`);

    params.push(orderId);

    const result = await pool.query(
      `UPDATE orders SET ${updates.join(', ')} WHERE id = $${paramCount} RETURNING *`,
      params
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Order not found' });
    }

    res.json(result.rows[0]);
  } catch (error: any) {
    console.error('Update order error:', error);
    res.status(500).json({ error: 'Failed to update order' });
  }
});

/**
 * Create product
 */
router.post('/products', verifyAdmin, async (req: Request, res: Response) => {
  try {
    const { title, slug, description, shortDescription, price, sku, stock, category, images, attributes } = req.body;

    if (!title || !slug || !price || !sku || !category) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const productId = uuidv4();

    const result = await pool.query(
      `INSERT INTO products (id, title, slug, description, short_description, price, sku, stock, category, images, attributes)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
       RETURNING *`,
      [
        productId,
        title,
        slug,
        description || null,
        shortDescription || null,
        price,
        sku,
        stock || 0,
        category,
        JSON.stringify(images || []),
        JSON.stringify(attributes || {}),
      ]
    );

    res.status(201).json(result.rows[0]);
  } catch (error: any) {
    console.error('Create product error:', error);
    res.status(500).json({ error: 'Failed to create product' });
  }
});

/**
 * Update product
 */
router.patch('/products/:productId', verifyAdmin, async (req: Request, res: Response) => {
  try {
    const { productId } = req.params;
    const { title, description, shortDescription, price, stock, category, images, attributes } = req.body;

    const updates: string[] = [];
    const params: any[] = [];
    let paramCount = 1;

    if (title) {
      updates.push(`title = $${paramCount}`);
      params.push(title);
      paramCount++;
    }

    if (description) {
      updates.push(`description = $${paramCount}`);
      params.push(description);
      paramCount++;
    }

    if (shortDescription) {
      updates.push(`short_description = $${paramCount}`);
      params.push(shortDescription);
      paramCount++;
    }

    if (price) {
      updates.push(`price = $${paramCount}`);
      params.push(price);
      paramCount++;
    }

    if (stock !== undefined) {
      updates.push(`stock = $${paramCount}`);
      params.push(stock);
      paramCount++;
    }

    if (category) {
      updates.push(`category = $${paramCount}`);
      params.push(category);
      paramCount++;
    }

    if (images) {
      updates.push(`images = $${paramCount}`);
      params.push(JSON.stringify(images));
      paramCount++;
    }

    if (attributes) {
      updates.push(`attributes = $${paramCount}`);
      params.push(JSON.stringify(attributes));
      paramCount++;
    }

    updates.push(`updated_at = CURRENT_TIMESTAMP`);

    params.push(productId);

    const result = await pool.query(
      `UPDATE products SET ${updates.join(', ')} WHERE id = $${paramCount} RETURNING *`,
      params
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Product not found' });
    }

    res.json(result.rows[0]);
  } catch (error: any) {
    console.error('Update product error:', error);
    res.status(500).json({ error: 'Failed to update product' });
  }
});

/**
 * Delete product
 */
router.delete('/products/:productId', verifyAdmin, async (req: Request, res: Response) => {
  try {
    const { productId } = req.params;

    const result = await pool.query('DELETE FROM products WHERE id = $1 RETURNING id', [productId]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Product not found' });
    }

    res.json({ success: true, message: 'Product deleted' });
  } catch (error: any) {
    console.error('Delete product error:', error);
    res.status(500).json({ error: 'Failed to delete product' });
  }
});

/**
 * Get sales report
 */
router.get('/reports/sales', verifyAdmin, async (req: Request, res: Response) => {
  try {
    const { startDate, endDate } = req.query;

    let query = `
      SELECT 
        DATE(created_at) as date,
        COUNT(*) as total_orders,
        SUM(total_amount) as total_revenue,
        AVG(total_amount) as avg_order_value
      FROM orders
      WHERE payment_status = 'COMPLETED'
    `;

    const params: any[] = [];

    if (startDate) {
      query += ` AND created_at >= $${params.length + 1}`;
      params.push(startDate);
    }

    if (endDate) {
      query += ` AND created_at <= $${params.length + 1}`;
      params.push(endDate);
    }

    query += ` GROUP BY DATE(created_at) ORDER BY date DESC`;

    const result = await pool.query(query, params);

    res.json(result.rows);
  } catch (error: any) {
    console.error('Sales report error:', error);
    res.status(500).json({ error: 'Failed to fetch sales report' });
  }
});

export default router;
