import React from 'react';
import Link from 'next/link';
import { FiFacebook, FiTwitter, FiInstagram, FiYoutube } from 'react-icons/fi';

export default function Footer() {
  return (
    <footer className="bg-gray-900 text-white">
      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          {/* About */}
          <div>
            <h3 className="text-lg font-bold mb-4">Fama World</h3>
            <p className="text-gray-400 text-sm mb-4">
              Your one-stop shop for the latest smartphones, laptops, and electronics in Kenya.
            </p>
            <div className="flex gap-4">
              <a href="#" className="text-gray-400 hover:text-white transition">
                <FiFacebook size={20} />
              </a>
              <a href="#" className="text-gray-400 hover:text-white transition">
                <FiTwitter size={20} />
              </a>
              <a href="#" className="text-gray-400 hover:text-white transition">
                <FiInstagram size={20} />
              </a>
              <a href="#" className="text-gray-400 hover:text-white transition">
                <FiYoutube size={20} />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-lg font-bold mb-4">Quick Links</h3>
            <ul className="space-y-2 text-sm text-gray-400">
              <li>
                <Link href="/">
                  <span className="hover:text-white cursor-pointer transition">Home</span>
                </Link>
              </li>
              <li>
                <Link href="/products">
                  <span className="hover:text-white cursor-pointer transition">Shop</span>
                </Link>
              </li>
              <li>
                <a href="#" className="hover:text-white transition">
                  About Us
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-white transition">
                  Contact Us
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-white transition">
                  Blog
                </a>
              </li>
            </ul>
          </div>

          {/* Customer Service */}
          <div>
            <h3 className="text-lg font-bold mb-4">Customer Service</h3>
            <ul className="space-y-2 text-sm text-gray-400">
              <li>
                <a href="#" className="hover:text-white transition">
                  My Account
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-white transition">
                  Order Tracking
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-white transition">
                  Wishlist
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-white transition">
                  Customer Support
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-white transition">
                  Returns/Exchange
                </a>
              </li>
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h3 className="text-lg font-bold mb-4">Contact Info</h3>
            <ul className="space-y-2 text-sm text-gray-400">
              <li>📍 Nairobi, Kenya</li>
              <li>📞 +254 700 000000</li>
              <li>✉️ info@famaworld.com</li>
              <li>🕐 Mon - Fri: 9AM - 6PM</li>
              <li>🕐 Sat - Sun: 10AM - 4PM</li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-gray-800 pt-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-gray-400">
            <div>
              <p>&copy; 2024 Fama World. All rights reserved.</p>
            </div>
            <div className="flex justify-center gap-6">
              <a href="#" className="hover:text-white transition">
                Privacy Policy
              </a>
              <a href="#" className="hover:text-white transition">
                Terms & Conditions
              </a>
            </div>
            <div className="text-right">
              <p>Secure Payment Methods</p>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
