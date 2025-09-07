// product.js - Product functionality for Gundam Store
document.addEventListener("DOMContentLoaded", async function() {
    // Ensure apiService is loaded
    if (typeof window.apiService === 'undefined') {
        console.error("APIService is not loaded. Make sure apiService.js is included before product.js");
        return;
    }

    // Check if we're on a product detail page
    const isProductPage = window.location.pathname.includes('product.html');
    
    // Get product ID from URL if on product page
    let productId = null;
    if (isProductPage) {
        const urlParams = new URLSearchParams(window.location.search);
        productId = urlParams.get('id');
        
        if (productId) {
            await loadProductDetails(productId);
        } else {
            console.error("Product ID not found in URL");
            // Redirect to products page or show error
            // window.location.href = "allproduct.html";
        }
    }
    
    // Load products on all products page
    const isAllProductsPage = window.location.pathname.includes('allproduct.html');
    if (isAllProductsPage) {
        await loadAllProducts();
    }
    
    // Load featured products on home page
    const isHomePage = window.location.pathname.includes('index.html') || 
                      window.location.pathname.endsWith('/') ||
                      window.location.pathname.endsWith('/page/');
    if (isHomePage) {
        await loadFeaturedProducts();
    }
});

// Load product details for a single product
async function loadProductDetails(productId) {
    try {
        const productContainer = document.querySelector('.product-detail');
        if (!productContainer) return;
        
        // Show loading state
        productContainer.innerHTML = '<div class="loading">Loading product details...</div>';
        
        // Fetch product data
        const product = await window.apiService.getProductById(productId);
        
        if (!product) {
            productContainer.innerHTML = '<div class="error">Product not found</div>';
            return;
        }
        
        // Update product details in the DOM
        productContainer.innerHTML = `
            <div class="product-images">
                <div class="main-image">
                    <img src="${product.imageUrl || '../assets/images/mohinh1.jpg'}" alt="${product.name}">
                </div>
                <div class="thumbnail-images">
                    <img src="${product.imageUrl || '../assets/images/mohinh1.jpg'}" alt="${product.name}" class="active">
                    ${product.additionalImages ? product.additionalImages.map(img => 
                        `<img src="${img}" alt="${product.name}">`
                    ).join('') : ''}
                </div>
            </div>
            <div class="product-info">
                <h1>${product.name}</h1>
                <div class="product-price">${formatCurrency(product.price)}</div>
                <div class="product-rating">
                    ${generateStarRating(product.rating || 4.5)}
                    <span class="review-count">(${product.reviewCount || 0} reviews)</span>
                </div>
                <div class="product-description">
                    ${product.description || 'No description available'}
                </div>
                <div class="product-meta">
                    <p><strong>Category:</strong> ${product.category ? product.category.name : 'Uncategorized'}</p>
                    <p><strong>SKU:</strong> ${product.sku || 'N/A'}</p>
                    <p><strong>Availability:</strong> ${product.countInStock > 0 ? 'In Stock' : 'Out of Stock'}</p>
                </div>
                <div class="product-actions">
                    <div class="quantity-selector">
                        <button class="quantity-btn decrease">-</button>
                        <input type="number" value="1" min="1" max="${product.countInStock}" class="quantity-input" data-product-id="${product._id}">
                        <button class="quantity-btn increase">+</button>
                    </div>
                    <button class="add-to-cart-btn" data-product-id="${product._id}" ${product.countInStock <= 0 ? 'disabled' : ''}>
                        ${product.countInStock > 0 ? 'Add to Cart' : 'Out of Stock'}
                    </button>
                    <button class="add-to-wishlist-btn" data-product-id="${product._id}">
                        <i class="heart-icon"></i> Add to Wishlist
                    </button>
                </div>
            </div>
        `;
        
        // Load product reviews
        await loadProductReviews(productId);
        
        // Setup event listeners
        setupProductEventListeners(product);
        
    } catch (error) {
        console.error("Error loading product details:", error);
        const productContainer = document.querySelector('.product-detail');
        if (productContainer) {
            productContainer.innerHTML = '<div class="error">Failed to load product details. Please try again.</div>';
        }
    }
}

