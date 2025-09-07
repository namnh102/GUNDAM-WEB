// wishlist.js - Wishlist functionality for Gundam Store
document.addEventListener("DOMContentLoaded", async function() {
    // Ensure apiService is loaded
    if (typeof window.apiService === 'undefined') {
        console.error("APIService is not loaded. Make sure apiService.js is included before wishlist.js");
        return;
    }

    // Check if user is logged in
    const authToken = localStorage.getItem("authToken");
    if (!authToken) {
        // Handle not logged in state if needed
        console.log("User not logged in, wishlist features will be limited");
    }

    // Wishlist page specific functionality
    if (window.location.pathname.includes('account.html') && window.location.hash === '#wishlist') {
        // Show wishlist section
        showWishlistSection();
    }

    // Add to wishlist button functionality (on product pages)
    setupWishlistButtons();
});

// Setup wishlist buttons across the site
function setupWishlistButtons() {
    const addToWishlistButtons = document.querySelectorAll('.add-to-wishlist-btn');
    
    addToWishlistButtons.forEach(button => {
        button.addEventListener('click', async function(e) {
            e.preventDefault();
            
            // Check if user is logged in
            if (!localStorage.getItem("authToken")) {
                alert("Please log in to add items to your wishlist.");
                const currentPage = window.location.pathname.split('/').pop();
                window.location.href = `login.html?redirect=${currentPage}`;
                return;
            }
            
            const productId = this.getAttribute('data-product-id');
            
            try {
                const response = await window.apiService.addToWishlist(productId);
                
                if (response) {
                    alert("Product added to wishlist!");
                    // Update button style to show it's in wishlist
                    this.classList.add('in-wishlist');
                    const heartIcon = this.querySelector('.heart-icon');
                    if (heartIcon) {
                        heartIcon.classList.add('filled');
                    }
                }
            } catch (error) {
                console.error("Error adding to wishlist:", error);
                alert("Failed to add product to wishlist. Please try again.");
            }
        });
    });
}

// Show wishlist section in account page
async function showWishlistSection() {
    // Get DOM elements
    const ordersSection = document.getElementById('orders-section');
    const addressSection = document.getElementById('address-section');
    const wishlistSection = document.getElementById('wishlist-section');
    const passwordSection = document.getElementById('password-section');
    
    // Update menu active state
    const menuItems = document.querySelectorAll('.menu-item');
    menuItems.forEach(item => item.classList.remove('active'));
    const wishlistMenuItem = document.getElementById('my-wishlist');
    if (wishlistMenuItem) {
        wishlistMenuItem.classList.add('active');
    }
    
    // Hide other sections
    if (ordersSection) ordersSection.style.display = 'none';
    if (addressSection) addressSection.style.display = 'none';
    if (passwordSection) passwordSection.style.display = 'none';
    
    // Show wishlist section
    if (wishlistSection) {
        wishlistSection.style.display = 'block';
        
        // Load wishlist items
        await loadWishlistItems();
    }
}

