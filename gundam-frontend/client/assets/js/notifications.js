// Global Notification System
class NotificationSystem {
    constructor() {
        this.container = null;
        this.notifications = [];
        this.maxNotifications = 5;
        this.init();
    }

    init() {
        // Create notification container
        this.container = document.createElement('div');
        this.container.id = 'notification-container';
        this.container.style.cssText = `
            position: fixed;
            top: 80px;
            right: 20px;
            z-index: 9999;
            display: flex;
            flex-direction: column;
            gap: 10px;
            max-width: 400px;
            width: 90%;
        `;
        document.body.appendChild(this.container);

        // Add notification styles
        this.addStyles();
    }

    addStyles() {
        if (document.getElementById('notification-styles')) return;

        const style = document.createElement('style');
        style.id = 'notification-styles';
        style.textContent = `
            .notification {
                padding: 16px 20px;
                border-radius: 8px;
                color: white;
                font-weight: 500;
                box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
                transform: translateX(120%);
                transition: all 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275);
                position: relative;
                overflow: hidden;
                display: flex;
                align-items: center;
                gap: 12px;
                font-family: 'Rajdhani', sans-serif;
                max-width: 100%;
                word-wrap: break-word;
            }

            .notification.show {
                transform: translateX(0);
            }

            .notification.hide {
                transform: translateX(120%);
                opacity: 0;
            }

            .notification::before {
                content: '';
                position: absolute;
                top: 0;
                left: 0;
                width: 4px;
                height: 100%;
                background: rgba(255, 255, 255, 0.3);
            }

            .notification-icon {
                font-size: 20px;
                flex-shrink: 0;
            }

            .notification-content {
                flex: 1;
            }

            .notification-title {
                font-weight: 600;
                margin-bottom: 4px;
                font-size: 14px;
            }

            .notification-message {
                font-size: 13px;
                opacity: 0.9;
                line-height: 1.4;
            }

            .notification-close {
                background: none;
                border: none;
                color: white;
                font-size: 18px;
                cursor: pointer;
                opacity: 0.7;
                transition: opacity 0.2s;
                padding: 0;
                width: 24px;
                height: 24px;
                border-radius: 50%;
                display: flex;
                align-items: center;
                justify-content: center;
            }

            .notification-close:hover {
                opacity: 1;
                background: rgba(255, 255, 255, 0.1);
            }

            .notification-progress {
                position: absolute;
                bottom: 0;
                left: 0;
                height: 3px;
                background: rgba(255, 255, 255, 0.3);
                transition: width linear;
            }

            /* Notification Types */
            .notification.success {
                background: linear-gradient(135deg, #4CAF50, #45a049);
            }

            .notification.error {
                background: linear-gradient(135deg, #f44336, #da190b);
            }

            .notification.warning {
                background: linear-gradient(135deg, #ff9800, #f57c00);
            }

            .notification.info {
                background: linear-gradient(135deg, #2196F3, #1976D2);
            }

            .notification.cart {
                background: linear-gradient(135deg, #FF0048, #d10038);
            }

            .notification.wishlist {
                background: linear-gradient(135deg, #e91e63, #c2185b);
            }

            /* Responsive */
            @media (max-width: 768px) {
                #notification-container {
                    right: 10px;
                    left: 10px;
                    width: auto;
                    max-width: none;
                }

                .notification {
                    padding: 14px 16px;
                    font-size: 14px;
                }

                .notification-icon {
                    font-size: 18px;
                }
            }

            /* Animations */
            @keyframes bounce {
                0%, 20%, 50%, 80%, 100% { transform: translateY(0); }
                40% { transform: translateY(-10px); }
                60% { transform: translateY(-5px); }
            }

            .notification.bounce {
                animation: bounce 0.6s;
            }

            /* Stack effect for multiple notifications */
            .notification:nth-child(n+2) {
                margin-top: -4px;
                z-index: -1;
            }

            .notification:nth-child(n+3) {
                margin-top: -8px;
                z-index: -2;
                transform: scale(0.98);
            }

            .notification:nth-child(n+4) {
                margin-top: -12px;
                z-index: -3;
                transform: scale(0.96);
                opacity: 0.8;
            }

            .notification:nth-child(n+5) {
                margin-top: -16px;
                z-index: -4;
                transform: scale(0.94);
                opacity: 0.6;
            }
        `;
        document.head.appendChild(style);
    }