// Load all products for the products page
async function loadAllProducts(filters = {}) {
    try {
        const productsContainer = document.querySelector('.products-grid');
        if (!productsContainer) return;
        
        // Show loading state
        productsContainer.innerHTML = '<div class="loading">Loading products...</div>';
        
        // Fetch products data
        const response = await window.apiService.getProducts(filters);
        const products = response.products || [];
        
        if (products.length === 0) {
            productsContainer.innerHTML = '<div class="no-products">No products found</div>';
            return;
        }
        
        // Clear loading message
        productsContainer.innerHTML = '';
        
        // Add each product to the grid
        products.forEach(product => {
            const productCard = document.createElement('div');
            productCard.className = 'product-card';
            productCard.innerHTML = `
                <a href="product.html?id=${product._id}">
                    <div class="product-image">
                        <img src="${product.imageUrl || '../assets/images/mohinh1.jpg'}" alt="${product.name}">
                    </div>
                    <div class="product-info">
                        <h3>${product.name}</h3>
                        <div class="product-price">${formatCurrency(product.price)}</div>
                        <div class="product-rating">
                            ${generateStarRating(product.rating || 4)}
                        </div>
                    </div>
                </a>
                <div class="product-actions">
                    <button class="add-to-cart-btn" data-product-id="${product._id}">Add to Cart</button>
                    <button class="add-to-wishlist-btn" data-product-id="${product._id}">
                        <i class="heart-icon"></i>
                    </button>
                </div>
            `;
            
            productsContainer.appendChild(productCard);
        });
        
        // Setup event listeners for product cards
        setupProductCardEventListeners();
        
    } catch (error) {
        console.error("Error loading products:", error);
        const productsContainer = document.querySelector('.products-grid');
        if (productsContainer) {
            productsContainer.innerHTML = '<div class="error">Failed to load products. Please try again.</div>';
        }
    }
}

// Load featured products for the home page
async function loadFeaturedProducts() {
    try {
        // Featured products in carousel
        const carouselTrack = document.querySelector('.carousel-track');
        if (carouselTrack) {
            // Fetch featured products
            const response = await window.apiService.getProducts({ featured: true, limit: 7 });
            const products = response.products || [];
            
            if (products.length > 0) {
                // Clear existing items
                carouselTrack.innerHTML = '';
                
                // Add each product to the carousel
                products.forEach(product => {
                    const carouselItem = document.createElement('div');
                    carouselItem.className = 'carousel-item';
                    carouselItem.innerHTML = `
                        <a href="product.html?id=${product._id}">
                            <img src="${product.imageUrl || '../assets/images/mohinh1.jpg'}" alt="${product.name}">
                        </a>
                        <p>${product.name}</p>
                        <span class="carousel-price">${formatCurrency(product.price)}</span>
                    `;
                    
                    carouselTrack.appendChild(carouselItem);
                });
            }
        }
        
        // Top selling products
        const topSellingContainer = document.querySelector('.top-selling-container');
        if (topSellingContainer) {
            // Fetch top selling products
            const response = await window.apiService.getProducts({ sort: 'sales', limit: 8 });
            const products = response.products || [];
            
            if (products.length > 0) {
                // Clear existing items
                topSellingContainer.innerHTML = '';
                
                // Add each product to the container
                products.forEach(product => {
                    const sellingItem = document.createElement('div');
                    sellingItem.className = 'selling-item';
                    sellingItem.innerHTML = `
                        <a href="product.html?id=${product._id}">
                            <img src="${product.imageUrl || '../assets/images/mohinh1.jpg'}" alt="${product.name}">
                        </a>
                        <p>${product.name}</p>
                        <span class="carousel-price">${formatCurrency(product.price)}</span>
                    `;
                    
                    topSellingContainer.appendChild(sellingItem);
                });
            }
        }
        
    } catch (error) {
        console.error("Error loading featured products:", error);
    }
}

