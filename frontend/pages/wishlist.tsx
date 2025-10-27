import React from 'react';
import Head from 'next/head';
import Link from 'next/link';
import Header from '../components/Header';
import Footer from '../components/Footer';

export default function WishlistPage() {
  return (
    <>
      <Head>
        <title>Wishlist - Fama World</title>
      </Head>
      <Header />
      <main className="min-h-screen bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 py-12 text-center">
          <h1 className="text-3xl font-bold mb-4">Wishlist</h1>
          <p className="text-gray-600 mb-8">Your wishlist is empty</p>
          <Link href="/products">
            <button className="bg-primary text-white px-6 py-3 rounded-lg hover:bg-blue-700">
              Continue Shopping
            </button>
          </Link>
        </div>
      </main>
      <Footer />
    </>
  );
}
