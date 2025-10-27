import nodemailer from 'nodemailer';
import { Order, OrderItem } from '../types/index.js';

class EmailService {
  private transporter: nodemailer.Transporter;

  constructor() {
    this.transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: parseInt(process.env.SMTP_PORT || '587'),
      secure: process.env.SMTP_PORT === '465',
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });
  }

  /**
   * Send order confirmation email to customer
   */
  async sendOrderConfirmation(
    order: Order,
    items: OrderItem[],
    products: Map<string, any>
  ): Promise<void> {
    const itemsHtml = items
      .map((item) => {
        const product = products.get(item.product_id);
        return `
          <tr>
            <td style="padding: 10px; border-bottom: 1px solid #ddd;">${product?.title || 'Product'}</td>
            <td style="padding: 10px; border-bottom: 1px solid #ddd; text-align: center;">${item.quantity}</td>
            <td style="padding: 10px; border-bottom: 1px solid #ddd; text-align: right;">KES ${item.unit_price.toFixed(2)}</td>
            <td style="padding: 10px; border-bottom: 1px solid #ddd; text-align: right;">KES ${item.subtotal.toFixed(2)}</td>
          </tr>
        `;
      })
      .join('');

    const html = `
      <!DOCTYPE html>
      <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; color: #333; }
            .container { max-width: 600px; margin: 0 auto; }
            .header { background-color: #0d6efd; color: white; padding: 20px; text-align: center; }
            .content { padding: 20px; }
            .order-details { background-color: #f8f9fa; padding: 15px; border-radius: 5px; margin: 20px 0; }
            .order-details h3 { margin-top: 0; }
            table { width: 100%; border-collapse: collapse; margin: 20px 0; }
            .footer { background-color: #f8f9fa; padding: 20px; text-align: center; font-size: 12px; color: #666; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>Order Confirmation</h1>
            </div>
            <div class="content">
              <p>Dear ${order.customer_name},</p>
              <p>Thank you for your order! We've received your purchase and will process it shortly.</p>
              
              <div class="order-details">
                <h3>Order Details</h3>
                <p><strong>Order Number:</strong> ${order.order_number}</p>
                <p><strong>Order Date:</strong> ${new Date(order.created_at).toLocaleDateString()}</p>
                <p><strong>Payment Method:</strong> ${order.payment_method === 'MPESA' ? 'M-PESA' : 'Pay on Delivery'}</p>
                <p><strong>Status:</strong> ${order.status}</p>
              </div>

              <h3>Order Items</h3>
              <table>
                <thead>
                  <tr style="background-color: #f8f9fa;">
                    <th style="padding: 10px; text-align: left;">Product</th>
                    <th style="padding: 10px; text-align: center;">Quantity</th>
                    <th style="padding: 10px; text-align: right;">Unit Price</th>
                    <th style="padding: 10px; text-align: right;">Subtotal</th>
                  </tr>
                </thead>
                <tbody>
                  ${itemsHtml}
                </tbody>
              </table>

              <div style="text-align: right; margin: 20px 0;">
                <p><strong>Total Amount: KES ${order.total_amount.toFixed(2)}</strong></p>
              </div>

              <p>If you have any questions about your order, please don't hesitate to contact us.</p>
              <p>Best regards,<br>Fama World Team</p>
            </div>
            <div class="footer">
              <p>&copy; 2024 Fama World. All rights reserved.</p>
              <p>Contact: info@famaworld.com | Phone: +254 700 000000</p>
            </div>
          </div>
        </body>
      </html>
    `;

    await this.transporter.sendMail({
      from: process.env.SMTP_FROM || 'noreply@famaworld.com',
      to: order.customer_email,
      subject: `Order Confirmation - ${order.order_number}`,
      html,
    });
  }

  /**
   * Send order confirmation email to admin
   */
  async sendAdminNotification(order: Order, items: OrderItem[]): Promise<void> {
    const itemsHtml = items
      .map(
        (item) => `
        <tr>
          <td style="padding: 10px; border-bottom: 1px solid #ddd;">${item.product_id}</td>
          <td style="padding: 10px; border-bottom: 1px solid #ddd;">${item.quantity}</td>
          <td style="padding: 10px; border-bottom: 1px solid #ddd;">KES ${item.subtotal.toFixed(2)}</td>
        </tr>
      `
      )
      .join('');

    const html = `
      <!DOCTYPE html>
      <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; color: #333; }
            .container { max-width: 600px; margin: 0 auto; }
            .header { background-color: #0d6efd; color: white; padding: 20px; text-align: center; }
            .content { padding: 20px; }
            table { width: 100%; border-collapse: collapse; margin: 20px 0; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>New Order Received</h1>
            </div>
            <div class="content">
              <h3>Order #${order.order_number}</h3>
              <p><strong>Customer:</strong> ${order.customer_name}</p>
              <p><strong>Email:</strong> ${order.customer_email}</p>
              <p><strong>Phone:</strong> ${order.customer_phone}</p>
              <p><strong>Total:</strong> KES ${order.total_amount.toFixed(2)}</p>
              <p><strong>Payment Method:</strong> ${order.payment_method}</p>
              <p><strong>Status:</strong> ${order.status}</p>

              <h3>Items</h3>
              <table>
                <thead>
                  <tr style="background-color: #f8f9fa;">
                    <th style="padding: 10px; text-align: left;">Product ID</th>
                    <th style="padding: 10px; text-align: center;">Qty</th>
                    <th style="padding: 10px; text-align: right;">Subtotal</th>
                  </tr>
                </thead>
                <tbody>
                  ${itemsHtml}
                </tbody>
              </table>
            </div>
          </div>
        </body>
      </html>
    `;

    await this.transporter.sendMail({
      from: process.env.SMTP_FROM || 'noreply@famaworld.com',
      to: process.env.ADMIN_EMAIL || 'admin@famaworld.com',
      subject: `New Order: ${order.order_number}`,
      html,
    });
  }

  /**
   * Send payment confirmation email
   */
  async sendPaymentConfirmation(order: Order, mpesaReceiptNumber?: string): Promise<void> {
    const html = `
      <!DOCTYPE html>
      <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; color: #333; }
            .container { max-width: 600px; margin: 0 auto; }
            .header { background-color: #198754; color: white; padding: 20px; text-align: center; }
            .content { padding: 20px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>Payment Confirmed</h1>
            </div>
            <div class="content">
              <p>Dear ${order.customer_name},</p>
              <p>Your payment has been successfully received!</p>
              
              <p><strong>Order Number:</strong> ${order.order_number}</p>
              <p><strong>Amount:</strong> KES ${order.total_amount.toFixed(2)}</p>
              ${mpesaReceiptNumber ? `<p><strong>M-PESA Receipt:</strong> ${mpesaReceiptNumber}</p>` : ''}
              
              <p>Your order will be processed and shipped shortly. You will receive a tracking number via email.</p>
              <p>Thank you for shopping with Fama World!</p>
            </div>
          </div>
        </body>
      </html>
    `;

    await this.transporter.sendMail({
      from: process.env.SMTP_FROM || 'noreply@famaworld.com',
      to: order.customer_email,
      subject: `Payment Confirmed - ${order.order_number}`,
      html,
    });
  }
}

export default new EmailService();
