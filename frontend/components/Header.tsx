import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { FiShoppingCart, FiSearch, FiMenu, FiX, FiHeart, FiUser } from 'react-icons/fi';
import { useCart } from '../hooks/useCart';

export default function Header() {
  const router = useRouter();
  const { cart } = useCart();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/products?search=${encodeURIComponent(searchQuery)}`);
      setSearchQuery('');
    }
  };

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <header className="bg-white shadow-sm sticky top-0 z-50">
      {/* Top Bar */}
      <div className="bg-gray-900 text-white text-sm py-2">
        <div className="max-w-7xl mx-auto px-4 flex justify-between items-center">
          <div className="flex gap-6">
            <span>📞 +254 700 000000</span>
            <span>✉️ info@famaworld.com</span>
          </div>
          <span>🚚 Free Delivery for Orders Above KES 2,000</span>
        </div>
      </div>

      {/* Main Header */}
      <div className="max-w-7xl mx-auto px-4 py-4">
        <div className="flex items-center justify-between gap-4">
          {/* Logo */}
          <Link href="/">
            <div className="flex items-center gap-2 cursor-pointer">
              <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center text-white font-bold">
                FW
              </div>
              <span className="font-bold text-xl text-gray-900 hidden sm:inline">Fama World</span>
            </div>
          </Link>

          {/* Search Bar */}
          <form onSubmit={handleSearch} className="hidden md:flex flex-1 max-w-md mx-4">
            <div className="flex w-full">
              <input
                type="text"
                placeholder="Search products..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-l-lg focus:outline-none focus:border-primary"
              />
              <button
                type="submit"
                className="bg-primary text-white px-4 py-2 rounded-r-lg hover:bg-blue-700"
              >
                <FiSearch size={20} />
              </button>
            </div>
          </form>

          {/* Right Icons */}
          <div className="flex items-center gap-4">
            <Link href="/wishlist">
              <button className="relative p-2 hover:bg-gray-100 rounded-lg">
                <FiHeart size={20} />
                <span className="absolute top-0 right-0 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                  0
                </span>
              </button>
            </Link>

            <Link href="/cart">
              <button className="relative p-2 hover:bg-gray-100 rounded-lg">
                <FiShoppingCart size={20} />
                {cartCount > 0 && (
                  <span className="absolute top-0 right-0 bg-primary text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                    {cartCount}
                  </span>
                )}
              </button>
            </Link>

            <Link href="/account">
              <button className="p-2 hover:bg-gray-100 rounded-lg">
                <FiUser size={20} />
              </button>
            </Link>

            {/* Mobile Menu Toggle */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 hover:bg-gray-100 rounded-lg"
            >
              {mobileMenuOpen ? <FiX size={20} /> : <FiMenu size={20} />}
            </button>
          </div>
        </div>

        {/* Mobile Search */}
        <form onSubmit={handleSearch} className="md:hidden mt-4">
          <div className="flex">
            <input
              type="text"
              placeholder="Search products..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="flex-1 px-4 py-2 border border-gray-300 rounded-l-lg focus:outline-none focus:border-primary"
            />
            <button
              type="submit"
              className="bg-primary text-white px-4 py-2 rounded-r-lg hover:bg-blue-700"
            >
              <FiSearch size={20} />
            </button>
          </div>
        </form>
      </div>

      {/* Navigation */}
      <nav className="bg-primary text-white">
        <div className="max-w-7xl mx-auto px-4">
          <div className="hidden md:flex items-center gap-6 py-3">
            <Link href="/">
              <span className="hover:text-blue-200 cursor-pointer">Home</span>
            </Link>
            <div className="group relative">
              <button className="hover:text-blue-200 py-3">Smartphones</button>
              <div className="hidden group-hover:block absolute left-0 bg-white text-gray-900 rounded-lg shadow-lg py-2 w-48">
                <Link href="/products?category=smartphones">
                  <span className="block px-4 py-2 hover:bg-gray-100 cursor-pointer">All Smartphones</span>
                </Link>
                <span className="block px-4 py-2 hover:bg-gray-100 cursor-pointer">iPhone</span>
                <span className="block px-4 py-2 hover:bg-gray-100 cursor-pointer">Samsung</span>
                <span className="block px-4 py-2 hover:bg-gray-100 cursor-pointer">Tecno</span>
              </div>
            </div>
            <Link href="/products?category=laptops">
              <span className="hover:text-blue-200 cursor-pointer">Laptops</span>
            </Link>
            <Link href="/products?category=tablets">
              <span className="hover:text-blue-200 cursor-pointer">Tablets</span>
            </Link>
            <Link href="/products?category=accessories">
              <span className="hover:text-blue-200 cursor-pointer">Accessories</span>
            </Link>
            <Link href="/products">
              <span className="hover:text-blue-200 cursor-pointer">Deals</span>
            </Link>
          </div>

          {/* Mobile Menu */}
          {mobileMenuOpen && (
            <div className="md:hidden py-4 space-y-2">
              <Link href="/">
                <span className="block px-4 py-2 hover:bg-blue-600 cursor-pointer">Home</span>
              </Link>
              <Link href="/products?category=smartphones">
                <span className="block px-4 py-2 hover:bg-blue-600 cursor-pointer">Smartphones</span>
              </Link>
              <Link href="/products?category=laptops">
                <span className="block px-4 py-2 hover:bg-blue-600 cursor-pointer">Laptops</span>
              </Link>
              <Link href="/products?category=tablets">
                <span className="block px-4 py-2 hover:bg-blue-600 cursor-pointer">Tablets</span>
              </Link>
              <Link href="/products?category=accessories">
                <span className="block px-4 py-2 hover:bg-blue-600 cursor-pointer">Accessories</span>
              </Link>
              <Link href="/products">
                <span className="block px-4 py-2 hover:bg-blue-600 cursor-pointer">Deals</span>
              </Link>
            </div>
          )}
        </div>
      </nav>
    </header>
  );
}
