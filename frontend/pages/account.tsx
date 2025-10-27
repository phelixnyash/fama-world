import React from 'react';
import Head from 'next/head';
import Link from 'next/link';
import Header from '../components/Header';
import Footer from '../components/Footer';

export default function AccountPage() {
  return (
    <>
      <Head>
        <title>My Account - Fama World</title>
      </Head>
      <Header />
      <main className="min-h-screen bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 py-12">
          <h1 className="text-3xl font-bold mb-8">My Account</h1>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-xl font-bold mb-4">👤 Profile</h2>
              <p className="text-gray-600 mb-4">Manage your account information</p>
              <Link href="/account/profile">
                <button className="text-primary hover:underline">View Profile</button>
              </Link>
            </div>

            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-xl font-bold mb-4">📦 Orders</h2>
              <p className="text-gray-600 mb-4">Track your orders and view history</p>
              <Link href="/account/orders">
                <button className="text-primary hover:underline">View Orders</button>
              </Link>
            </div>

            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-xl font-bold mb-4">❤️ Wishlist</h2>
              <p className="text-gray-600 mb-4">View your saved items</p>
              <Link href="/wishlist">
                <button className="text-primary hover:underline">View Wishlist</button>
              </Link>
            </div>
          </div>

          <div className="mt-8 bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-bold mb-4">Account Actions</h2>
            <div className="space-y-3">
              <button className="w-full text-left px-4 py-2 hover:bg-gray-50 rounded">
                Change Password
              </button>
              <button className="w-full text-left px-4 py-2 hover:bg-gray-50 rounded">
                Manage Addresses
              </button>
              <button className="w-full text-left px-4 py-2 hover:bg-gray-50 rounded text-red-600">
                Logout
              </button>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
