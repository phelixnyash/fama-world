import React, { useState, useEffect } from 'react';

export default function HeroSlider() {
  const [currentSlide, setCurrentSlide] = useState(0);

  const slides = [
    {
      title: 'Latest Smartphones',
      description: 'Get the newest flagship phones at unbeatable prices',
      image: '📱',
    },
    {
      title: 'Amazing Deals',
      description: 'Save up to 50% on selected items',
      image: '🎉',
    },
    {
      title: 'New Arrivals',
      description: 'Discover the latest tech gadgets',
      image: '✨',
    },
  ];

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % slides.length);
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length);
  };

  return (
    <div className="relative bg-gradient-to-r from-primary to-blue-600 text-white overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 py-20 md:py-32">
        <div className="flex items-center justify-between">
          {/* Left Arrow */}
          <button
            onClick={prevSlide}
            className="absolute left-4 top-1/2 -translate-y-1/2 z-10 bg-white/20 hover:bg-white/40 p-2 rounded-full transition"
          >
            ←
          </button>

          {/* Slide Content */}
          <div className="flex-1 text-center">
            <div className="text-6xl md:text-8xl mb-6">{slides[currentSlide].image}</div>
            <h1 className="text-4xl md:text-5xl font-bold mb-4">{slides[currentSlide].title}</h1>
            <p className="text-lg md:text-xl mb-8 text-blue-100">{slides[currentSlide].description}</p>
            <button className="bg-white text-primary px-8 py-3 rounded-lg font-semibold hover:bg-gray-100 transition">
              Shop Now
            </button>
          </div>

          {/* Right Arrow */}
          <button
            onClick={nextSlide}
            className="absolute right-4 top-1/2 -translate-y-1/2 z-10 bg-white/20 hover:bg-white/40 p-2 rounded-full transition"
          >
            →
          </button>
        </div>
      </div>

      {/* Slide Indicators */}
      <div className="flex justify-center gap-2 pb-6">
        {slides.map((_, index) => (
          <button
            key={index}
            onClick={() => setCurrentSlide(index)}
            className={`w-3 h-3 rounded-full transition ${
              index === currentSlide ? 'bg-white' : 'bg-white/40'
            }`}
          />
        ))}
      </div>
    </div>
  );
}
