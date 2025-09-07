// cart.js - Cart functionality for Gundam Store
document.addEventListener("DOMContentLoaded", async function() {
    // Ensure apiService is loaded
    if (typeof window.apiService === 'undefined') {
        console.error("APIService is not loaded. Make sure apiService.js is included before cart.js");
        return;
    }

    // Check if user is logged in
    const authToken = localStorage.getItem("authToken");
    if (!authToken) {
        // Handle not logged in state if needed
        console.log("User not logged in, some cart features may be limited");
    }

    // Initialize cart
    await initializeCart();

    // Add to cart button functionality
    const addToCartButtons = document.querySelectorAll('.add-to-cart-btn');
    addToCartButtons.forEach(button => {
        button.addEventListener('click', async function(e) {
            e.preventDefault();
            
            // Check if user is logged in
            if (!localStorage.getItem("authToken")) {
                alert("Please log in to add items to your cart.");
                window.location.href = "login.html?redirect=cart.html";
                return;
            }
            
            const productId = this.getAttribute('data-product-id');
            const quantityInput = document.querySelector(`input[data-product-id="${productId}"]`);
            const quantity = quantityInput ? parseInt(quantityInput.value) : 1;
            
            try {
                const response = await window.apiService.addToCart(productId, quantity);
                
                if (response) {
                    updateCartCount();
                    alert("Product added to cart!");
                }
            } catch (error) {
                console.error("Error adding to cart:", error);
                alert("Failed to add product to cart. Please try again.");
            }
        });
    });

    // Cart page specific functionality
    if (window.location.pathname.includes('cart.html')) {
        setupCartPage();
    }
});

// Initialize cart and update cart count
async function initializeCart() {
    await updateCartCount();
}

// Update cart count in header
async function updateCartCount() {
    const cartCountElement = document.getElementById('cart-count');
    if (!cartCountElement) return;
    
    try {
        // Only fetch cart if user is logged in
        if (localStorage.getItem("authToken")) {
            const cartData = await window.apiService.getCart();
            const count = cartData.items ? cartData.items.length : 0;
            cartCountElement.textContent = count.toString();
        } else {
            cartCountElement.textContent = "0";
        }
    } catch (error) {
        console.error("Error updating cart count:", error);
        cartCountElement.textContent = "0";
    }
}