    show({ 
        title = '', 
        message = '', 
        type = 'info', 
        duration = 4000, 
        persistent = false,
        actions = [],
        icon = null 
    }) {
        // Remove oldest notification if we exceed max
        if (this.notifications.length >= this.maxNotifications) {
            this.remove(this.notifications[0]);
        }

        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        
        const notificationIcon = this.getIcon(type, icon);
        const progressBar = duration > 0 ? '<div class="notification-progress"></div>' : '';
        
        notification.innerHTML = `
            <div class="notification-icon">${notificationIcon}</div>
            <div class="notification-content">
                ${title ? `<div class="notification-title">${title}</div>` : ''}
                <div class="notification-message">${message}</div>
                ${actions.length > 0 ? this.createActions(actions) : ''}
            </div>
            ${!persistent ? '<button class="notification-close">×</button>' : ''}
            ${progressBar}
        `;

        // Add event listeners
        if (!persistent) {
            const closeBtn = notification.querySelector('.notification-close');
            closeBtn.addEventListener('click', () => this.remove(notification));
        }

        // Add action listeners
        actions.forEach((action, index) => {
            const actionBtn = notification.querySelector(`[data-action="${index}"]`);
            if (actionBtn) {
                actionBtn.addEventListener('click', () => {
                    action.callback();
                    if (action.close !== false) {
                        this.remove(notification);
                    }
                });
            }
        });

        this.container.appendChild(notification);
        this.notifications.push(notification);

        // Trigger show animation
        requestAnimationFrame(() => {
            notification.classList.add('show');
        });

        // Auto remove after duration
        if (duration > 0 && !persistent) {
            const progressBar = notification.querySelector('.notification-progress');
            if (progressBar) {
                progressBar.style.width = '100%';
                progressBar.style.transition = `width ${duration}ms linear`;
                setTimeout(() => {
                    progressBar.style.width = '0%';
                }, 50);
            }

            setTimeout(() => {
                this.remove(notification);
            }, duration);
        }

        return notification;
    }

    getIcon(type, customIcon) {
        if (customIcon) return customIcon;

        const icons = {
            success: '✓',
            error: '✕',
            warning: '⚠',
            info: 'ℹ',
            cart: '🛒',
            wishlist: '♥'
        };

        return icons[type] || icons.info;
    }

    createActions(actions) {
        return `
            <div class="notification-actions" style="margin-top: 8px; display: flex; gap: 8px;">
                ${actions.map((action, index) => `
                    <button 
                        data-action="${index}"
                        style="
                            background: rgba(255, 255, 255, 0.2);
                            border: none;
                            color: white;
                            padding: 6px 12px;
                            border-radius: 4px;
                            cursor: pointer;
                            font-size: 12px;
                            font-weight: 500;
                            transition: background 0.2s;
                        "
                        onmouseover="this.style.background='rgba(255, 255, 255, 0.3)'"
                        onmouseout="this.style.background='rgba(255, 255, 255, 0.2)'"
                    >
                        ${action.label}
                    </button>
                `).join('')}
            </div>
        `;
    }

