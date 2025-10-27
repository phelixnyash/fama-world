import React, { useEffect, useState } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import Link from 'next/link';
import axios from 'axios';
import Header from '../components/Header';
import Footer from '../components/Footer';

interface Order {
  id: string;
  order_number: string;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  total_amount: number;
  status: string;
  payment_method: string;
  created_at: string;
  items: Array<{
    id: string;
    product_id: string;
    quantity: number;
    unit_price: number;
    subtotal: number;
  }>;
}

export default function OrderConfirmationPage() {
  const router = useRouter();
  const { orderNumber } = router.query;
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (orderNumber) {
      fetchOrder();
    }
  }, [orderNumber]);

  const fetchOrder = async () => {
    try {
      const response = await axios.get(
        `${process.env.NEXT_PUBLIC_API_URL}/orders/number/${orderNumber}`
      );
      setOrder(response.data);
    } catch (error) {
      console.error('Failed to fetch order:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <>
        <Head>
          <title>Order Confirmation - Fama World</title>
        </Head>
        <Header />
        <main className="min-h-screen bg-gray-50 flex items-center justify-center">
          <p className="text-gray-600">Loading order details...</p>
        </main>
        <Footer />
      </>
    );
  }

  if (!order) {
    return (
      <>
        <Head>
          <title>Order Not Found - Fama World</title>
        </Head>
        <Header />
        <main className="min-h-screen bg-gray-50 flex items-center justify-center">
          <div className="text-center">
            <p className="text-gray-600 mb-4">Order not found</p>
            <Link href="/products">
              <button className="bg-primary text-white px-6 py-3 rounded-lg">
                Continue Shopping
              </button>
            </Link>
          </div>
        </main>
        <Footer />
      </>
    );
  }

  return (
    <>
      <Head>
        <title>Order Confirmation - Fama World</title>
        <meta name="description" content="Your order has been confirmed" />
      </Head>

      <Header />

      <main className="min-h-screen bg-gray-50">
        <div className="max-w-3xl mx-auto px-4 py-12">
          {/* Success Message */}
          <div className="bg-white rounded-lg shadow-md p-8 mb-8 text-center">
            <div className="text-6xl mb-4">✅</div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Order Confirmed!</h1>
            <p className="text-gray-600 mb-4">
              Thank you for your order. A confirmation email has been sent to {order.customer_email}
            </p>
            <p className="text-2xl font-bold text-primary">{order.order_number}</p>
          </div>

          {/* Order Details */}
          <div className="bg-white rounded-lg shadow-md p-8 mb-8">
            <h2 className="text-xl font-bold mb-6">Order Details</h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
              <div>
                <p className="text-sm text-gray-600 mb-1">Order Number</p>
                <p className="font-semibold text-gray-900">{order.order_number}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600 mb-1">Order Date</p>
                <p className="font-semibold text-gray-900">
                  {new Date(order.created_at).toLocaleDateString()}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-600 mb-1">Customer Name</p>
                <p className="font-semibold text-gray-900">{order.customer_name}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600 mb-1">Phone Number</p>
                <p className="font-semibold text-gray-900">{order.customer_phone}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600 mb-1">Payment Method</p>
                <p className="font-semibold text-gray-900">
                  {order.payment_method === 'MPESA' ? 'M-PESA' : 'Pay on Delivery'}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-600 mb-1">Order Status</p>
                <p className="font-semibold text-gray-900">
                  <span className="bg-yellow-100 text-yellow-800 px-3 py-1 rounded-full text-sm">
                    {order.status}
                  </span>
                </p>
              </div>
            </div>

            {/* Order Items */}
            <div className="mb-8">
              <h3 className="text-lg font-bold mb-4">Order Items</h3>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 border-b">
                    <tr>
                      <th className="px-4 py-2 text-left text-sm font-semibold">Product ID</th>
                      <th className="px-4 py-2 text-left text-sm font-semibold">Quantity</th>
                      <th className="px-4 py-2 text-left text-sm font-semibold">Unit Price</th>
                      <th className="px-4 py-2 text-left text-sm font-semibold">Subtotal</th>
                    </tr>
                  </thead>
                  <tbody>
                    {order.items.map((item) => (
                      <tr key={item.id} className="border-b">
                        <td className="px-4 py-3 text-sm">{item.product_id}</td>
                        <td className="px-4 py-3 text-sm">{item.quantity}</td>
                        <td className="px-4 py-3 text-sm">KES {item.unit_price.toFixed(2)}</td>
                        <td className="px-4 py-3 text-sm font-semibold">
                          KES {item.subtotal.toFixed(2)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Total */}
            <div className="border-t pt-4 text-right">
              <p className="text-lg font-bold text-gray-900">
                Total: <span className="text-primary">KES {order.total_amount.toFixed(2)}</span>
              </p>
            </div>
          </div>

          {/* Next Steps */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 mb-8">
            <h3 className="font-bold text-gray-900 mb-4">What's Next?</h3>
            <ul className="space-y-2 text-gray-700">
              <li>✓ Your order has been received and is being processed</li>
              <li>✓ You will receive a shipping notification via email</li>
              <li>✓ Track your order using the order number above</li>
              <li>✓ For any questions, contact us at info@famaworld.com</li>
            </ul>
          </div>

          {/* Actions */}
          <div className="flex gap-4 justify-center">
            <Link href="/products">
              <button className="bg-primary text-white px-6 py-3 rounded-lg hover:bg-blue-700">
                Continue Shopping
              </button>
            </Link>
            <button
              onClick={() => window.print()}
              className="border border-gray-300 text-gray-900 px-6 py-3 rounded-lg hover:bg-gray-50"
            >
              Print Receipt
            </button>
          </div>
        </div>
      </main>

      <Footer />
    </>
  );
}