// Load product reviews
async function loadProductReviews(productId) {
    try {
        const reviewsContainer = document.querySelector('.product-reviews');
        if (!reviewsContainer) return;
        
        // Fetch reviews
        const response = await window.apiService.getProductReviews(productId);
        const reviews = response.reviews || [];
        
        // Create reviews section
        let reviewsHTML = `
            <h2>Customer Reviews</h2>
            <div class="review-summary">
                <div class="average-rating">
                    <div class="rating-number">${response.averageRating?.toFixed(1) || '0.0'}</div>
                    <div class="rating-stars">${generateStarRating(response.averageRating || 0)}</div>
                    <div class="rating-count">${reviews.length} reviews</div>
                </div>
            </div>
            <div class="review-form-toggle">
                <button id="write-review-btn">Write a Review</button>
            </div>
            <div class="review-form" style="display: none;">
                <h3>Write Your Review</h3>
                <form id="review-form">
                    <div class="form-group">
                        <label>Rating</label>
                        <div class="rating-input">
                            <span class="star" data-rating="1">★</span>
                            <span class="star" data-rating="2">★</span>
                            <span class="star" data-rating="3">★</span>
                            <span class="star" data-rating="4">★</span>
                            <span class="star" data-rating="5">★</span>
                        </div>
                        <input type="hidden" name="rating" id="rating-value" value="5">
                    </div>
                    <div class="form-group">
                        <label for="review-title">Title</label>
                        <input type="text" id="review-title" name="title" required>
                    </div>
                    <div class="form-group">
                        <label for="review-content">Review</label>
                        <textarea id="review-content" name="content" rows="5" required></textarea>
                    </div>
                    <button type="submit" id="submit-review">Submit Review</button>
                </form>
            </div>
        `;
        
        // Add reviews list if there are any
        if (reviews.length > 0) {
            reviewsHTML += '<div class="reviews-list">';
            
            reviews.forEach(review => {
                const date = new Date(review.createdAt).toLocaleDateString();
                
                reviewsHTML += `
                    <div class="review-item">
                        <div class="review-header">
                            <div class="review-rating">${generateStarRating(review.rating)}</div>
                            <div class="review-title">${review.title}</div>
                            <div class="review-meta">
                                <span class="review-author">${review.user.name}</span>
                                <span class="review-date">${date}</span>
                            </div>
                        </div>
                        <div class="review-content">${review.content}</div>
                    </div>
                `;
            });
            
            reviewsHTML += '</div>';
        } else {
            reviewsHTML += '<div class="no-reviews">No reviews yet. Be the first to review this product!</div>';
        }
        
        // Update the DOM
        reviewsContainer.innerHTML = reviewsHTML;
        
        // Setup review form event listeners
        setupReviewFormEventListeners(productId);
        
    } catch (error) {
        console.error("Error loading product reviews:", error);
        const reviewsContainer = document.querySelector('.product-reviews');
        if (reviewsContainer) {
            reviewsContainer.innerHTML = '<div class="error">Failed to load reviews. Please try again.</div>';
        }
    }
}