    remove(notification) {
        if (!notification || !notification.parentNode) return;

        notification.classList.add('hide');
        
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
                const index = this.notifications.indexOf(notification);
                if (index > -1) {
                    this.notifications.splice(index, 1);
                }
            }
        }, 300);
    }

    clear() {
        this.notifications.forEach(notification => this.remove(notification));
    }

    // Shorthand methods
    success(message, title = null, options = {}) {
        return this.show({ message, title, type: 'success', ...options });
    }

    error(message, title = null, options = {}) {
        return this.show({ message, title, type: 'error', ...options });
    }

    warning(message, title = null, options = {}) {
        return this.show({ message, title, type: 'warning', ...options });
    }

    info(message, title = null, options = {}) {
        return this.show({ message, title, type: 'info', ...options });
    }

    cart(message, title = null, options = {}) {
        return this.show({ message, title, type: 'cart', ...options });
    }

    wishlist(message, title = null, options = {}) {
        return this.show({ message, title, type: 'wishlist', ...options });
    }
}

// Initialize global notification system
const notifications = new NotificationSystem();

// Export for global use
window.notifications = notifications;

// Enhanced global notification function for backward compatibility
window.showNotification = function(message, type = 'info', title = null, options = {}) {
    return notifications.show({ message, title, type, ...options });
};

// Usage examples and common notification patterns
window.notificationPatterns = {
    // Cart notifications
    addedToCart: (productName) => notifications.cart(
        `${productName} added to cart`,
        'Success!',
        {
            actions: [
                {
                    label: 'View Cart',
                    callback: () => window.location.href = 'cart.html'
                },
                {
                    label: 'Continue Shopping',
                    callback: () => {},
                    close: true
                }
            ]
        }
    ),

    // Wishlist notifications
    addedToWishlist: (productName) => notifications.wishlist(
        `${productName} added to wishlist`,
        'Added!',
        {
            actions: [
                {
                    label: 'View Wishlist',
                    callback: () => window.location.href = 'wishlist.html'
                }
            ]
        }
    ),

    // Order notifications
    orderPlaced: (orderNumber) => notifications.success(
        `Order #${orderNumber} has been placed successfully`,
        'Order Confirmed',
        {
            duration: 6000,
            actions: [
                {
                    label: 'Track Order',
                    callback: () => window.location.href = 'account.html'
                }
            ]
        }
    ),

    // Error notifications
    loginRequired: () => notifications.warning(
        'Please log in to continue',
        'Login Required',
        {
            actions: [
                {
                    label: 'Log In',
                    callback: () => window.location.href = 'login.html'
                },
                {
                    label: 'Register',
                    callback: () => window.location.href = 'register.html'
                }
            ]
        }
    ),

    // Network error
    networkError: () => notifications.error(
        'Please check your internet connection and try again',
        'Connection Error',
        {
            persistent: true,
            actions: [
                {
                    label: 'Retry',
                    callback: () => window.location.reload()
                }
            ]
        }
    ),

    // Form validation
    formValid: () => notifications.success(
        'All fields are valid',
        'Form Valid'
    ),

    formInvalid: (errors) => notifications.error(
        errors.join(', '),
        'Please fix the following errors:'
    ),

    // Search notifications
    searchNoResults: (query) => notifications.info(
        `No results found for "${query}"`,
        'Search Results',
        {
            actions: [
                {
                    label: 'Clear Search',
                    callback: () => {
                        const searchInput = document.querySelector('.search-container input');
                        if (searchInput) searchInput.value = '';
                    }
                }
            ]
        }
    ),

    // Update notifications
    dataUpdated: (dataType) => notifications.success(
        `${dataType} updated successfully`,
        'Updated'
    ),

    // Loading notifications
    loading: (message = 'Loading...') => notifications.info(
        message,
        null,
        {
            persistent: true,
            icon: '⟳'
        }
    )
};

// Initialize notification system when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    // Auto show notifications based on URL parameters
    const urlParams = new URLSearchParams(window.location.search);
    const notification = urlParams.get('notification');
    const notificationType = urlParams.get('type') || 'info';
    
    if (notification) {
        setTimeout(() => {
            notifications.show({
                message: decodeURIComponent(notification),
                type: notificationType
            });
        }, 500);
    }
});

// Export for module systems
if (typeof module !== 'undefined' && module.exports) {
    module.exports = NotificationSystem;
}