// apiService.js - Frontend API integration service
class APIService {
    constructor() {
        // Base API URL - change this to match your backend
        this.baseUrl = 'http://localhost:5000/api';
        this.authToken = localStorage.getItem('authToken');
    }

    // Helper method for making API requests
    async fetchAPI(endpoint, options = {}) {
        const url = `${this.baseUrl}${endpoint}`;
        
        // Default headers
        const headers = {
            'Content-Type': 'application/json',
            ...options.headers
        };

        // Add auth token if available
        if (this.authToken) {
            headers['Authorization'] = `Bearer ${this.authToken}`;
        }

        try {
            const response = await fetch(url, {
                ...options,
                headers
            });

            // Try to parse JSON response, handle non-JSON responses gracefully
            let data;
            const contentType = response.headers.get("content-type");
            if (contentType && contentType.indexOf("application/json") !== -1) {
                data = await response.json();
            } else {
                // Handle non-JSON responses (like plain text or HTML error pages)
                data = { message: await response.text() }; // Store the text response in message
                // If response is ok but not JSON, return the text
                if (response.ok) return { success: true, data: data.message }; 
            }

            // Handle API errors based on status code
            if (!response.ok) {
                // Use message from JSON data if available, otherwise use status text or generic message
                throw new Error(data.message || response.statusText || 'Something went wrong');
            }

            return data;
        } catch (error) {
            console.error(`API Error (${endpoint}):`, error);
            // Ensure the error thrown has a message property
            throw new Error(error.message || 'An unexpected error occurred');
        }
    }

    // AUTH ENDPOINTS

    // Register a new user
    async register(userData) {
        try {
            // Backend expects: firstName, lastName, email, password
            // Frontend sends: firstName, lastName, email, phone, password
            // Backend validation doesn't check for phone, so it should be okay.
            const response = await this.fetchAPI('/auth/register', {
                method: 'POST',
                body: JSON.stringify(userData)
            });
            
            return {
                success: true,
                ...response
            };
        } catch (error) {
            return {
                success: false,
                message: error.message
            };
        }
    }

    // Login user
    async login(credentials) {
        try {
            const response = await this.fetchAPI('/auth/login', {
                method: 'POST',
                body: JSON.stringify(credentials)
            });
            
            // Store auth token and user info
            if (response.token) {
                localStorage.setItem('authToken', response.token);
                // Ensure user object exists before stringifying
                if (response.user) {
                    localStorage.setItem('loggedInUser', JSON.stringify(response.user));
                } else {
                     localStorage.removeItem('loggedInUser'); // Remove if user object is missing
                }
                this.authToken = response.token;
            }
            
            return {
                success: true,
                ...response
            };
        } catch (error) {
            return {
                success: false,
                message: error.message
            };
        }
    }

    // Logout user
    logout() {
        localStorage.removeItem('authToken');
        localStorage.removeItem('loggedInUser');
        this.authToken = null;
    }

    // Get current user profile (Uses /users/profile as per userRoutes.js)
    async getUserProfile() {
        try {
            return await this.fetchAPI('/users/profile');
        } catch (error) {
            console.error('Failed to get user profile:', error);
            return null;
        }
    }

    // Update user profile
    async updateUserProfile(userData) {
        try {
            const response = await this.fetchAPI('/users/profile', {
                method: 'PUT',
                body: JSON.stringify(userData)
            });
            
            // Update stored user data
            if (response.user) {
                localStorage.setItem('loggedInUser', JSON.stringify(response.user));
            }
            
            return {
                success: true,
                ...response
            };
        } catch (error) {
            return {
                success: false,
                message: error.message
            };
        }
    }

    // Change password - NOTE: Backend route /users/change-password is MISSING
    async changePassword(passwordData) {
        console.warn("Attempted to call changePassword, but the backend route '/users/change-password' is likely missing.");
        // try {
        //     const response = await this.fetchAPI('/users/change-password', {
        //         method: 'PUT',
        //         body: JSON.stringify(passwordData)
        //     });
        //     return {
        //         success: true,
        //         ...response
        //     };
        // } catch (error) {
        //     return {
        //         success: false,
        //         message: error.message
        //     };
        // }
        return { success: false, message: "Functionality not available on backend." };
    }

    // Request password reset
    async requestPasswordReset(email) {
        try {
            const response = await this.fetchAPI('/auth/forgot-password', {
                method: 'POST',
                body: JSON.stringify({ email })
            });
            
            return {
                success: true,
                ...response
            };
        } catch (error) {
            return {
                success: false,
                message: error.message
            };
        }
    }

