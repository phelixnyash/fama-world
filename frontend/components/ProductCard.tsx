import React, { useState } from 'react';
import Link from 'next/link';
import { FiShoppingCart, FiHeart } from 'react-icons/fi';
import toast from 'react-hot-toast';
import { useCart } from '../hooks/useCart';

interface Product {
  id: string;
  title: string;
  slug: string;
  price: number;
  images: string[];
  short_description: string;
}

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  const { addToCart } = useCart();
  const [isWishlisted, setIsWishlisted] = useState(false);

  const handleAddToCart = () => {
    addToCart({
      id: product.id,
      title: product.title,
      price: product.price,
      quantity: 1,
    });
    toast.success('Added to cart!');
  };

  const handleWishlist = () => {
    setIsWishlisted(!isWishlisted);
    toast.success(isWishlisted ? 'Removed from wishlist' : 'Added to wishlist');
  };

  return (
    <div className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition group">
      {/* Product Image */}
      <div className="relative bg-gray-100 h-48 overflow-hidden">
        <Link href={`/products/${product.slug}`}>
          <div className="w-full h-full cursor-pointer flex items-center justify-center bg-gray-200">
            <span className="text-gray-400">📦 Product Image</span>
          </div>
        </Link>
        <button
          onClick={handleWishlist}
          className={`absolute top-3 right-3 p-2 rounded-full transition ${
            isWishlisted
              ? 'bg-red-500 text-white'
              : 'bg-white text-gray-600 hover:bg-red-500 hover:text-white'
          }`}
        >
          <FiHeart size={18} fill={isWishlisted ? 'currentColor' : 'none'} />
        </button>
      </div>

      {/* Product Details */}
      <div className="p-4">
        <Link href={`/products/${product.slug}`}>
          <h3 className="font-semibold text-gray-900 hover:text-primary cursor-pointer line-clamp-2 mb-2">
            {product.title}
          </h3>
        </Link>

        <p className="text-sm text-gray-600 line-clamp-2 mb-3">{product.short_description}</p>

        <div className="flex items-center justify-between mb-4">
          <div>
            <p className="text-lg font-bold text-primary">KES {product.price.toFixed(2)}</p>
          </div>
          <div className="flex gap-1">
            {[...Array(5)].map((_, i) => (
              <span key={i} className="text-yellow-400">
                ★
              </span>
            ))}
          </div>
        </div>

        <button
          onClick={handleAddToCart}
          className="w-full bg-primary text-white py-2 rounded-lg font-semibold hover:bg-blue-700 transition flex items-center justify-center gap-2"
        >
          <FiShoppingCart size={18} />
          Add to Cart
        </button>
      </div>
    </div>
  );
}
