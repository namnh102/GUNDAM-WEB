document.addEventListener("DOMContentLoaded", function() {
    // Sample product data
    const allProducts = [
        { name: "MG 1/100 GUNDAM BARBATOS", price: 3600000, image: "../assets/images/mohinh7.jpg", type: "MG", series: "Iron-Blooded Orphans", rating: 4.8 },
        { name: "MG 1/100 RX-78-2 GUNDAM", price: 3200000, image: "../assets/images/mohinh1.jpg", type: "MG", series: "Mobile Suit Gundam", rating: 4.5 },
        { name: "RG 1/144 STRIKE FREEDOM", price: 2800000, image: "../assets/images/mohinh2.jpg", type: "RG", series: "Gundam SEED", rating: 4.7 },
        { name: "HG 1/144 GUNDAM EXIA", price: 1500000, image: "../assets/images/mohinh3.jpg", type: "HG", series: "Gundam 00", rating: 4.3 },
        { name: "PG 1/60 RX-78-2 GUNDAM", price: 8500000, image: "../assets/images/mohinh4.jpg", type: "PG", series: "Mobile Suit Gundam", rating: 4.9 },
        { name: "MG 1/100 GUNDAM WING ZERO", price: 4200000, image: "../assets/images/mohinh5.jpg", type: "MG", series: "Gundam Wing", rating: 4.6 },
        { name: "RG 1/144 GUNDAM UNICORN", price: 3000000, image: "../assets/images/mohinh6.jpg", type: "RG", series: "Gundam Unicorn", rating: 4.4 },
        { name: "HG 1/144 BARBATOS LUPUS", price: 1800000, image: "../assets/images/mohinh8.jpg", type: "HG", series: "Iron-Blooded Orphans", rating: 4.2 }
    ];

    // Save products to localStorage for consistency
    localStorage.setItem("allProducts", JSON.stringify(allProducts));

    let filteredProducts = [...allProducts];
    let currentSortBy = "default";

    // DOM Elements
    const productGrid = document.querySelector(".grid-view");
    const sortSelect = document.querySelector(".sort-container select");
    const priceFilters = document.querySelectorAll("input[id^='price']");
    const typeFilters = document.querySelectorAll("input[id^='type']");
    const totalItemsElement = document.querySelector(".view-options span");

    // Check for search results
    function checkSearchResults() {
        const urlParams = new URLSearchParams(window.location.search);
        const searchTerm = urlParams.get('search');
        
        if (searchTerm) {
            document.querySelector("h1") ? 
                document.querySelector("h1").textContent = `Search results for: "${searchTerm}"` :
                document.body.insertAdjacentHTML('afterbegin', `<h1 style="text-align: center; margin: 20px 0;">Search results for: "${searchTerm}"</h1>`);
            
            // Filter products based on search
            filteredProducts = allProducts.filter(product => 
                product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                product.type.toLowerCase().includes(searchTerm.toLowerCase()) ||
                product.series.toLowerCase().includes(searchTerm.toLowerCase())
            );
        }
    }

    // Filter by price
    function filterByPrice() {
        const selectedPriceRanges = [];
        priceFilters.forEach(filter => {
            if (filter.checked) {
                const range = filter.nextElementSibling.textContent;
                selectedPriceRanges.push(range);
            }
        });

        if (selectedPriceRanges.length === 0) return allProducts;

        return allProducts.filter(product => {
            return selectedPriceRanges.some(range => {
                if (range.includes("1,000,000₫-3,000,000₫")) {
                    return product.price >= 1000000 && product.price <= 3000000;
                } else if (range.includes("3,000,000₫-4,000,000₫")) {
                    return product.price > 3000000 && product.price <= 4000000;
                } else if (range.includes("4,000,000₫-5,000,000₫")) {
                    return product.price > 4000000 && product.price <= 5000000;
                } else if (range.includes("5,000,000₫-10,000,000₫")) {
                    return product.price > 5000000 && product.price <= 10000000;
                }
                return false;
            });
        });
    }

    // Filter by type
    function filterByType() {
        const selectedTypes = [];
        typeFilters.forEach(filter => {
            if (filter.checked) {
                selectedTypes.push(filter.nextElementSibling.textContent);
            }
        });

        if (selectedTypes.length === 0) return allProducts;

        return allProducts.filter(product => {
            return selectedTypes.includes(product.type);
        });
    }

    // Apply all filters
    function applyFilters() {
        let products = [...allProducts];
        
        // Apply price filter
        const priceFiltered = filterByPrice();
        // Apply type filter
        const typeFiltered = filterByType();
        
        // Get intersection of both filters
        if (priceFiltered.length < allProducts.length || typeFiltered.length < allProducts.length) {
            products = priceFiltered.filter(product => typeFiltered.includes(product));
        }

        // Check for search results
        const urlParams = new URLSearchParams(window.location.search);
        const searchTerm = urlParams.get('search');
        
        if (searchTerm) {
            products = products.filter(product => 
                product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                product.type.toLowerCase().includes(searchTerm.toLowerCase()) ||
                product.series.toLowerCase().includes(searchTerm.toLowerCase())
            );
        }

        filteredProducts = products;
        sortProducts(currentSortBy);
        displayProducts();
    }

    // Sort products
    function sortProducts(sortBy) {
        currentSortBy = sortBy;
        
        switch(sortBy) {
            case "A-Z":
                filteredProducts.sort((a, b) => a.name.localeCompare(b.name));
                break;
            case "Z-A":
                filteredProducts.sort((a, b) => b.name.localeCompare(a.name));
                break;
            case "Price low-high":
                filteredProducts.sort((a, b) => a.price - b.price);
                break;
            case "Price high-low":
                filteredProducts.sort((a, b) => b.price - a.price);
                break;
            case "Rating":
                filteredProducts.sort((a, b) => b.rating - a.rating);
                break;
            default:
                // Keep original order
                break;
        }
    }

    // Display products
    function displayProducts() {
        if (!productGrid) return;

        if (filteredProducts.length === 0) {
            productGrid.innerHTML = `
                <div class="no-products" style="grid-column: 1/-1; text-align: center; padding: 40px;">
                    <h3>No products found</h3>
                    <p>Try adjusting your filters or search terms</p>
                </div>
            `;
            updateItemCount(0);
            return;
        }

        productGrid.innerHTML = "";
        
        filteredProducts.forEach(product => {
            const productCard = document.createElement("div");
            productCard.className = "product-card";
            
            productCard.innerHTML = `
                <img src="${product.image}" alt="${product.name}">
                <div class="product-info">
                    <div class="product-name">${product.name}</div>
                    <div class="product-price">${product.price.toLocaleString()}₫</div>
                    <div class="product-rating" style="margin-top: 8px;">
                        ${generateStars(product.rating)}
                        <span style="font-size: 12px; color: #666; margin-left: 5px;">(${product.rating})</span>
                    </div>
                </div>
            `;

            // Add click event for product detail
            productCard.addEventListener("click", function() {
                saveProductDetail(product);
                window.location.href = "product.html";
            });

            productGrid.appendChild(productCard);
        });

        updateItemCount(filteredProducts.length);
    }

    // Generate star rating HTML
    function generateStars(rating) {
        let starsHtml = "";
        const fullStars = Math.floor(rating);
        const hasHalfStar = rating % 1 !== 0;

        for (let i = 0; i < fullStars; i++) {
            starsHtml += '<span style="color: #ffd700;">★</span>';
        }
        
        if (hasHalfStar) {
            starsHtml += '<span style="color: #ffd700;">☆</span>';
        }
        
        const emptyStars = 5 - Math.ceil(rating);
        for (let i = 0; i < emptyStars; i++) {
            starsHtml += '<span style="color: #ddd;">☆</span>';
        }

        return starsHtml;
    }

    // Save product detail for product page
    function saveProductDetail(product) {
        localStorage.setItem("selectedProduct", JSON.stringify(product));
    }

    // Update item count
    function updateItemCount(count) {
        if (totalItemsElement) {
            totalItemsElement.textContent = `${count} items total`;
        }
    }

    // Add quick view functionality
    function addQuickViewListeners() {
        document.querySelectorAll(".product-card").forEach(card => {
            card.addEventListener("mouseenter", function() {
                if (!this.querySelector(".quick-view-btn")) {
                    const quickViewBtn = document.createElement("button");
                    quickViewBtn.className = "quick-view-btn";
                    quickViewBtn.textContent = "Quick View";
                    quickViewBtn.style.cssText = `
                        position: absolute;
                        top: 50%;
                        left: 50%;
                        transform: translate(-50%, -50%);
                        background: rgba(255, 0, 72, 0.9);
                        color: white;
                        border: none;
                        padding: 8px 16px;
                        border-radius: 4px;
                        cursor: pointer;
                        opacity: 0;
                        transition: opacity 0.3s;
                        z-index: 10;
                    `;
                    
                    this.style.position = "relative";
                    this.appendChild(quickViewBtn);
                    
                    setTimeout(() => {
                        quickViewBtn.style.opacity = "1";
                    }, 50);
                    
                    quickViewBtn.addEventListener("click", function(e) {
                        e.stopPropagation();
                        const productName = card.querySelector(".product-name").textContent;
                        const product = filteredProducts.find(p => p.name === productName);
                        showQuickView(product);
                    });
                }
            });

            card.addEventListener("mouseleave", function() {
                const quickViewBtn = this.querySelector(".quick-view-btn");
                if (quickViewBtn) {
                    quickViewBtn.remove();
                }
            });
        });
    }

    // Quick view modal
    function showQuickView(product) {
        const modal = document.createElement("div");
        modal.className = "quick-view-modal";
        modal.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0, 0, 0, 0.8);
            display: flex;
            justify-content: center;
            align-items: center;
            z-index: 1000;
        `;

        const modalContent = document.createElement("div");
        modalContent.style.cssText = `
            background: white;
            padding: 30px;
            border-radius: 8px;
            max-width: 90%;
            max-height: 90%;
            overflow-y: auto;
            position: relative;
        `;

        modalContent.innerHTML = `
            <button class="close-modal" style="position: absolute; top: 10px; right: 15px; background: none; border: none; font-size: 24px; cursor: pointer;">×</button>
            <div style="display: flex; gap: 20px;">
                <img src="${product.image}" alt="${product.name}" style="width: 300px; height: 300px; object-fit: cover;">
                <div>
                    <h2>${product.name}</h2>
                    <p style="color: #FF0048; font-size: 24px; font-weight: bold;">${product.price.toLocaleString()}₫</p>
                    <p><strong>Type:</strong> ${product.type}</p>
                    <p><strong>Series:</strong> ${product.series}</p>
                    <div>Rating: ${generateStars(product.rating)} (${product.rating})</div>
                    <button class="add-to-cart-modal" style="background: #FF0048; color: white; border: none; padding: 12px 24px; border-radius: 4px; cursor: pointer; margin-top: 15px;">Add to Cart</button>
                </div>
            </div>
        `;

        modal.appendChild(modalContent);
        document.body.appendChild(modal);

        // Close modal events
        modal.querySelector(".close-modal").addEventListener("click", () => modal.remove());
        modal.addEventListener("click", (e) => {
            if (e.target === modal) modal.remove();
        });

        // Add to cart functionality
        modal.querySelector(".add-to-cart-modal").addEventListener("click", () => {
            addToCartFromQuickView(product);
            modal.remove();
        });
    }

    // Add to cart from quick view
    function addToCartFromQuickView(product) {
        function getCurrentCartKey() {
            let loggedInUser = JSON.parse(localStorage.getItem("loggedInUser"));
            return loggedInUser ? `cart_${loggedInUser.email}` : "cart_guest";
        }

        const cartKey = getCurrentCartKey();
        const cart = JSON.parse(localStorage.getItem(cartKey)) || [];

        const existingProduct = cart.find(item => item.name === product.name);
        if (existingProduct) {
            existingProduct.quantity = parseInt(existingProduct.quantity) + 1;
        } else {
            cart.push({ 
                name: product.name, 
                price: product.price + '₫', 
                image: product.image, 
                quantity: 1 
            });
        }

        localStorage.setItem(cartKey, JSON.stringify(cart));
        showCartNotification();
    }

    // Show cart notification
    function showCartNotification() {
        const notification = document.createElement("div");
        notification.style.cssText = `
            position: fixed;
            bottom: 20px;
            right: 20px;
            background: #4CAF50;
            color: white;
            padding: 15px 20px;
            border-radius: 4px;
            z-index: 1000;
            box-shadow: 0 2px 10px rgba(0,0,0,0.2);
        `;
        notification.textContent = "Product added to cart!";
        document.body.appendChild(notification);

        setTimeout(() => {
            notification.remove();
        }, 3000);
    }

    // Event listeners
    if (sortSelect) {
        sortSelect.addEventListener("change", function() {
            applyFilters();
        });
    }

    // Filter event listeners
    priceFilters.forEach(filter => {
        filter.addEventListener("change", applyFilters);
    });

    typeFilters.forEach(filter => {
        filter.addEventListener("change", applyFilters);
    });

    // Initialize
    checkSearchResults();
    displayProducts();
    
    // Add quick view listeners after products are displayed
    setTimeout(() => {
        addQuickViewListeners();
    }, 100);
});