    // Reset password with token
    // FIX: Changed method to PUT, path includes token, sends only password in body
    async resetPassword(token, newPassword) {
        try {
            const response = await this.fetchAPI(`/auth/reset-password/${token}`, { // Path includes token
                method: 'PUT', // Method is PUT
                body: JSON.stringify({ password: newPassword }) // Only send new password
            });
            
            return {
                success: true,
                ...response
            };
        } catch (error) {
            return {
                success: false,
                message: error.message
            };
        }
    }

    // PRODUCT ENDPOINTS

    // Get all products
    async getProducts(params = {}) {
        const queryParams = new URLSearchParams();
        
        // Add query parameters if provided
        Object.entries(params).forEach(([key, value]) => {
            if (value !== undefined && value !== null) {
                queryParams.append(key, value);
            }
        });
        
        const queryString = queryParams.toString() ? `?${queryParams.toString()}` : '';
        
        try {
            return await this.fetchAPI(`/products${queryString}`);
        } catch (error) {
            console.error('Failed to get products:', error);
            return { products: [], pagination: {} }; // Return empty structure
        }
    }

    // Get product by ID or Slug
    async getProductByIdentifier(identifier) {
        try {
            return await this.fetchAPI(`/products/${identifier}`);
        } catch (error) {
            console.error(`Failed to get product ${identifier}:`, error);
            return null;
        }
    }

    // Get products by category
    // FIX: Use GET /products with category query param
    async getProductsByCategory(categoryId, params = {}) {
        const allParams = { ...params, category: categoryId }; // Add category to other params
        return this.getProducts(allParams); // Reuse getProducts
    }

    // Search products
    // FIX: Use 'keyword' query parameter instead of 'q'
    async searchProducts(searchTerm, params = {}) {
         const queryParams = new URLSearchParams();
         if (searchTerm) {
             queryParams.append('keyword', searchTerm); // Use 'keyword'
         }
         Object.entries(params).forEach(([key, value]) => {
            if (value !== undefined && value !== null) {
                queryParams.append(key, value);
            }
        });
        const queryString = queryParams.toString() ? `?${queryParams.toString()}` : '';
        try {
            // Backend route is /products/search, but standard filtering on /products might be intended
            // Assuming search uses standard filtering on /products for now
            // If /products/search is truly separate, adjust the path here.
            // Let's stick to the defined backend route /products/search for now.
            return await this.fetchAPI(`/products/search${queryString}`);
        } catch (error) {
            console.error(`Failed to search products for "${searchTerm}":`, error);
            return { products: [], pagination: {} };
        }
    }

    // CATEGORY ENDPOINTS

    // Get all categories
    async getCategories() {
        try {
            return await this.fetchAPI('/categories');
        } catch (error) {
            console.error('Failed to get categories:', error);
            return { categories: [] };
        }
    }

    // CART ENDPOINTS

    // Get user cart
    async getCart() {
        try {
            return await this.fetchAPI('/cart');
        } catch (error) {
            console.error('Failed to get cart:', error);
            // Return a default cart structure on error
            return { items: [], totalPrice: 0, totalQuantity: 0 }; 
        }
    }

    // Add item to cart
    // FIX: Changed path to /cart/items
    async addToCart(productId, quantity = 1) {
        try {
            return await this.fetchAPI('/cart/items', {
                method: 'POST',
                body: JSON.stringify({ productId, quantity })
            });
        } catch (error) {
            console.error('Failed to add item to cart:', error);
            throw error;
        }
    }

    // Update cart item quantity
    // FIX: Changed path to /cart/items/:itemId
    async updateCartItem(itemId, quantity) {
        try {
            return await this.fetchAPI(`/cart/items/${itemId}`, {
                method: 'PUT',
                body: JSON.stringify({ quantity })
            });
        } catch (error) {
            console.error('Failed to update cart item:', error);
            throw error;
        }
    }

    // Remove item from cart
    // FIX: Changed path to /cart/items/:itemId
    async removeFromCart(itemId) {
        try {
            return await this.fetchAPI(`/cart/items/${itemId}`, {
                method: 'DELETE'
            });
        } catch (error) {
            console.error('Failed to remove item from cart:', error);
            throw error;
        }
    }

    // Clear cart
    async clearCart() {
        try {
            return await this.fetchAPI('/cart', {
                method: 'DELETE'
            });
        } catch (error) {
            console.error('Failed to clear cart:', error);
            throw error;
        }
    }

    // WISHLIST ENDPOINTS

    // Get user wishlist
    async getWishlist() {
        try {
            return await this.fetchAPI('/wishlist');
        } catch (error) {
            console.error('Failed to get wishlist:', error);
            return { items: [] };
        }
    }