// Setup cart page functionality
async function setupCartPage() {
    const cartItemsContainer = document.querySelector('.cart-items');
    const cartSummaryContainer = document.querySelector('.cart-summary');
    const emptyCartMessage = document.querySelector('.empty-cart-message');
    
    if (!cartItemsContainer) return;
    
    try {
        // Check if user is logged in
        if (!localStorage.getItem("authToken")) {
            if (emptyCartMessage) emptyCartMessage.style.display = 'block';
            if (cartItemsContainer) cartItemsContainer.style.display = 'none';
            if (cartSummaryContainer) cartSummaryContainer.style.display = 'none';
            return;
        }
        
        // Fetch cart data
        const cartData = await window.apiService.getCart();
        
        // Handle empty cart
        if (!cartData.items || cartData.items.length === 0) {
            if (emptyCartMessage) emptyCartMessage.style.display = 'block';
            if (cartItemsContainer) cartItemsContainer.style.display = 'none';
            if (cartSummaryContainer) cartSummaryContainer.style.display = 'none';
            return;
        }
        
        // Display cart items
        if (emptyCartMessage) emptyCartMessage.style.display = 'none';
        if (cartItemsContainer) cartItemsContainer.style.display = 'block';
        if (cartSummaryContainer) cartSummaryContainer.style.display = 'block';
        
        // Clear existing items
        cartItemsContainer.innerHTML = '';
        
        // Add each item to the cart
        let subtotal = 0;
        
        cartData.items.forEach(item => {
            const product = item.product;
            const itemTotal = product.price * item.quantity;
            subtotal += itemTotal;
            
            const cartItemHTML = `
                <div class="cart-item" data-item-id="${item._id}">
                    <div class="item-image">
                        <img src="${product.imageUrl || '../assets/images/mohinh1.jpg'}" alt="${product.name}">
                    </div>
                    <div class="item-details">
                        <h3>${product.name}</h3>
                        <p class="item-price">${formatCurrency(product.price)}</p>
                    </div>
                    <div class="item-quantity">
                        <button class="quantity-btn decrease">-</button>
                        <input type="number" value="${item.quantity}" min="1" max="99" class="quantity-input" data-item-id="${item._id}">
                        <button class="quantity-btn increase">+</button>
                    </div>
                    <div class="item-total">
                        <p>${formatCurrency(itemTotal)}</p>
                    </div>
                    <div class="item-actions">
                        <button class="remove-item" data-item-id="${item._id}">Remove</button>
                    </div>
                </div>
            `;
            
            cartItemsContainer.innerHTML += cartItemHTML;
        });
        
        // Update summary
        const shipping = 0; // Free shipping or calculate based on rules
        const tax = subtotal * 0.1; // 10% tax or adjust as needed
        const total = subtotal + shipping + tax;
        
        if (cartSummaryContainer) {
            cartSummaryContainer.innerHTML = `
                <h2>Order Summary</h2>
                <div class="summary-row">
                    <span>Subtotal</span>
                    <span>${formatCurrency(subtotal)}</span>
                </div>
                <div class="summary-row">
                    <span>Shipping</span>
                    <span>${shipping === 0 ? 'Free' : formatCurrency(shipping)}</span>
                </div>
                <div class="summary-row">
                    <span>Tax</span>
                    <span>${formatCurrency(tax)}</span>
                </div>
                <div class="summary-row total">
                    <span>Total</span>
                    <span>${formatCurrency(total)}</span>
                </div>
                <button id="checkout-btn">Proceed to Checkout</button>
                <button id="clear-cart-btn">Clear Cart</button>
            `;
        }
        
        // Add event listeners for cart actions
        setupCartEventListeners();
        
    } catch (error) {
        console.error("Error setting up cart page:", error);
        if (emptyCartMessage) {
            emptyCartMessage.textContent = "Error loading cart. Please try again.";
            emptyCartMessage.style.display = 'block';
        }
        if (cartItemsContainer) cartItemsContainer.style.display = 'none';
        if (cartSummaryContainer) cartSummaryContainer.style.display = 'none';
    }
}

// Setup event listeners for cart actions
function setupCartEventListeners() {
    // Quantity change buttons
    const decreaseButtons = document.querySelectorAll('.quantity-btn.decrease');
    const increaseButtons = document.querySelectorAll('.quantity-btn.increase');
    const quantityInputs = document.querySelectorAll('.quantity-input');
    const removeButtons = document.querySelectorAll('.remove-item');
    const clearCartButton = document.getElementById('clear-cart-btn');
    const checkoutButton = document.getElementById('checkout-btn');
    
    // Decrease quantity
    decreaseButtons.forEach(button => {
        button.addEventListener('click', async function() {
            const input = this.nextElementSibling;
            const itemId = input.getAttribute('data-item-id');
            let value = parseInt(input.value);
            
            if (value > 1) {
                value--;
                input.value = value;
                await updateCartItemQuantity(itemId, value);
            }
        });
    });
    
    // Increase quantity
    increaseButtons.forEach(button => {
        button.addEventListener('click', async function() {
            const input = this.previousElementSibling;
            const itemId = input.getAttribute('data-item-id');
            let value = parseInt(input.value);
            
            if (value < 99) {
                value++;
                input.value = value;
                await updateCartItemQuantity(itemId, value);
            }
        });
    });
    
    // Manual quantity input
    quantityInputs.forEach(input => {
        input.addEventListener('change', async function() {
            const itemId = this.getAttribute('data-item-id');
            let value = parseInt(this.value);
            
            // Validate input
            if (isNaN(value) || value < 1) {
                value = 1;
            } else if (value > 99) {
                value = 99;
            }
            
            this.value = value;
            await updateCartItemQuantity(itemId, value);
        });
    });
    
    // Remove item
    removeButtons.forEach(button => {
        button.addEventListener('click', async function() {
            const itemId = this.getAttribute('data-item-id');
            await removeCartItem(itemId);
        });
    });
    
    // Clear cart
    if (clearCartButton) {
        clearCartButton.addEventListener('click', async function() {
            if (confirm('Are you sure you want to clear your cart?')) {
                await clearCart();
            }
        });
    }
    
    // Checkout
    if (checkoutButton) {
        checkoutButton.addEventListener('click', function() {
            window.location.href = 'checkout.html';
        });
    }
}