// Load wishlist items
async function loadWishlistItems() {
    try {
        const wishlistItems = document.getElementById('wishlist-items');
        const emptyWishlist = document.getElementById('empty-wishlist');
        const wishlistSummary = document.getElementById('wishlist-summary');
        
        if (!wishlistItems || !emptyWishlist || !wishlistSummary) return;
        
        // Check if user is logged in
        if (!localStorage.getItem("authToken")) {
            emptyWishlist.style.display = 'block';
            wishlistItems.style.display = 'none';
            wishlistSummary.style.display = 'none';
            return;
        }
        
        // Fetch wishlist data
        const wishlistData = await window.apiService.getWishlist();
        
        // Handle empty wishlist
        if (!wishlistData.items || wishlistData.items.length === 0) {
            emptyWishlist.style.display = 'block';
            wishlistItems.style.display = 'none';
            wishlistSummary.style.display = 'none';
            return;
        }
        
        // Display wishlist items
        emptyWishlist.style.display = 'none';
        wishlistItems.style.display = 'grid';
        wishlistSummary.style.display = 'block';
        
        // Clear existing items
        wishlistItems.innerHTML = '';
        
        // Add each item to the wishlist
        let totalValue = 0;
        
        wishlistData.items.forEach(item => {
            const product = item.product;
            totalValue += product.price;
            
            const wishlistItemHTML = `
                <div class="wishlist-item" data-product-id="${product._id}">
                    <div class="item-image">
                        <img src="${product.imageUrl || '../assets/images/mohinh1.jpg'}" alt="${product.name}">
                    </div>
                    <div class="item-details">
                        <h3><a href="product.html?id=${product._id}">${product.name}</a></h3>
                        <p class="item-price">${formatCurrency(product.price)}</p>
                        <p class="item-status">${product.countInStock > 0 ? 'In Stock' : 'Out of Stock'}</p>
                    </div>
                    <div class="item-actions">
                        <button class="add-to-cart-btn" data-product-id="${product._id}" ${product.countInStock <= 0 ? 'disabled' : ''}>
                            ${product.countInStock > 0 ? 'Add to Cart' : 'Out of Stock'}
                        </button>
                        <button class="remove-from-wishlist-btn" data-product-id="${product._id}">Remove</button>
                    </div>
                </div>
            `;
            
            wishlistItems.innerHTML += wishlistItemHTML;
        });
        
        // Update summary
        const totalItemsElement = document.getElementById('total-wishlist-items');
        const totalValueElement = document.getElementById('total-wishlist-value');
        
        if (totalItemsElement) {
            totalItemsElement.textContent = wishlistData.items.length;
        }
        
        if (totalValueElement) {
            totalValueElement.textContent = formatCurrency(totalValue);
        }
        
        // Setup event listeners for wishlist actions
        setupWishlistEventListeners();
        
    } catch (error) {
        console.error("Error loading wishlist items:", error);
        const wishlistItems = document.getElementById('wishlist-items');
        const emptyWishlist = document.getElementById('empty-wishlist');
        
        if (emptyWishlist) {
            emptyWishlist.innerHTML = '<div class="error">Failed to load wishlist. Please try again.</div>';
            emptyWishlist.style.display = 'block';
        }
        
        if (wishlistItems) {
            wishlistItems.style.display = 'none';
        }
    }
}

