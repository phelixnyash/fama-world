import React, { useEffect, useState } from 'react';
import Head from 'next/head';
import Image from 'next/image';
import Link from 'next/link';
import axios from 'axios';
import { FiShoppingCart, FiHeart, FiSearch } from 'react-icons/fi';
import Header from '../components/Header';
import Footer from '../components/Footer';
import ProductCard from '../components/ProductCard';
import HeroSlider from '../components/HeroSlider';

interface Product {
  id: string;
  title: string;
  slug: string;
  price: number;
  images: string[];
  short_description: string;
}

export default function Home() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchFeaturedProducts();
  }, []);

  const fetchFeaturedProducts = async () => {
    try {
      const response = await axios.get(
        `${process.env.NEXT_PUBLIC_API_URL}/products/featured/all`
      );
      setProducts(response.data);
    } catch (error) {
      console.error('Failed to fetch products:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Head>
        <title>Fama World - Premium Electronics & Gadgets</title>
        <meta name="description" content="Shop the latest smartphones, laptops, and electronics at Fama World" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="/favicon.ico" />
      </Head>

      <Header />

      <main className="min-h-screen bg-white">
        {/* Hero Slider */}
        <HeroSlider />

        {/* Categories Section */}
        <section className="py-12 bg-gray-50">
          <div className="max-w-7xl mx-auto px-4">
            <h2 className="text-3xl font-bold mb-8 text-gray-900">Shop by Category</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              {['Smartphones', 'Laptops', 'Tablets', 'Accessories'].map((category) => (
                <Link key={category} href={`/products?category=${category.toLowerCase()}`}>
                  <div className="bg-white rounded-lg shadow-md p-6 text-center hover:shadow-lg transition cursor-pointer">
                    <div className="text-4xl mb-4">📱</div>
                    <h3 className="font-semibold text-gray-900">{category}</h3>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* Featured Products */}
        <section className="py-12">
          <div className="max-w-7xl mx-auto px-4">
            <div className="flex justify-between items-center mb-8">
              <h2 className="text-3xl font-bold text-gray-900">Featured Products</h2>
              <Link href="/products">
                <span className="text-primary hover:underline cursor-pointer">View All</span>
              </Link>
            </div>

            {loading ? (
              <div className="text-center py-12">
                <p className="text-gray-500">Loading products...</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {products.slice(0, 8).map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Newsletter Section */}
        <section className="py-12 bg-primary text-white">
          <div className="max-w-7xl mx-auto px-4 text-center">
            <h2 className="text-3xl font-bold mb-4">Subscribe to Our Newsletter</h2>
            <p className="mb-6 text-blue-100">Get the latest deals and product updates delivered to your inbox</p>
            <form className="flex flex-col md:flex-row gap-3 max-w-md mx-auto">
              <input
                type="email"
                placeholder="Enter your email"
                className="flex-1 px-4 py-3 rounded text-gray-900"
                required
              />
              <button
                type="submit"
                className="bg-gray-900 hover:bg-gray-800 px-6 py-3 rounded font-semibold transition"
              >
                Subscribe
              </button>
            </form>
          </div>
        </section>

        {/* Brands Section */}
        <section className="py-12 bg-gray-50">
          <div className="max-w-7xl mx-auto px-4">
            <h2 className="text-3xl font-bold mb-8 text-center text-gray-900">Trusted Brands</h2>
            <div className="grid grid-cols-2 md:grid-cols-5 gap-6">
              {['Apple', 'Samsung', 'Tecno', 'Infinix', 'Oppo'].map((brand) => (
                <div key={brand} className="bg-white rounded-lg p-6 text-center shadow-sm hover:shadow-md transition">
                  <p className="text-gray-600 font-semibold">{brand}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}