    // Add item to wishlist
    async addToWishlist(productId) {
        try {
            return await this.fetchAPI('/wishlist', {
                method: 'POST',
                body: JSON.stringify({ productId })
            });
        } catch (error) {
            console.error('Failed to add item to wishlist:', error);
            throw error;
        }
    }

    // Remove item from wishlist
    async removeFromWishlist(productId) {
        try {
            return await this.fetchAPI(`/wishlist/${productId}`, {
                method: 'DELETE'
            });
        } catch (error) {
            console.error('Failed to remove item from wishlist:', error);
            throw error;
        }
    }

    // Clear wishlist - NOTE: Backend route DELETE /wishlist is MISSING
    // FIX: Removed this function as backend doesn't support it
    // async clearWishlist() { ... }

    // ORDER ENDPOINTS

    // Get user orders
    // FIX: Changed path to /orders/myorders
    async getMyOrders(params = {}) {
        const queryParams = new URLSearchParams();
        Object.entries(params).forEach(([key, value]) => {
            if (value !== undefined && value !== null) {
                queryParams.append(key, value);
            }
        });
        const queryString = queryParams.toString() ? `?${queryParams.toString()}` : '';
        try {
            return await this.fetchAPI(`/orders/myorders${queryString}`);
        } catch (error) {
            console.error('Failed to get orders:', error);
            return { orders: [], pagination: {} };
        }
    }

    // Get order by ID
    async getOrderById(orderId) {
        try {
            return await this.fetchAPI(`/orders/${orderId}`);
        } catch (error) {
            console.error(`Failed to get order ${orderId}:`, error);
            return null;
        }
    }

    // Create new order
    async createOrder(orderData) {
        try {
            return await this.fetchAPI('/orders', {
                method: 'POST',
                body: JSON.stringify(orderData)
            });
        } catch (error) {
            console.error('Failed to create order:', error);
            throw error;
        }
    }

    // REVIEW ENDPOINTS

    // Get product reviews
    // FIX: Changed path to /products/:productId/reviews
    async getProductReviews(productId) {
        try {
            // Backend route is nested under products
            return await this.fetchAPI(`/products/${productId}/reviews`);
        } catch (error) {
            console.error(`Failed to get reviews for product ${productId}:`, error);
            return { reviews: [] };
        }
    }

    // Add product review
    // FIX: Changed path to /products/:productId/reviews, added productId param
    async addReview(productId, reviewData) {
        try {
            // Backend route is nested under products
            return await this.fetchAPI(`/products/${productId}/reviews`, {
                method: 'POST',
                body: JSON.stringify(reviewData)
            });
        } catch (error) {
            console.error('Failed to add review:', error);
            throw error;
        }
    }

    // CONTACT ENDPOINTS

    // Send contact message
    async sendContactMessage(messageData) {
        try {
            return await this.fetchAPI('/contact', {
                method: 'POST',
                body: JSON.stringify(messageData)
            });
        } catch (error) {
            console.error('Failed to send contact message:', error);
            throw error;
        }
    }
    
    // USER ADDRESS MANAGEMENT (Placeholder - requires frontend implementation)
    // NOTE: Backend routes exist, but frontend functions are not implemented here.
    async getUserAddresses() {
        console.warn("getUserAddresses called, but frontend implementation is missing.");
        // try { return await this.fetchAPI('/users/addresses'); } catch (error) { ... }
        return { addresses: [] };
    }
    async addUserAddress(addressData) {
        console.warn("addUserAddress called, but frontend implementation is missing.");
        // try { return await this.fetchAPI('/users/addresses', { method: 'POST', body: JSON.stringify(addressData) }); } catch (error) { ... }
        return { success: false, message: "Functionality not implemented in frontend." };
    }
    async updateUserAddress(addressId, addressData) {
        console.warn("updateUserAddress called, but frontend implementation is missing.");
        // try { return await this.fetchAPI(`/users/addresses/${addressId}`, { method: 'PUT', body: JSON.stringify(addressData) }); } catch (error) { ... }
        return { success: false, message: "Functionality not implemented in frontend." };
    }
    async deleteUserAddress(addressId) {
        console.warn("deleteUserAddress called, but frontend implementation is missing.");
        // try { return await this.fetchAPI(`/users/addresses/${addressId}`, { method: 'DELETE' }); } catch (error) { ... }
        return { success: false, message: "Functionality not implemented in frontend." };
    }
    async setDefaultAddress(addressId, type) {
        console.warn("setDefaultAddress called, but frontend implementation is missing.");
        // try { return await this.fetchAPI(`/users/addresses/${addressId}/default`, { method: 'PUT', body: JSON.stringify({ type }) }); } catch (error) { ... }
        return { success: false, message: "Functionality not implemented in frontend." };
    }
}

// Create and export a global instance
window.apiService = new APIService();