// Setup event listeners for product detail page
function setupProductEventListeners(product) {
    // Quantity selector
    const decreaseBtn = document.querySelector('.quantity-btn.decrease');
    const increaseBtn = document.querySelector('.quantity-btn.increase');
    const quantityInput = document.querySelector('.quantity-input');
    
    if (decreaseBtn && increaseBtn && quantityInput) {
        decreaseBtn.addEventListener('click', function() {
            let value = parseInt(quantityInput.value);
            if (value > 1) {
                quantityInput.value = value - 1;
            }
        });
        
        increaseBtn.addEventListener('click', function() {
            let value = parseInt(quantityInput.value);
            const max = parseInt(quantityInput.getAttribute('max'));
            if (value < max) {
                quantityInput.value = value + 1;
            }
        });
        
        quantityInput.addEventListener('change', function() {
            let value = parseInt(this.value);
            const max = parseInt(this.getAttribute('max'));
            
            if (isNaN(value) || value < 1) {
                this.value = 1;
            } else if (value > max) {
                this.value = max;
            }
        });
    }
    
    // Add to cart button
    const addToCartBtn = document.querySelector('.add-to-cart-btn');
    if (addToCartBtn) {
        addToCartBtn.addEventListener('click', async function() {
            // Check if user is logged in
            if (!localStorage.getItem("authToken")) {
                alert("Please log in to add items to your cart.");
                window.location.href = "login.html?redirect=product.html?id=" + product._id;
                return;
            }
            
            const productId = this.getAttribute('data-product-id');
            const quantity = parseInt(quantityInput.value);
            
            try {
                const response = await window.apiService.addToCart(productId, quantity);
                
                if (response) {
                    // Update cart count
                    const cartCountElement = document.getElementById('cart-count');
                    if (cartCountElement) {
                        const cartData = await window.apiService.getCart();
                        cartCountElement.textContent = cartData.items ? cartData.items.length : '0';
                    }
                    
                    alert("Product added to cart!");
                }
            } catch (error) {
                console.error("Error adding to cart:", error);
                alert("Failed to add product to cart. Please try again.");
            }
        });
    }
    
    // Add to wishlist button
    const addToWishlistBtn = document.querySelector('.add-to-wishlist-btn');
    if (addToWishlistBtn) {
        addToWishlistBtn.addEventListener('click', async function() {
            // Check if user is logged in
            if (!localStorage.getItem("authToken")) {
                alert("Please log in to add items to your wishlist.");
                window.location.href = "login.html?redirect=product.html?id=" + product._id;
                return;
            }
            
            const productId = this.getAttribute('data-product-id');
            
            try {
                const response = await window.apiService.addToWishlist(productId);
                
                if (response) {
                    alert("Product added to wishlist!");
                    // Update button style to show it's in wishlist
                    this.classList.add('in-wishlist');
                    this.innerHTML = '<i class="heart-icon filled"></i> In Wishlist';
                }
            } catch (error) {
                console.error("Error adding to wishlist:", error);
                alert("Failed to add product to wishlist. Please try again.");
            }
        });
    }
    
    // Product image thumbnails
    const thumbnails = document.querySelectorAll('.thumbnail-images img');
    const mainImage = document.querySelector('.main-image img');
    
    if (thumbnails.length > 0 && mainImage) {
        thumbnails.forEach(thumbnail => {
            thumbnail.addEventListener('click', function() {
                // Update main image
                mainImage.src = this.src;
                
                // Update active thumbnail
                thumbnails.forEach(thumb => thumb.classList.remove('active'));
                this.classList.add('active');
            });
        });
    }
}

// Setup event listeners for product cards on product listing pages
function setupProductCardEventListeners() {
    // Add to cart buttons
    const addToCartButtons = document.querySelectorAll('.product-card .add-to-cart-btn');
    addToCartButtons.forEach(button => {
        button.addEventListener('click', async function(e) {
            e.preventDefault();
            e.stopPropagation();
            
            // Check if user is logged in
            if (!localStorage.getItem("authToken")) {
                alert("Please log in to add items to your cart.");
                window.location.href = "login.html?redirect=allproduct.html";
                return;
            }
            
            const productId = this.getAttribute('data-product-id');
            
            try {
                const response = await window.apiService.addToCart(productId, 1);
                
                if (response) {
                    // Update cart count
                    const cartCountElement = document.getElementById('cart-count');
                    if (cartCountElement) {
                        const cartData = await window.apiService.getCart();
                        cartCountElement.textContent = cartData.items ? cartData.items.length : '0';
                    }
                    
                    alert("Product added to cart!");
                }
            } catch (error) {
                console.error("Error adding to cart:", error);
                alert("Failed to add product to cart. Please try again.");
            }
        });
    });
    
    // Add to wishlist buttons
    const addToWishlistButtons = document.querySelectorAll('.product-card .add-to-wishlist-btn');
    addToWishlistButtons.forEach(button => {
        button.addEventListener('click', async function(e) {
            e.preventDefault();
            e.stopPropagation();
            
            // Check if user is logged in
            if (!localStorage.getItem("authToken")) {
                alert("Please log in to add items to your wishlist.");
                window.location.href = "login.html?redirect=allproduct.html";
                return;
            }
            
            const productId = this.getAttribute('data-product-id');
            
            try {
                const response = await window.apiService.addToWishlist(productId);
                
                if (response) {
                    alert("Product added to wishlist!");
                    // Update button style to show it's in wishlist
                    this.classList.add('in-wishlist');
                    this.querySelector('.heart-icon').classList.add('filled');
                }
            } catch (error) {
                console.error("Error adding to wishlist:", error);
                alert("Failed to add product to wishlist. Please try again.");
            }
        });
    });
}

