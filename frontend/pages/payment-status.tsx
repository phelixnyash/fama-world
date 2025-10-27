import React, { useEffect, useState } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import Link from 'next/link';
import axios from 'axios';
import toast from 'react-hot-toast';
import Header from '../components/Header';
import Footer from '../components/Footer';

export default function PaymentStatusPage() {
  const router = useRouter();
  const { orderId, orderNumber } = router.query;
  const [status, setStatus] = useState<'waiting' | 'success' | 'failed'>('waiting');
  const [loading, setLoading] = useState(true);
  const [retrying, setRetrying] = useState(false);

  useEffect(() => {
    if (orderId) {
      checkPaymentStatus();
      // Poll for payment status every 3 seconds
      const interval = setInterval(checkPaymentStatus, 3000);
      return () => clearInterval(interval);
    }
  }, [orderId]);

  const checkPaymentStatus = async () => {
    try {
      const response = await axios.post(
        `${process.env.NEXT_PUBLIC_API_URL}/mpesa/query-status`,
        { orderId }
      );

      const paymentStatus = response.data.paymentStatus;

      if (paymentStatus === 'COMPLETED') {
        setStatus('success');
        setLoading(false);
        toast.success('Payment successful!');
        // Redirect to confirmation after 2 seconds
        setTimeout(() => {
          router.push(`/order-confirmation?orderNumber=${orderNumber}`);
        }, 2000);
      } else if (paymentStatus === 'FAILED') {
        setStatus('failed');
        setLoading(false);
        toast.error('Payment failed. Please try again.');
      }
    } catch (error) {
      console.error('Failed to check payment status:', error);
    }
  };

  const handleRetry = async () => {
    setRetrying(true);
    try {
      await axios.post(
        `${process.env.NEXT_PUBLIC_API_URL}/orders/${orderId}/retry-payment`
      );
      setStatus('waiting');
      toast.success('Payment retry initiated. Please check your phone.');
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Failed to retry payment');
    } finally {
      setRetrying(false);
    }
  };

  return (
    <>
      <Head>
        <title>Payment Status - Fama World</title>
        <meta name="description" content="Check your M-PESA payment status" />
      </Head>

      <Header />

      <main className="min-h-screen bg-gray-50">
        <div className="max-w-2xl mx-auto px-4 py-12">
          {status === 'waiting' && (
            <div className="bg-white rounded-lg shadow-md p-8 text-center">
              <div className="mb-6">
                <div className="inline-block animate-spin">
                  <div className="text-4xl">⏳</div>
                </div>
              </div>
              <h1 className="text-3xl font-bold text-gray-900 mb-4">Processing Payment</h1>
              <p className="text-gray-600 mb-4">
                Please check your phone for the M-PESA prompt. Enter your M-PESA PIN to complete the payment.
              </p>
              <p className="text-sm text-gray-500 mb-8">
                Order Number: <span className="font-semibold">{orderNumber}</span>
              </p>

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-8">
                <p className="text-sm text-blue-800">
                  ℹ️ This page will automatically update when payment is received. Do not close this window.
                </p>
              </div>

              <button
                onClick={handleRetry}
                disabled={retrying}
                className="bg-primary text-white px-6 py-3 rounded-lg hover:bg-blue-700 disabled:bg-gray-400"
              >
                {retrying ? 'Retrying...' : 'Resend M-PESA Prompt'}
              </button>
            </div>
          )}

          {status === 'success' && (
            <div className="bg-white rounded-lg shadow-md p-8 text-center">
              <div className="text-6xl mb-4">✅</div>
              <h1 className="text-3xl font-bold text-green-600 mb-4">Payment Successful!</h1>
              <p className="text-gray-600 mb-8">
                Your payment has been received. Redirecting to order confirmation...
              </p>
              <Link href={`/order-confirmation?orderNumber=${orderNumber}`}>
                <button className="bg-primary text-white px-6 py-3 rounded-lg hover:bg-blue-700">
                  View Order Details
                </button>
              </Link>
            </div>
          )}

          {status === 'failed' && (
            <div className="bg-white rounded-lg shadow-md p-8 text-center">
              <div className="text-6xl mb-4">❌</div>
              <h1 className="text-3xl font-bold text-red-600 mb-4">Payment Failed</h1>
              <p className="text-gray-600 mb-8">
                Your payment could not be processed. Please try again or contact support.
              </p>

              <div className="space-y-4">
                <button
                  onClick={handleRetry}
                  disabled={retrying}
                  className="w-full bg-primary text-white px-6 py-3 rounded-lg hover:bg-blue-700 disabled:bg-gray-400"
                >
                  {retrying ? 'Retrying...' : 'Retry Payment'}
                </button>
                <Link href="/cart">
                  <button className="w-full border border-gray-300 text-gray-900 px-6 py-3 rounded-lg hover:bg-gray-50">
                    Return to Cart
                  </button>
                </Link>
              </div>

              <p className="text-sm text-gray-500 mt-6">
                Need help? Contact us at info@famaworld.com or call +254 700 000000
              </p>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </>
  );
}
