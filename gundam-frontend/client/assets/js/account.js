// account.js - Refactored to use apiService

document.addEventListener("DOMContentLoaded", async function () {
    console.log("Account page loaded - Refactored");

    // Ensure apiService is loaded
    if (typeof window.apiService === 'undefined') {
        console.error("APIService is not loaded. Make sure apiService.js is included before account.js");
        showNotification("Lỗi hệ thống, không thể tải dữ liệu tài khoản.", "error");
        return; // Stop execution
    }

    // Check login status (handled by auth.js, but double-check here for safety)
    const authToken = localStorage.getItem("authToken");
    if (!authToken) {
        // auth.js should have already redirected, but as a fallback:
        console.warn("User not logged in, redirecting from account.js");
        window.location.href = "login.html?redirect=account.html";
        return;
    }

    // Get DOM elements
    const ordersSection = document.getElementById("orders-section");
    const addressSection = document.getElementById("address-section");
    const wishlistSection = document.getElementById("wishlist-section");
    const passwordSection = document.getElementById("password-section");

    const myOrdersBtn = document.getElementById("my-orders");
    const addressBtn = document.getElementById("address-default");
    const myWishlistBtn = document.getElementById("my-wishlist");
    const changePasswordBtn = document.getElementById("change-password");

    // User Info elements
    const nameInput = document.getElementById("name");
    const phoneInput = document.getElementById("phone");
    const emailInput = document.getElementById("email"); // Usually read-only
    const saveInfoBtn = document.getElementById("save-btn"); // Renamed from saveBtn for clarity

    // Address elements
    const firstNameInput = document.getElementById("first-name"); // Assuming this maps to user's name or a specific address field
    const addressPhoneInput = document.getElementById("address-phone");
    const addressInput = document.getElementById("address");
    const cityInput = document.getElementById("city");
    const saveAddressBtn = document.getElementById("save-address-btn");
    // const editBtn = document.getElementById("edit-btn"); // Not used in original logic, keep commented

    // Password change elements
    const currentPasswordInput = document.getElementById("current-password");
    const newPasswordInput = document.getElementById("new-password");
    const confirmPasswordInput = document.getElementById("confirm-password");
    const changePasswordSubmitBtn = document.getElementById("change-password-btn"); // Button inside the form
    const passwordErrorMsg = document.getElementById("password-error");
    const passwordSuccessMsg = document.getElementById("password-success");

    // Wishlist elements
    const wishlistItemsContainer = document.getElementById("wishlist-items"); // Renamed from wishlistItems
    const emptyWishlist = document.getElementById("empty-wishlist");
    const wishlistSummary = document.getElementById("wishlist-summary");
    const totalWishlistItems = document.getElementById("total-wishlist-items");
    const totalWishlistValue = document.getElementById("total-wishlist-value");
    const clearAllWishlistBtn = document.getElementById("clear-all-wishlist"); // Renamed from clearAllBtn
    const gridViewBtn = document.getElementById("grid-view-btn");
    const listViewBtn = document.getElementById("list-view-btn");
    const addAllToCartBtn = document.getElementById("add-all-to-cart");

    // Constants (Keep if needed, e.g., for date formatting)
    // const CANCELLATION_PERIOD_DAYS = 3; // No longer used as cancellation is disabled

    // --- Helper Functions ---

    // Show notification (Keep the existing one)
    function showNotification(message, type = "info") {
        const notification = document.createElement("div");
        notification.className = `toast-notification ${type}`;
        notification.textContent = message;
        document.body.appendChild(notification);
        setTimeout(() => { notification.classList.add("show"); }, 100);
        setTimeout(() => {
            notification.classList.remove("show");
            setTimeout(() => { notification.remove(); }, 300);
        }, 3000);
    }

    // Format date (Keep the existing one)
    function formatDate(dateString) {
        if (!dateString) return 'N/A';
        try {
            const date = new Date(dateString);
            return `${date.getDate().toString().padStart(2, '0')}/${(date.getMonth() + 1).toString().padStart(2, '0')}/${date.getFullYear()}`;
        } catch (e) {
            return 'Invalid Date';
        }
    }

    // Format currency (Add a helper for consistency)
    function formatCurrency(value) {
        if (typeof value !== 'number') {
            value = parseInt(String(value).replace(/\D/g, "")) || 0;
        }
        return value.toLocaleString() + "₫";
    }

    // --- User Info Section ---

    async function loadUserInfo() {
        console.log("Loading user info...");
        try {
            // Use user data stored by apiService during login first
            let userData = JSON.parse(localStorage.getItem("loggedInUser"));

            if (!userData) {
                 // Fallback: Fetch from API if not in localStorage (shouldn't happen if auth.js works)
                 console.log("Fetching user profile from API...");
                 const profileResponse = await window.apiService.getUserProfile(); // Changed variable name
                 if (profileResponse && profileResponse.user) {
                     localStorage.setItem("loggedInUser", JSON.stringify(profileResponse.user)); // Store it
                     userData = profileResponse.user;
                 } else {
                     throw new Error("Could not load user data.");
                 }
            }

            if (userData) {
                if (nameInput) nameInput.value = userData.name || "";
                if (phoneInput) phoneInput.value = userData.phone || "";
                if (emailInput) emailInput.value = userData.email || ""; // Typically read-only

                // Load address info as well (assuming it's part of user profile)
                loadAddress(userData.address || {}); // Pass address part or empty object
            } else {
                 showNotification("Không thể tải thông tin người dùng.", "error");
            }
        } catch (error) {
            console.error("Error loading user info:", error);
            showNotification(`Lỗi tải thông tin: ${error.message}`, "error");
            // Maybe redirect to login if profile fetch fails due to auth error?
            // window.apiService.logout(); window.location.href = "login.html";
        }
    }

    async function saveUserInfo() {
        console.log("Saving user info...");
        if (!nameInput || !phoneInput || !emailInput) return; // Check elements exist

        const updatedData = {
            name: nameInput.value,
            phone: phoneInput.value,
            // email: emailInput.value, // Usually email is not updatable or handled differently
        };

        try {
            const response = await window.apiService.updateUserProfile(updatedData);
            if (response && response.success) {
                showNotification("Thông tin đã được cập nhật thành công!", "success");
                // Update localStorage with the potentially updated user object from response
                if (response.user) {
                    localStorage.setItem("loggedInUser", JSON.stringify(response.user));
                } else {
                    // If API doesn't return full user, update manually (less ideal)
                    let currentUser = JSON.parse(localStorage.getItem("loggedInUser"));
                    currentUser = { ...currentUser, ...updatedData };
                    localStorage.setItem("loggedInUser", JSON.stringify(currentUser));
                }
                // Reload info to reflect changes (optional, API update should be source of truth)
                // loadUserInfo();
            } else {
                throw new Error(response?.message || "Cập nhật thất bại.");
            }
        } catch (error) {
            console.error("Error saving user info:", error);
            showNotification(`Lỗi cập nhật thông tin: ${error.message}`, "error");
        }
    }

    // --- Address Section ---

    // Assumes address is part of the user profile object fetched/updated via API
    function loadAddress(addressData) {
        console.log("Loading address info...", addressData);
        if (firstNameInput) firstNameInput.value = addressData.firstName || ""; // Map fields appropriately
        if (addressPhoneInput) addressPhoneInput.value = addressData.phone || "";
        if (addressInput) addressInput.value = addressData.address || "";
        if (cityInput) cityInput.value = addressData.city || "";
    }

    async function saveAddress() {
        console.log("Saving address info...");
        if (!firstNameInput || !addressPhoneInput || !addressInput || !cityInput) return;

        const addressData = {
            // Structure this based on how the backend expects the address within the user profile
            // Option 1: Flat structure
            // firstName: firstNameInput.value, // Or maybe just use user.name?
            // addressPhone: addressPhoneInput.value,
            // streetAddress: addressInput.value,
            // city: cityInput.value,

            // Option 2: Nested structure (more likely if address is an object)
            address: {
                 firstName: firstNameInput.value, // Or link to user's main name
                 phone: addressPhoneInput.value,
                 address: addressInput.value,
                 city: cityInput.value
                 // Add other fields like postalCode, country if needed
            }
        };

        try {
            // We use updateUserProfile, assuming address is part of the user object
            const response = await window.apiService.updateUserProfile(addressData);
            if (response && response.success) {
                showNotification("Địa chỉ đã được lưu thành công!", "success");
                // Update localStorage with the potentially updated user object
                if (response.user) {
                    localStorage.setItem("loggedInUser", JSON.stringify(response.user));
                } else {
                    // If API doesn't return full user, update manually (less ideal)
                     let currentUser = JSON.parse(localStorage.getItem("loggedInUser"));
                     currentUser = { ...currentUser, ...addressData }; // Merge address data
                     localStorage.setItem("loggedInUser", JSON.stringify(currentUser));
                }
            } else {
                throw new Error(response?.message || "Lưu địa chỉ thất bại.");
            }
        } catch (error) {
            console.error("Error saving address:", error);
            showNotification(`Lỗi lưu địa chỉ: ${error.message}`, "error");
        }
    }

    // --- Password Change Section ---

    function clearPasswordFieldsAndMessages() {
        if (currentPasswordInput) currentPasswordInput.value = "";
        if (newPasswordInput) newPasswordInput.value = "";
        if (confirmPasswordInput) confirmPasswordInput.value = "";
        if (passwordErrorMsg) passwordErrorMsg.style.display = "none";
        if (passwordSuccessMsg) passwordSuccessMsg.style.display = "none";
    }

    function showPasswordError(message) {
        if (!passwordErrorMsg) return;
        passwordErrorMsg.textContent = message;
        passwordErrorMsg.style.display = "block";
        if (passwordSuccessMsg) passwordSuccessMsg.style.display = "none";
    }

    function showPasswordSuccess(message) {
        if (!passwordSuccessMsg) return;
        passwordSuccessMsg.textContent = message;
        passwordSuccessMsg.style.display = "block";
        if (passwordErrorMsg) passwordErrorMsg.style.display = "none";
    }

    async function changeUserPassword() {
        clearPasswordFieldsAndMessages();

        const currentPassword = currentPasswordInput?.value;
        const newPassword = newPasswordInput?.value;
        const confirmPassword = confirmPasswordInput?.value;

        // Frontend Validations
        if (!currentPassword || !newPassword || !confirmPassword) {
            showPasswordError("Vui lòng điền đầy đủ các trường mật khẩu.");
            return;
        }
        if (newPassword.length < 6) { // Match backend requirements if possible
            showPasswordError("Mật khẩu mới phải có ít nhất 6 ký tự.");
            return;
        }
        // Add more frontend checks if needed (e.g., complexity)
        // if (!/[a-zA-Z]/.test(newPassword) || !/[0-9]/.test(newPassword)) {
        //     showPasswordError("Mật khẩu mới phải chứa cả chữ và số.");
        //     return;
        // }
        if (newPassword !== confirmPassword) {
            showPasswordError("Mật khẩu mới không khớp.");
            return;
        }
        if (newPassword === currentPassword) {
             showPasswordError("Mật khẩu mới phải khác mật khẩu hiện tại.");
             return;
        }

        console.log("Attempting to change password via API...");
        try {
            const response = await window.apiService.changePassword({
                currentPassword: currentPassword,
                newPassword: newPassword
            });

            if (response && response.success) {
                showPasswordSuccess("Đổi mật khẩu thành công!");
                clearPasswordFieldsAndMessages(); // Clear fields on success
            } else {
                // Use the error message from the API response
                throw new Error(response?.message || "Đổi mật khẩu thất bại. Vui lòng thử lại.");
            }
        } catch (error) {
            console.error("Password change error:", error);
            // Display the specific error message from the API or a generic one
            showPasswordError(error.message || "Đã xảy ra lỗi khi đổi mật khẩu.");
        }
    }

    // --- Order History Section ---

    // HTML for each order item (Adapt based on API response structure)
    function getOrderItemsHTML(items) {
        if (!items || !Array.isArray(items) || items.length === 0) {
            return '<p>Không có sản phẩm trong đơn hàng này.</p>';
        }
        let html = '';
        items.forEach(item => {
            // Assuming item structure from API: { product: { _id, name, image }, quantity, price }
            const product = item.product || {}; // Handle cases where product might not be populated fully
            const productName = product.name || item.productName || 'Unknown Product'; // Fallbacks
            const productImage = product.image || item.image || 'assets/images/placeholder.png'; // Fallbacks
            const priceValue = item.price || 0;
            const quantity = item.quantity || 0;

            html += `
                <div class="order-item">
                    <img src="${productImage}" alt="${productName}">
                    <div class="item-details">
                        <p class="item-name">${productName}</p>
                        <p class="item-quantity">Số lượng: ${quantity}</p>
                        <p class="item-price">${formatCurrency(priceValue)}</p>
                    </div>
                </div>
            `;
        });
        return html;
    }

    // Load order history from API
    async function loadOrderHistory() {
        console.log("Loading order history from API...");
        if (!ordersSection) {
            console.error("Orders section not found");
            return;
        }

        const ordersEmptyDiv = ordersSection.querySelector(".orders-empty");
        const existingContainer = ordersSection.querySelector(".orders-container");
        if (existingContainer) {
            ordersSection.removeChild(existingContainer); // Clear previous orders
        }
        if (ordersEmptyDiv) ordersEmptyDiv.style.display = "none"; // Hide empty message initially

        try {
            const response = await window.apiService.getOrders();
            const orderHistory = response?.orders || [];
            console.log("Orders from API:", orderHistory);

            if (!orderHistory || orderHistory.length === 0) {
                console.log("No orders found");
                if (ordersEmptyDiv) ordersEmptyDiv.style.display = "block";
                return;
            }

            // Has orders, hide empty message
            if (ordersEmptyDiv) ordersEmptyDiv.style.display = "none";

            const ordersContainer = document.createElement("div");
            ordersContainer.className = "orders-container";

            // Display orders (assuming newest first from API, otherwise sort/reverse here)
            orderHistory.forEach((order) => {
                console.log(`Processing order:`, order);
                const orderBox = document.createElement("div");
                orderBox.className = "order-box";

                // Determine status class (adjust keys based on API response)
                let statusClass = "";
                const status = order.status || "pending"; // Default if missing
                switch (status.toLowerCase()) {
                    case "cancelled": case "đã hủy": statusClass = "cancelled"; break;
                    case "pending": case "chờ xác nhận": statusClass = "pending"; break;
                    case "processing": case "đang xử lý": statusClass = "processing"; break; // Added processing
                    case "shipped": case "đang giao": statusClass = "shipping"; break;
                    case "delivered": case "hoàn thành": statusClass = "completed"; break; // Changed to delivered
                    default: statusClass = "pending";
                }

                const paymentMethod = order.paymentMethod || 'N/A';
                const paymentStatus = order.paymentStatus || 'Chưa thanh toán';
                const shippingAddress = order.shippingAddress?.address || order.address || 'N/A'; // Adapt based on API structure

                // **Order Cancellation Logic - Disabled **
                // Backend API endpoint for cancellation is needed.
                // const canCancel = false; // Disable cancellation for now
                // const cancellationHTML = ''; // No button

                // Create HTML for order
                orderBox.innerHTML = `
                    <div class="order-header">
                        <div>
                            <h3>Mã đơn hàng: ${order._id || order.id || "N/A"}</h3>
                            <p class="order-date">Ngày đặt: ${formatDate(order.createdAt || order.date)}</p>
                        </div>
                        <div class="order-status ${statusClass}">
                            ${status}
                        </div>
                    </div>
                    <div class="order-address">
                        <p><strong>Địa chỉ giao hàng:</strong> ${shippingAddress}</p>
                    </div>
                    <div class="order-payment-info">
                        <p><strong>Phương thức thanh toán:</strong> ${paymentMethod}</p>
                        <p><strong>Trạng thái thanh toán:</strong> ${paymentStatus}</p>
                    </div>
                    <!-- Cancellation info if available from API -->
                    ${order.cancellationDate ? `<div class="cancellation-info"><p><strong>Đã hủy vào:</strong> ${formatDate(order.cancellationDate)}</p></div>` : ''}
                    <div class="order-items-list">
                        ${getOrderItemsHTML(order.orderItems || order.items)}
                    </div>
                    <div class="order-footer">
                        <div class="order-actions">
                            <!-- Cancellation button removed - requires backend API -->
                            <!-- ${cancellationHTML} -->
                            <span style="font-size: 0.8em; color: #888;">Hủy đơn hàng không khả dụng.</span>
                        </div>
                        <div class="order-summary">
                            <p class="order-discount">${order.discountAmount ? `Giảm giá: ${formatCurrency(order.discountAmount)}` : ''}</p>
                            <p class="order-total">Tổng tiền: ${formatCurrency(order.totalPrice || order.total)}</p>
                        </div>
                    </div>
                `;
                ordersContainer.appendChild(orderBox);
            });

            ordersSection.appendChild(ordersContainer);
            console.log("Orders displayed successfully");

            // No need for cancel button listeners anymore

        } catch (error) {
            console.error("Error loading order history:", error);
            showNotification(`Lỗi tải lịch sử đơn hàng: ${error.message}`, "error");
            if (ordersEmptyDiv) ordersEmptyDiv.style.display = "block"; // Show empty message on error
        }
    }

    // --- Wishlist Section ---

    // Load wishlist from API
    async function loadWishlist() {
        console.log("Loading wishlist from API...");
        if (!wishlistItemsContainer || !wishlistSection) {
            console.error("Wishlist elements not found");
            return;
        }

        if (emptyWishlist) emptyWishlist.style.display = "none";
        if (wishlistItemsContainer) wishlistItemsContainer.innerHTML = ""; // Clear previous items
        if (wishlistSummary) wishlistSummary.style.display = "none";

        try {
            const response = await window.apiService.getWishlist();
            // Assuming API returns { success: true, wishlist: { items: [...] } } or similar
            const wishlist = response?.wishlist?.items || response?.items || [];
            console.log("Wishlist from API:", wishlist);

            if (wishlist.length === 0) {
                if (emptyWishlist) emptyWishlist.style.display = "block";
                if (wishlistItemsContainer) wishlistItemsContainer.style.display = "none"; // Hide grid/list container
                if (wishlistSummary) wishlistSummary.style.display = "none";
                return;
            }

            if (emptyWishlist) emptyWishlist.style.display = "none";
            // Ensure container is visible (might be grid or list)
            if (wishlistItemsContainer) wishlistItemsContainer.style.display = localStorage.getItem("wishlistViewMode") === "list" ? "block" : "grid"; // Adjust display based on view mode
            if (wishlistSummary) wishlistSummary.style.display = "block";

            let totalValue = 0;
            wishlistItemsContainer.innerHTML = ""; // Clear again just in case

            wishlist.forEach(item => {
                // Assuming item structure: { product: { _id, name, price, image, type }, addedAt }
                const product = item.product || {}; // Get the nested product object
                if (!product._id) {
                    console.warn("Skipping wishlist item with missing product data:", item);
                    return; // Skip if product data is missing
                }

                const price = product.price || 0;
                totalValue += price;

                const itemElement = createWishlistItemElement(product, item.addedAt); // Pass product and addedAt
                wishlistItemsContainer.appendChild(itemElement);
            });

            // Update summary
            if (totalWishlistItems) totalWishlistItems.textContent = wishlist.length;
            if (totalWishlistValue) totalWishlistValue.textContent = formatCurrency(totalValue);

            // Apply saved view mode
            loadViewMode();

        } catch (error) {
            console.error("Error loading wishlist:", error);
            showNotification(`Lỗi tải danh sách yêu thích: ${error.message}`, "error");
            if (emptyWishlist) emptyWishlist.style.display = "block";
        }
    }

    // Create wishlist item HTML element (using product data from API)
    function createWishlistItemElement(product, addedAt) {
        const item = document.createElement("div");
        item.className = "wishlist-item";
        // Add product ID as data attribute for easier removal/cart addition
        item.dataset.productId = product._id;

        const price = product.price || 0;
        const addedDate = addedAt ? formatDate(addedAt) : 'N/A';

        item.innerHTML = `
            <div class="item-image">
                <img src="${product.image || 'assets/images/placeholder.png'}" alt="${product.name || 'Product'}">
                <button class="remove-from-wishlist" data-product-id="${product._id}" title="Remove from Wishlist">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <line x1="18" y1="6" x2="6" y2="18"></line>
                        <line x1="6" y1="6" x2="18" y2="18"></line>
                    </svg>
                </button>
            </div>
            <div class="item-details">
                <h4 class="item-name">${product.name || 'Unnamed Product'}</h4>
                <div class="item-price">${formatCurrency(price)}</div>
                <div class="item-meta">
                    <span class="item-type">${product.category?.name || product.type || 'N/A'}</span>
                    <span class="added-date">Added: ${addedDate}</span>
                </div>
                <div class="item-actions">
                    <button class="add-to-cart-btn" data-product-id="${product._id}">
                        Add to Cart
                    </button>
                    <button class="view-product-btn" data-product-id="${product._id}">
                        View Product
                    </button>
                </div>
            </div>
        `;
        return item;
    }

    // Remove item from wishlist via API
    async function removeFromWishlist(productId) {
        console.log(`Removing product ${productId} from wishlist via API...`);
        try {
            const response = await window.apiService.removeFromWishlist(productId);
            if (response && response.success) {
                showNotification("Đã xóa khỏi danh sách yêu thích", "success");
                loadWishlist(); // Reload wishlist to reflect changes
                updateWishlistCount(); // Update header count
            } else {
                throw new Error(response?.message || "Xóa thất bại.");
            }
        } catch (error) {
            console.error("Error removing from wishlist:", error);
            showNotification(`Lỗi xóa khỏi danh sách yêu thích: ${error.message}`, "error");
        }
    }

    // Add product to cart via API
    async function addToCart(productId) {
        console.log(`Adding product ${productId} to cart via API...`);
        try {
            // Assuming default quantity is 1 when adding from wishlist
            const response = await window.apiService.addToCart(productId, 1);
            if (response && response.success) {
                showNotification("Đã thêm vào giỏ hàng!", "success");
                updateCartCount(); // Update header cart count
            } else {
                throw new Error(response?.message || "Thêm vào giỏ hàng thất bại.");
            }
        } catch (error) {
            console.error("Error adding to cart:", error);
            showNotification(`Lỗi thêm vào giỏ hàng: ${error.message}`, "error");
        }
    }

    // Add all wishlist items to cart via API
    async function addAllWishlistToCart() {
        console.log("Adding all wishlist items to cart via API...");
        // Find all product IDs currently displayed in the wishlist
        const productIds = Array.from(wishlistItemsContainer?.querySelectorAll('.wishlist-item') || [])
                              .map(item => item.dataset.productId)
                              .filter(id => id); // Filter out any undefined IDs

        if (productIds.length === 0) {
            showNotification("Danh sách yêu thích trống!", "info");
            return;
        }

        let successCount = 0;
        let failCount = 0;

        // Add items one by one (or modify backend for bulk add)
        for (const productId of productIds) {
            try {
                const response = await window.apiService.addToCart(productId, 1);
                if (response && response.success) {
                    successCount++;
                } else {
                    failCount++;
                    console.warn(`Failed to add product ${productId} to cart: ${response?.message}`);
                }
            } catch (error) {
                failCount++;
                console.error(`Error adding product ${productId} to cart:`, error);
            }
        }

        if (successCount > 0) {
            showNotification(`Đã thêm ${successCount} sản phẩm vào giỏ hàng.`, "success");
            updateCartCount(); // Update header count
        }
        if (failCount > 0) {
            showNotification(`${failCount} sản phẩm không thể thêm vào giỏ hàng.`, "warning");
        }
        if (successCount === 0 && failCount === 0) {
             showNotification("Không có sản phẩm nào được thêm.", "info");
        }
    }

    // Clear all wishlist via API
    async function clearAllWishlist() {
        if (confirm("Bạn có chắc chắn muốn xóa tất cả sản phẩm khỏi danh sách yêu thích?")) {
            console.log("Clearing all wishlist items via API...");
            try {
                const response = await window.apiService.clearWishlist();
                if (response && response.success) {
                    showNotification("Đã xóa toàn bộ danh sách yêu thích!", "success");
                    loadWishlist(); // Reload to show empty state
                    updateWishlistCount(); // Update header count
                } else {
                    throw new Error(response?.message || "Xóa thất bại.");
                }
            } catch (error) {
                console.error("Error clearing wishlist:", error);
                showNotification(`Lỗi xóa danh sách yêu thích: ${error.message}`, "error");
            }
        }
    }

    // View product (redirect to product page)
    function viewProduct(productId) {
        console.log(`Redirecting to product page for ID: ${productId}`);
        // The product page (product.html) should fetch details using this ID
        window.location.href = `product.html?id=${productId}`;
    }

    // --- UI Updates & View Modes ---

    // Update cart count in header (Keep existing, ensure it's called after cart changes)
    function updateCartCount() {
        const cartCountElement = document.getElementById("cart-count");
        if (!cartCountElement) return;

        // Try getting count from API for accuracy, fallback to localStorage if needed
        window.apiService?.getCart().then(response => {
            const cart = response?.cart?.items || response?.items || [];
            const totalItems = cart.reduce((sum, item) => sum + (item.quantity || 0), 0);
            cartCountElement.textContent = totalItems;
            cartCountElement.style.display = totalItems > 0 ? "block" : "none";
        }).catch(err => {
            console.warn("Could not update cart count from API, using fallback estimate.", err);
            // Fallback or hide count on error? For now, let's hide it.
            cartCountElement.style.display = "none";
        });
    }

     // Update wishlist count in header (Add this function)
     async function updateWishlistCount() {
        const wishlistCountElement = document.getElementById("wishlist-count"); // Assuming an element with this ID exists
        if (!wishlistCountElement) return;

        try {
            const response = await window.apiService.getWishlist();
            const wishlist = response?.wishlist?.items || response?.items || [];
            const totalItems = wishlist.length;
            wishlistCountElement.textContent = totalItems;
            wishlistCountElement.style.display = totalItems > 0 ? "block" : "none";
        } catch (error) {
            console.warn("Could not update wishlist count from API.", error);
            wishlistCountElement.style.display = "none"; // Hide on error
        }
    }


    // Set view mode (grid/list) for wishlist (Keep existing)
    function setViewMode(mode) {
        if (!wishlistItemsContainer) return;
        if (mode === "grid") {
            wishlistItemsContainer.classList.remove("list-view");
            wishlistItemsContainer.style.display = "grid"; // Ensure display is grid
            if (gridViewBtn) gridViewBtn.classList.add("active");
            if (listViewBtn) listViewBtn.classList.remove("active");
        } else { // list mode
            wishlistItemsContainer.classList.add("list-view");
            wishlistItemsContainer.style.display = "block"; // Ensure display is block for list
            if (listViewBtn) listViewBtn.classList.add("active");
            if (gridViewBtn) gridViewBtn.classList.remove("active");
        }
        localStorage.setItem("wishlistViewMode", mode);
    }

    // Load saved view mode (Keep existing)
    function loadViewMode() {
        const savedMode = localStorage.getItem("wishlistViewMode") || "grid";
        setViewMode(savedMode);
    }

    // --- Event Listeners ---

    function setupEventListeners() {
        // Tab switching
        myOrdersBtn?.addEventListener("click", () => switchTab("orders"));
        addressBtn?.addEventListener("click", () => switchTab("address"));
        myWishlistBtn?.addEventListener("click", () => switchTab("wishlist"));
        changePasswordBtn?.addEventListener("click", () => switchTab("password"));

        // Save buttons
        saveInfoBtn?.addEventListener("click", saveUserInfo);
        saveAddressBtn?.addEventListener("click", saveAddress);
        changePasswordSubmitBtn?.addEventListener("click", (e) => {
            e.preventDefault(); // Prevent form submission
            changeUserPassword();
        });

        // Wishlist view toggle buttons
        gridViewBtn?.addEventListener("click", () => setViewMode("grid"));
        listViewBtn?.addEventListener("click", () => setViewMode("list"));

        // Wishlist action buttons
        clearAllWishlistBtn?.addEventListener("click", clearAllWishlist);
        addAllToCartBtn?.addEventListener("click", addAllWishlistToCart);

        // Event delegation for dynamic wishlist item buttons
        wishlistItemsContainer?.addEventListener("click", function(e) {
            const removeButton = e.target.closest(".remove-from-wishlist");
            const addToCartButton = e.target.closest(".add-to-cart-btn");
            const viewProductButton = e.target.closest(".view-product-btn");

            if (removeButton) {
                const productId = removeButton.dataset.productId;
                if (productId) removeFromWishlist(productId);
            } else if (addToCartButton) {
                const productId = addToCartButton.dataset.productId;
                if (productId) addToCart(productId);
            } else if (viewProductButton) {
                const productId = viewProductButton.dataset.productId;
                if (productId) viewProduct(productId);
            }
        });

        // Note: Logout button is handled globally by auth.js
    }

    // --- Tab Management ---
    function switchTab(tabName) {
        console.log(`Switching to ${tabName} tab`);
        // Hide all sections first
        [ordersSection, addressSection, wishlistSection, passwordSection].forEach(section => {
            if (section) section.style.display = "none";
        });
        // Deactivate all buttons
        [myOrdersBtn, addressBtn, myWishlistBtn, changePasswordBtn].forEach(btn => {
            if (btn) btn.classList.remove("active");
        });

        // Show the selected section and activate button
        let activeSection;
        let activeButton;

        switch (tabName) {
            case "orders":
                activeSection = ordersSection;
                activeButton = myOrdersBtn;
                loadOrderHistory(); // Reload orders when switching to tab
                break;
            case "address":
                activeSection = addressSection;
                activeButton = addressBtn;
                // loadAddress is called within loadUserInfo initially
                break;
            case "wishlist":
                activeSection = wishlistSection;
                activeButton = myWishlistBtn;
                loadWishlist(); // Reload wishlist when switching to tab
                break;
            case "password":
                activeSection = passwordSection;
                activeButton = changePasswordBtn;
                clearPasswordFieldsAndMessages(); // Clear fields when switching to tab
                break;
            default:
                console.warn("Unknown tab:", tabName);
                // Optionally default to the first tab if hash is invalid
                // activeSection = ordersSection;
                // activeButton = myOrdersBtn;
                // loadOrderHistory();
                return; // Or default to orders tab
        }

        if (activeSection) activeSection.style.display = "block";
        if (activeButton) activeButton.classList.add("active");

        // Update URL hash for deep linking (optional)
        // window.location.hash = tabName;
    }

    // --- Initialization ---
    async function initializeAccountPage() {
        await loadUserInfo(); // Load user info first (includes address)
        setupEventListeners();

        // Determine initial tab (e.g., from URL hash or default to orders)
        const initialTab = window.location.hash.substring(1) || "orders";
        // Validate initialTab against known tabs before switching
        const validTabs = ["orders", "address", "wishlist", "password"];
        if (validTabs.includes(initialTab)) {
            switchTab(initialTab);
        } else {
            switchTab("orders"); // Default to orders if hash is invalid
        }

        // Initial load for counts in header
        updateCartCount();
        updateWishlistCount();
    }

    // Start the initialization
    initializeAccountPage();

}); // End DOMContentLoaded