// Setup event listeners for review form
function setupReviewFormEventListeners(productId) {
    // Toggle review form
    const writeReviewBtn = document.getElementById('write-review-btn');
    const reviewForm = document.querySelector('.review-form');
    
    if (writeReviewBtn && reviewForm) {
        writeReviewBtn.addEventListener('click', function() {
            // Check if user is logged in
            if (!localStorage.getItem("authToken")) {
                alert("Please log in to write a review.");
                window.location.href = `login.html?redirect=product.html?id=${productId}`;
                return;
            }
            
            reviewForm.style.display = reviewForm.style.display === 'none' ? 'block' : 'none';
        });
    }
    
    // Star rating input
    const stars = document.querySelectorAll('.rating-input .star');
    const ratingInput = document.getElementById('rating-value');
    
    if (stars.length > 0 && ratingInput) {
        stars.forEach(star => {
            star.addEventListener('click', function() {
                const rating = this.getAttribute('data-rating');
                ratingInput.value = rating;
                
                // Update visual state
                stars.forEach(s => {
                    if (s.getAttribute('data-rating') <= rating) {
                        s.classList.add('selected');
                    } else {
                        s.classList.remove('selected');
                    }
                });
            });
            
            // Initialize with 5 stars selected
            if (star.getAttribute('data-rating') <= 5) {
                star.classList.add('selected');
            }
        });
    }
    
    // Submit review form
    const reviewFormElement = document.getElementById('review-form');
    
    if (reviewFormElement) {
        reviewFormElement.addEventListener('submit', async function(e) {
            e.preventDefault();
            
            // Check if user is logged in
            if (!localStorage.getItem("authToken")) {
                alert("Please log in to submit a review.");
                window.location.href = `login.html?redirect=product.html?id=${productId}`;
                return;
            }
            
            const rating = document.getElementById('rating-value').value;
            const title = document.getElementById('review-title').value;
            const content = document.getElementById('review-content').value;
            
            try {
                const reviewData = {
                    productId,
                    rating: parseInt(rating),
                    title,
                    content
                };
                
                const response = await window.apiService.addReview(reviewData);
                
                if (response) {
                    alert("Thank you for your review!");
                    // Reload reviews
                    await loadProductReviews(productId);
                }
            } catch (error) {
                console.error("Error submitting review:", error);
                alert("Failed to submit review. Please try again.");
            }
        });
    }
}

// Generate star rating HTML
function generateStarRating(rating) {
    const fullStars = Math.floor(rating);
    const halfStar = rating % 1 >= 0.5;
    const emptyStars = 5 - fullStars - (halfStar ? 1 : 0);
    
    let starsHTML = '';
    
    // Full stars
    for (let i = 0; i < fullStars; i++) {
        starsHTML += '<span class="star full">★</span>';
    }
    
    // Half star
    if (halfStar) {
        starsHTML += '<span class="star half">★</span>';
    }
    
    // Empty stars
    for (let i = 0; i < emptyStars; i++) {
        starsHTML += '<span class="star empty">☆</span>';
    }
    
    return starsHTML;
}

// Format currency
function formatCurrency(amount) {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount);
}
