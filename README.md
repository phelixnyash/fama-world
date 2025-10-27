# Fama World E-commerce Website

A modern, responsive e-commerce website for Fama World, specializing in electronics and gadgets. This project is built with HTML5, CSS3, JavaScript, and Bootstrap 5.

## Features

- **Responsive Design**: Works on all devices (desktop, tablet, mobile)
- **Product Showcase**: Beautiful product display with hover effects
- **Shopping Cart**: Add/remove products, update quantities
- **Wishlist**: Save favorite products for later
- **Category Filtering**: Easily browse products by category
- **Modern UI/UX**: Clean and intuitive user interface
- **Fast Loading**: Optimized for performance

## Technologies Used

- HTML5
- CSS3 (with CSS Variables for theming)
- JavaScript (ES6+)
- [Bootstrap 5](https://getbootstrap.com/)
- [Font Awesome](https://fontawesome.com/) for icons
- [AOS Library](https://michalsnik.github.io/aos/) for scroll animations (optional)

## Getting Started

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/fama-world.git
   cd fama-world
   ```

2. **Open in browser**
   - Simply open `index.html` in your preferred web browser
   - Or use a local development server (e.g., Live Server in VS Code)

## Project Structure

```
fama-world/
├── index.html          # Main HTML file
├── css/
│   └── style.css       # Main stylesheet
├── js/
│   └── main.js         # Main JavaScript file
├── images/             # Store all images here
│   ├── logo.png        # Website logo
│   ├── products/       # Product images
│   └── banners/        # Banner/slider images
└── README.md           # This file
```

## Customization

### Colors

You can easily customize the color scheme by updating the CSS variables in `css/style.css`:

```css
:root {
    --primary-color: #0d6efd;
    --secondary-color: #6c757d;
    --success-color: #198754;
    --danger-color: #dc3545;
    --warning-color: #ffc107;
    --light-color: #f8f9fa;
    --dark-color: #212529;
}
```

### Fonts

Update the font family in `css/style.css`:

```css
:root {
    --body-font: 'Open Sans', sans-serif;
    --heading-font: 'Poppins', sans-serif;
}
```

## Adding Products

To add new products, simply add a new product card in the `featured-products` section of `index.html`:

```html
<div class="col-lg-3 col-md-4 col-6">
    <div class="product-card">
        <div class="product-badge bg-danger">-15%</div>
        <div class="product-thumb">
            <a href="#">
                <img src="images/products/product1.jpg" alt="Product Name" class="img-fluid">
            </a>
        </div>
        <div class="product-details">
            <h4 class="product-title">
                <a href="#">Product Name</a>
            </h4>
            <div class="product-price">
                <span class="price">Ksh 99,999</span>
                <span class="old-price">Ksh 109,999</span>
            </div>
            <div class="product-actions mt-3">
                <button class="btn btn-sm btn-outline-secondary wishlist-btn me-2">
                    <i class="far fa-heart"></i>
                </button>
                <button class="btn btn-sm btn-primary add-to-cart">
                    <i class="fas fa-shopping-cart me-1"></i> Add to Cart
                </button>
            </div>
        </div>
    </div>
</div>
```

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)
- Mobile browsers (Chrome for Android, Safari for iOS)

## License

This project is open source and available under the [MIT License](LICENSE).

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## Contact

For any inquiries, please contact us at [info@famaworld.com](mailto:info@famaworld.com).

---

© 2023 Fama World. All rights reserved.
