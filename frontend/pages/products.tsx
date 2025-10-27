import React, { useEffect, useState } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import axios from 'axios';
import Header from '../components/Header';
import Footer from '../components/Footer';
import ProductCard from '../components/ProductCard';

interface Product {
  id: string;
  title: string;
  slug: string;
  price: number;
  images: string[];
  short_description: string;
  category: string;
}

export default function ProductsPage() {
  const router = useRouter();
  const { category, search, page = 1 } = router.query;
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({ total: 0, pages: 0, page: 1 });

  useEffect(() => {
    if (router.isReady) {
      fetchProducts();
    }
  }, [router.isReady, category, search, page]);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (category) params.append('category', category as string);
      if (search) params.append('search', search as string);
      params.append('page', (page as string) || '1');
      params.append('limit', '20');

      const response = await axios.get(
        `${process.env.NEXT_PUBLIC_API_URL}/products?${params.toString()}`
      );

      setProducts(response.data.data);
      setPagination(response.data.pagination);
    } catch (error) {
      console.error('Failed to fetch products:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Head>
        <title>Products - Fama World</title>
        <meta name="description" content="Browse our collection of electronics and gadgets" />
      </Head>

      <Header />

      <main className="min-h-screen bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 py-12">
          {/* Breadcrumb */}
          <div className="mb-8">
            <p className="text-gray-600">
              <span className="cursor-pointer hover:text-primary">Home</span> / Products
            </p>
          </div>

          {/* Filters */}
          <div className="mb-8 flex gap-4">
            <div className="flex-1">
              <input
                type="text"
                placeholder="Search products..."
                defaultValue={search || ''}
                onChange={(e) => {
                  const value = e.target.value;
                  if (value) {
                    router.push(`/products?search=${value}`);
                  } else {
                    router.push('/products');
                  }
                }}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-primary"
              />
            </div>
            <select
              defaultValue={category || ''}
              onChange={(e) => {
                if (e.target.value) {
                  router.push(`/products?category=${e.target.value}`);
                } else {
                  router.push('/products');
                }
              }}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-primary"
            >
              <option value="">All Categories</option>
              <option value="smartphones">Smartphones</option>
              <option value="laptops">Laptops</option>
              <option value="tablets">Tablets</option>
              <option value="accessories">Accessories</option>
            </select>
          </div>

          {/* Products Grid */}
          {loading ? (
            <div className="text-center py-12">
              <p className="text-gray-500">Loading products...</p>
            </div>
          ) : products.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-gray-500">No products found</p>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
                {products.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>

              {/* Pagination */}
              {pagination.pages > 1 && (
                <div className="flex justify-center gap-2">
                  {Array.from({ length: pagination.pages }, (_, i) => i + 1).map((p) => (
                    <button
                      key={p}
                      onClick={() => router.push(`/products?page=${p}${category ? `&category=${category}` : ''}`)}
                      className={`px-4 py-2 rounded ${
                        p === pagination.page
                          ? 'bg-primary text-white'
                          : 'bg-white border border-gray-300 hover:border-primary'
                      }`}
                    >
                      {p}
                    </button>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </main>

      <Footer />
    </>
  );
}