// Update cart item quantity
async function updateCartItemQuantity(itemId, quantity) {
    try {
        await window.apiService.updateCartItem(itemId, quantity);
        
        // Update item total and cart summary
        const cartData = await window.apiService.getCart();
        updateCartDisplay(cartData);
    } catch (error) {
        console.error("Error updating cart item quantity:", error);
        alert("Failed to update quantity. Please try again.");
    }
}

// Remove item from cart
async function removeCartItem(itemId) {
    try {
        await window.apiService.removeFromCart(itemId);
        
        // Remove item from display
        const itemElement = document.querySelector(`.cart-item[data-item-id="${itemId}"]`);
        if (itemElement) {
            itemElement.remove();
        }
        
        // Update cart count and summary
        await updateCartCount();
        
        // Fetch updated cart data
        const cartData = await window.apiService.getCart();
        
        // Check if cart is now empty
        if (!cartData.items || cartData.items.length === 0) {
            const emptyCartMessage = document.querySelector('.empty-cart-message');
            const cartItemsContainer = document.querySelector('.cart-items');
            const cartSummaryContainer = document.querySelector('.cart-summary');
            
            if (emptyCartMessage) emptyCartMessage.style.display = 'block';
            if (cartItemsContainer) cartItemsContainer.style.display = 'none';
            if (cartSummaryContainer) cartSummaryContainer.style.display = 'none';
        } else {
            // Update remaining items and summary
            updateCartDisplay(cartData);
        }
    } catch (error) {
        console.error("Error removing cart item:", error);
        alert("Failed to remove item. Please try again.");
    }
}

// Clear entire cart
async function clearCart() {
    try {
        await window.apiService.clearCart();
        
        // Update UI
        const emptyCartMessage = document.querySelector('.empty-cart-message');
        const cartItemsContainer = document.querySelector('.cart-items');
        const cartSummaryContainer = document.querySelector('.cart-summary');
        
        if (emptyCartMessage) emptyCartMessage.style.display = 'block';
        if (cartItemsContainer) cartItemsContainer.style.display = 'none';
        if (cartSummaryContainer) cartSummaryContainer.style.display = 'none';
        
        // Update cart count
        await updateCartCount();
    } catch (error) {
        console.error("Error clearing cart:", error);
        alert("Failed to clear cart. Please try again.");
    }
}

// Update cart display with new data
function updateCartDisplay(cartData) {
    if (!cartData.items || cartData.items.length === 0) return;
    
    let subtotal = 0;
    
    // Update each item's total
    cartData.items.forEach(item => {
        const product = item.product;
        const itemTotal = product.price * item.quantity;
        subtotal += itemTotal;
        
        const itemElement = document.querySelector(`.cart-item[data-item-id="${item._id}"]`);
        if (itemElement) {
            const totalElement = itemElement.querySelector('.item-total p');
            if (totalElement) {
                totalElement.textContent = formatCurrency(itemTotal);
            }
        }
    });
    
    // Update summary
    const shipping = 0; // Free shipping or calculate based on rules
    const tax = subtotal * 0.1; // 10% tax or adjust as needed
    const total = subtotal + shipping + tax;
    
    const cartSummaryContainer = document.querySelector('.cart-summary');
    if (cartSummaryContainer) {
        const subtotalElement = cartSummaryContainer.querySelector('.summary-row:nth-child(2) span:last-child');
        const taxElement = cartSummaryContainer.querySelector('.summary-row:nth-child(4) span:last-child');
        const totalElement = cartSummaryContainer.querySelector('.summary-row.total span:last-child');
        
        if (subtotalElement) subtotalElement.textContent = formatCurrency(subtotal);
        if (taxElement) taxElement.textContent = formatCurrency(tax);
        if (totalElement) totalElement.textContent = formatCurrency(total);
    }
}

// Format currency
function formatCurrency(amount) {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount);
}
