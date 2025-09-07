// order.js - Order functionality for Gundam Store
document.addEventListener("DOMContentLoaded", async function() {
    // Ensure apiService is loaded
    if (typeof window.apiService === 'undefined') {
        console.error("APIService is not loaded. Make sure apiService.js is included before order.js");
        return;
    }

    // Check if user is logged in
    const authToken = localStorage.getItem("authToken");
    if (!authToken) {
        // Handle not logged in state if needed
        console.log("User not logged in, order features will be limited");
    }

    // Order page specific functionality
    if (window.location.pathname.includes('order.html')) {
        await loadOrderDetails();
    }

    // Orders section in account page
    if (window.location.pathname.includes('account.html') && 
        (window.location.hash === '' || window.location.hash === '#orders')) {
        await loadUserOrders();
    }
});

// Load order details for a specific order
async function loadOrderDetails() {
    try {
        const orderContainer = document.querySelector('.order-details');
        if (!orderContainer) return;
        
        // Get order ID from URL
        const urlParams = new URLSearchParams(window.location.search);
        const orderId = urlParams.get('id');
        
        if (!orderId) {
            orderContainer.innerHTML = '<div class="error">Order ID not found</div>';
            return;
        }
        
        // Show loading state
        orderContainer.innerHTML = '<div class="loading">Loading order details...</div>';
        
        // Check if user is logged in
        if (!localStorage.getItem("authToken")) {
            orderContainer.innerHTML = '<div class="error">Please log in to view order details</div>';
            setTimeout(() => {
                window.location.href = `login.html?redirect=order.html?id=${orderId}`;
            }, 2000);
            return;
        }
        
        // Fetch order data
        const order = await window.apiService.getOrderById(orderId);
        
        if (!order) {
            orderContainer.innerHTML = '<div class="error">Order not found</div>';
            return;
        }
        
        // Format date
        const orderDate = new Date(order.createdAt).toLocaleDateString('vi-VN', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
        
        // Calculate totals
        const subtotal = order.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        const shipping = order.shippingPrice || 0;
        const tax = order.taxPrice || 0;
        const total = order.totalPrice || (subtotal + shipping + tax);
        
        // Generate order status badge
        const statusBadge = getOrderStatusBadge(order.status);
        
        // Generate order details HTML
        const orderHTML = `
            <div class="order-header">
                <h1>Order #${order.orderNumber || order._id}</h1>
                <div class="order-meta">
                    <div class="order-date">Placed on: ${orderDate}</div>
                    <div class="order-status">${statusBadge}</div>
                </div>
            </div>
            
            <div class="order-sections">
                <div class="order-section">
                    <h2>Items Ordered</h2>
                    <div class="order-items">
                        ${order.items.map(item => `
                            <div class="order-item">
                                <div class="item-image">
                                    <img src="${item.image || '../assets/images/mohinh1.jpg'}" alt="${item.name}">
                                </div>
                                <div class="item-details">
                                    <h3>${item.name}</h3>
                                    <p class="item-price">${formatCurrency(item.price)}</p>
                                    <p class="item-quantity">Quantity: ${item.quantity}</p>
                                </div>
                                <div class="item-total">
                                    <p>${formatCurrency(item.price * item.quantity)}</p>
                                </div>
                            </div>
                        `).join('')}
                    </div>
                </div>
                
                <div class="order-section">
                    <h2>Order Summary</h2>
                    <div class="order-summary">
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
                    </div>
                </div>
                
                <div class="order-section">
                    <h2>Shipping Information</h2>
                    <div class="shipping-info">
                        <p><strong>Name:</strong> ${order.shippingAddress.name}</p>
                        <p><strong>Address:</strong> ${order.shippingAddress.address}</p>
                        <p><strong>City:</strong> ${order.shippingAddress.city}</p>
                        <p><strong>Phone:</strong> ${order.shippingAddress.phone}</p>
                    </div>
                </div>
                
                <div class="order-section">
                    <h2>Payment Information</h2>
                    <div class="payment-info">
                        <p><strong>Method:</strong> ${order.paymentMethod}</p>
                        <p><strong>Status:</strong> ${order.isPaid ? 'Paid' : 'Not Paid'}</p>
                        ${order.isPaid ? `<p><strong>Paid on:</strong> ${new Date(order.paidAt).toLocaleDateString('vi-VN')}</p>` : ''}
                    </div>
                </div>
            </div>
            
            <div class="order-actions">
                <button id="back-to-orders" class="btn">Back to Orders</button>
                ${order.status === 'Processing' ? '<button id="cancel-order" class="btn btn-danger">Cancel Order</button>' : ''}
            </div>
        `;
        
        // Update the DOM
        orderContainer.innerHTML = orderHTML;
        
        // Setup event listeners
        setupOrderEventListeners(order);
        
    } catch (error) {
        console.error("Error loading order details:", error);
        const orderContainer = document.querySelector('.order-details');
        if (orderContainer) {
            orderContainer.innerHTML = '<div class="error">Failed to load order details. Please try again.</div>';
        }
    }
}

// Load user orders in account page
async function loadUserOrders() {
    try {
        const ordersSection = document.getElementById('orders-section');
        if (!ordersSection) return;
        
        // Check if user is logged in
        if (!localStorage.getItem("authToken")) {
            return; // Auth.js will handle redirect
        }
        
        // Show loading state
        const ordersContainer = ordersSection.querySelector('.orders-empty');
        if (ordersContainer) {
            ordersContainer.innerHTML = '<div class="loading">Loading your orders...</div>';
        }
        
        // Fetch user orders
        const response = await window.apiService.getOrders();
        const orders = response.orders || [];
        
        // Handle empty orders
        if (orders.length === 0) {
            if (ordersContainer) {
                ordersContainer.innerHTML = `
                    <img src="../assets/images/logo-myorder.jpg" alt="No orders">
                    <p>Bạn chưa có đơn hàng nào.</p>
                `;
            }
            return;
        }
        
        // Create orders list
        let ordersHTML = '<div class="orders-list">';
        
        orders.forEach(order => {
            // Format date
            const orderDate = new Date(order.createdAt).toLocaleDateString('vi-VN', {
                year: 'numeric',
                month: 'long',
                day: 'numeric'
            });
            
            // Generate order status badge
            const statusBadge = getOrderStatusBadge(order.status);
            
            ordersHTML += `
                <div class="order-card">
                    <div class="order-header">
                        <div class="order-number">
                            <h3>Order #${order.orderNumber || order._id}</h3>
                            <span class="order-date">${orderDate}</span>
                        </div>
                        <div class="order-status">${statusBadge}</div>
                    </div>
                    <div class="order-items">
                        ${order.items.slice(0, 2).map(item => `
                            <div class="order-item">
                                <div class="item-image">
                                    <img src="${item.image || '../assets/images/mohinh1.jpg'}" alt="${item.name}">
                                </div>
                                <div class="item-details">
                                    <h4>${item.name}</h4>
                                    <p class="item-quantity">Quantity: ${item.quantity}</p>
                                </div>
                            </div>
                        `).join('')}
                        ${order.items.length > 2 ? `<div class="more-items">+${order.items.length - 2} more items</div>` : ''}
                    </div>
                    <div class="order-footer">
                        <div class="order-total">
                            <span>Total:</span>
                            <span>${formatCurrency(order.totalPrice)}</span>
                        </div>
                        <div class="order-actions">
                            <a href="order.html?id=${order._id}" class="btn">View Details</a>
                        </div>
                    </div>
                </div>
            `;
        });
        
        ordersHTML += '</div>';
        
        // Update the DOM
        ordersSection.innerHTML = `
            <h2>My Orders</h2>
            ${ordersHTML}
        `;
        
    } catch (error) {
        console.error("Error loading user orders:", error);
        const ordersSection = document.getElementById('orders-section');
        if (ordersSection) {
            const ordersContainer = ordersSection.querySelector('.orders-empty');
            if (ordersContainer) {
                ordersContainer.innerHTML = '<div class="error">Failed to load orders. Please try again.</div>';
            }
        }
    }
}

// Setup event listeners for order details page
function setupOrderEventListeners(order) {
    // Back to orders button
    const backButton = document.getElementById('back-to-orders');
    if (backButton) {
        backButton.addEventListener('click', function() {
            window.location.href = 'account.html#orders';
        });
    }
    
    // Cancel order button
    const cancelButton = document.getElementById('cancel-order');
    if (cancelButton && order.status === 'Processing') {
        cancelButton.addEventListener('click', async function() {
            if (confirm('Are you sure you want to cancel this order?')) {
                try {
                    // Call API to cancel order
                    const response = await window.apiService.cancelOrder(order._id);
                    
                    if (response && response.success) {
                        alert('Order cancelled successfully');
                        // Reload page to show updated status
                        window.location.reload();
                    } else {
                        alert('Failed to cancel order. Please try again.');
                    }
                } catch (error) {
                    console.error("Error cancelling order:", error);
                    alert('Failed to cancel order. Please try again.');
                }
            }
        });
    }
}

// Get order status badge HTML
function getOrderStatusBadge(status) {
    let badgeClass = '';
    
    switch (status) {
        case 'Processing':
            badgeClass = 'status-processing';
            break;
        case 'Shipped':
            badgeClass = 'status-shipped';
            break;
        case 'Delivered':
            badgeClass = 'status-delivered';
            break;
        case 'Cancelled':
            badgeClass = 'status-cancelled';
            break;
        default:
            badgeClass = 'status-default';
    }
    
    return `<span class="status-badge ${badgeClass}">${status}</span>`;
}

// Format currency
function formatCurrency(amount) {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount);
}