// Setup event listeners for wishlist actions
function setupWishlistEventListeners() {
    // Add to cart buttons
    const addToCartButtons = document.querySelectorAll('.wishlist-item .add-to-cart-btn');
    addToCartButtons.forEach(button => {
        button.addEventListener('click', async function() {
            const productId = this.getAttribute('data-product-id');
            
            try {
                const response = await window.apiService.addToCart(productId, 1);
                
                if (response) {
                    alert("Product added to cart!");
                    
                    // Update cart count
                    const cartCountElement = document.getElementById('cart-count');
                    if (cartCountElement) {
                        const cartData = await window.apiService.getCart();
                        cartCountElement.textContent = cartData.items ? cartData.items.length : '0';
                    }
                }
            } catch (error) {
                console.error("Error adding to cart:", error);
                alert("Failed to add product to cart. Please try again.");
            }
        });
    });
    
    // Remove from wishlist buttons
    const removeButtons = document.querySelectorAll('.remove-from-wishlist-btn');
    removeButtons.forEach(button => {
        button.addEventListener('click', async function() {
            const productId = this.getAttribute('data-product-id');
            
            try {
                await window.apiService.removeFromWishlist(productId);
                
                // Remove item from display
                const itemElement = document.querySelector(`.wishlist-item[data-product-id="${productId}"]`);
                if (itemElement) {
                    itemElement.remove();
                }
                
                // Check if wishlist is now empty
                const wishlistItems = document.getElementById('wishlist-items');
                if (wishlistItems && wishlistItems.children.length === 0) {
                    const emptyWishlist = document.getElementById('empty-wishlist');
                    const wishlistSummary = document.getElementById('wishlist-summary');
                    
                    if (emptyWishlist) emptyWishlist.style.display = 'block';
                    if (wishlistItems) wishlistItems.style.display = 'none';
                    if (wishlistSummary) wishlistSummary.style.display = 'none';
                } else {
                    // Update summary
                    updateWishlistSummary();
                }
            } catch (error) {
                console.error("Error removing from wishlist:", error);
                alert("Failed to remove product from wishlist. Please try again.");
            }
        });
    });
    
    // Clear all button
    const clearAllButton = document.getElementById('clear-all-wishlist');
    if (clearAllButton) {
        clearAllButton.addEventListener('click', async function() {
            if (confirm('Are you sure you want to clear your wishlist?')) {
                try {
                    await window.apiService.clearWishlist();
                    
                    // Update UI
                    const emptyWishlist = document.getElementById('empty-wishlist');
                    const wishlistItems = document.getElementById('wishlist-items');
                    const wishlistSummary = document.getElementById('wishlist-summary');
                    
                    if (emptyWishlist) emptyWishlist.style.display = 'block';
                    if (wishlistItems) wishlistItems.style.display = 'none';
                    if (wishlistSummary) wishlistSummary.style.display = 'none';
                } catch (error) {
                    console.error("Error clearing wishlist:", error);
                    alert("Failed to clear wishlist. Please try again.");
                }
            }
        });
    }
    
    // Add all to cart button
    const addAllToCartButton = document.getElementById('add-all-to-cart');
    if (addAllToCartButton) {
        addAllToCartButton.addEventListener('click', async function() {
            try {
                const wishlistData = await window.apiService.getWishlist();
                
                if (!wishlistData.items || wishlistData.items.length === 0) {
                    alert("Your wishlist is empty.");
                    return;
                }
                
                // Add each item to cart
                let addedCount = 0;
                for (const item of wishlistData.items) {
                    if (item.product.countInStock > 0) {
                        await window.apiService.addToCart(item.product._id, 1);
                        addedCount++;
                    }
                }
                
                if (addedCount > 0) {
                    alert(`${addedCount} items added to cart!`);
                    
                    // Update cart count
                    const cartCountElement = document.getElementById('cart-count');
                    if (cartCountElement) {
                        const cartData = await window.apiService.getCart();
                        cartCountElement.textContent = cartData.items ? cartData.items.length : '0';
                    }
                    
                    // Redirect to cart
                    window.location.href = "cart.html";
                } else {
                    alert("No items could be added to cart. All items may be out of stock.");
                }
            } catch (error) {
                console.error("Error adding all to cart:", error);
                alert("Failed to add items to cart. Please try again.");
            }
        });
    }
    
    // View toggle buttons
    const gridViewButton = document.getElementById('grid-view-btn');
    const listViewButton = document.getElementById('list-view-btn');
    const wishlistItemsContainer = document.getElementById('wishlist-items');
    
    if (gridViewButton && listViewButton && wishlistItemsContainer) {
        gridViewButton.addEventListener('click', function() {
            wishlistItemsContainer.classList.remove('list-view');
            wishlistItemsContainer.classList.add('grid-view');
            gridViewButton.classList.add('active');
            listViewButton.classList.remove('active');
        });
        
        listViewButton.addEventListener('click', function() {
            wishlistItemsContainer.classList.remove('grid-view');
            wishlistItemsContainer.classList.add('list-view');
            listViewButton.classList.add('active');
            gridViewButton.classList.remove('active');
        });
    }
}

// Update wishlist summary after changes
async function updateWishlistSummary() {
    try {
        const wishlistData = await window.apiService.getWishlist();
        
        // Calculate total value
        let totalValue = 0;
        if (wishlistData.items) {
            wishlistData.items.forEach(item => {
                totalValue += item.product.price;
            });
        }
        
        // Update summary elements
        const totalItemsElement = document.getElementById('total-wishlist-items');
        const totalValueElement = document.getElementById('total-wishlist-value');
        
        if (totalItemsElement) {
            totalItemsElement.textContent = wishlistData.items ? wishlistData.items.length : '0';
        }
        
        if (totalValueElement) {
            totalValueElement.textContent = formatCurrency(totalValue);
        }
    } catch (error) {
        console.error("Error updating wishlist summary:", error);
    }
}

// Format currency
function formatCurrency(amount) {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount);
}
