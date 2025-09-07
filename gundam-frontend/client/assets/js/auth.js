// auth.js - Authentication handling for Gundam Store
document.addEventListener("DOMContentLoaded", function () {
    // Ensure apiService is loaded
    if (typeof window.apiService === 'undefined') {
        console.error("APIService is not loaded. Make sure apiService.js is included before auth.js");
        return; // Stop execution if APIService is not available
    }

    // Register account functionality
    const registerBtn = document.getElementById("register-btn");
    if (registerBtn) {
        registerBtn.addEventListener("click", async function () {
            // Get values from the new firstName and lastName fields
            let firstName = document.getElementById("reg-firstname")?.value;
            let lastName = document.getElementById("reg-lastname")?.value;
            let email = document.getElementById("reg-email").value;
            let phone = document.getElementById("reg-phone").value;
            let password = document.getElementById("reg-password").value;
            let confirmPassword = document.getElementById("reg-confirm-password").value;
            let errorMsg = document.getElementById("register-error");
            
            if (errorMsg) errorMsg.textContent = ""; // Clear previous errors

            // Basic Validation
            // Added validation for firstName and lastName
            if (!firstName || !lastName || !email || !phone || !password || !confirmPassword) {
                if (errorMsg) errorMsg.textContent = "Please fill in all fields.";
                return;
            }
            if (password !== confirmPassword) {
                if (errorMsg) errorMsg.textContent = "Passwords do not match.";
                return;
            }
            // Add more robust validation as needed (email format, password strength)

            try {
                // Construct userData with firstName and lastName as required by backend
                const userData = { 
                    firstName, 
                    lastName, 
                    email, 
                    phone, 
                    password 
                };
                
                const response = await window.apiService.register(userData);
                
                if (response && response.success) {
                    alert("Registration successful! Please log in.");
                    window.location.href = "login.html";
                } else {
                    if (errorMsg) errorMsg.textContent = (response && response.message) || "Registration failed. Please try again.";
                }
            } catch (error) {
                console.error("Registration Error:", error);
                if (errorMsg) errorMsg.textContent = error.message || "An error occurred during registration.";
            }
        });
    }

    // Login functionality
    const loginBtn = document.getElementById("login-btn");
    if (loginBtn) {
        loginBtn.addEventListener("click", async function () {
            let email = document.getElementById("login-email").value;
            let password = document.getElementById("login-password").value;
            let errorMsg = document.getElementById("login-error");
            
            if (errorMsg) errorMsg.textContent = ""; // Clear previous errors

            if (!email || !password) {
                if (errorMsg) errorMsg.textContent = "Please enter both email and password.";
                return;
            }

            try {
                const credentials = { email, password };
                const response = await window.apiService.login(credentials);

                if (response && response.success) {
                    // Login successful, token and user info are stored in localStorage by apiService.login
                    
                    // Check for redirect after login
                    const urlParams = new URLSearchParams(window.location.search);
                    const redirect = urlParams.get('redirect');
                    const hash = urlParams.get('hash') || '';

                    // Redirect to specified page or index
                    if (redirect) {
                        window.location.href = redirect + (hash ? '#' + hash : '');
                    } else {
                        window.location.href = "index.html";
                    }
                } else {
                    if (errorMsg) errorMsg.textContent = (response && response.message) || "Invalid email or password.";
                }
            } catch (error) {
                console.error("Login Error:", error);
                if (errorMsg) errorMsg.textContent = error.message || "An error occurred during login.";
            }
        });
    }

    // Check login status on page load - but not on login or register pages
    const currentPage = window.location.pathname.split('/').pop();
    if (currentPage !== 'login.html' && currentPage !== 'register.html') {
        checkLoginStatus();
    }
    
    // Setup logout buttons
    setupLogoutButtons();
});

// Check if user is logged in based on token
function checkLoginStatus() {
    const authToken = localStorage.getItem("authToken");
    const authContainer = document.getElementById("auth-container");
    const userAccount = document.getElementById("user-account");
    const loggedInUser = JSON.parse(localStorage.getItem("loggedInUser") || "null"); // Safely parse

    // Get current page
    const currentPage = window.location.pathname.split('/').pop();
    
    // Skip redirect checks on login and register pages to prevent loops
    const isAuthPage = currentPage === 'login.html' || currentPage === 'register.html';

    if (authToken && loggedInUser) {
        // User is logged in
        if (authContainer) authContainer.style.display = "none"; // Hide Sign in & Register
        if (userAccount) {
             userAccount.style.display = "flex"; // Show My Account
             
             // Add logout option to user account dropdown if it doesn't exist
             if (!userAccount.querySelector('.user-dropdown')) {
                 createUserDropdown(userAccount, loggedInUser);
             }
             
             // Optionally update user name/icon if needed from loggedInUser data
             const userNameSpan = userAccount.querySelector('span');
             // Use firstName for display if available
             if (userNameSpan && loggedInUser.firstName) {
                 userNameSpan.textContent = loggedInUser.firstName;
             } else if (userNameSpan && loggedInUser.name) { // Fallback to name if firstName not present
                 userNameSpan.textContent = loggedInUser.name;
             }
        }
        
        // If on login page and already logged in, redirect to home
        if (currentPage === 'login.html') {
            window.location.href = "index.html";
        }
    } else {
        // User is not logged in
        if (authContainer) authContainer.style.display = "flex"; // Show Sign in & Register
        if (userAccount) userAccount.style.display = "none"; // Hide My Account

        // If on a protected page and not logged in, redirect to login
        // But only if not already on an auth page (to prevent redirect loops)
        if (!isAuthPage) {
            const protectedPages = ['account.html', 'order.html', 'cart.html', 'wishlist.html']; // Add other protected pages
            if (protectedPages.includes(currentPage)) {
                // Preserve the intended destination and hash
                const currentPath = window.location.pathname.split('/').pop(); // Just get the filename
                const currentHash = window.location.hash;
                const redirectUrl = `login.html?redirect=${encodeURIComponent(currentPath)}${currentHash ? `&hash=${encodeURIComponent(currentHash.substring(1))}` : ''}`;
                window.location.href = redirectUrl;
            }
        }
    }
}

// Create user dropdown with logout option
function createUserDropdown(userAccount, userData) {
    // Only create if it doesn't already exist
    if (userAccount.querySelector('.user-dropdown')) return;
    
    const dropdown = document.createElement('div');
    dropdown.className = 'user-dropdown';
    dropdown.style.cssText = `
        position: absolute;
        top: 100%;
        right: 0;
        background: white;
        border: 1px solid #ddd;
        border-radius: 4px;
        box-shadow: 0 2px 10px rgba(0,0,0,0.1);
        min-width: 150px;
        display: none;
        z-index: 1000;
    `;
    
    // Add dropdown items
    dropdown.innerHTML = `
        <a href="account.html" class="dropdown-item">My Account</a>
        <a href="order.html" class="dropdown-item">My Orders</a>
        <a href="#" class="dropdown-item logout-button">Sign Out</a>
    `;
    
    // Add dropdown to user account
    userAccount.style.position = 'relative';
    userAccount.appendChild(dropdown);
    
    // Toggle dropdown on click
    userAccount.addEventListener('click', function(e) {
        // If clicking on the logout button, don't toggle dropdown
        if (e.target.classList.contains('logout-button')) return;
        
        // If clicking on a link inside dropdown, don't toggle
        if (e.target.closest('.dropdown-item') && !e.target.classList.contains('logout-button')) return;
        
        // Toggle dropdown
        const isVisible = dropdown.style.display === 'block';
        dropdown.style.display = isVisible ? 'none' : 'block';
        
        // Prevent default only if clicking on the account link itself
        if (e.target.closest('a') === userAccount.querySelector('a')) {
            e.preventDefault();
        }
    });
    
    // Close dropdown when clicking outside
    document.addEventListener('click', function(e) {
        if (!userAccount.contains(e.target)) {
            dropdown.style.display = 'none';
        }
    });
    
    // Add logout functionality to the logout button
    const logoutBtn = dropdown.querySelector('.logout-button');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', function(e) {
            e.preventDefault();
            logoutUser();
        });
    }
}

// Setup all logout buttons on the page
function setupLogoutButtons() {
    // Find all elements with logout functionality
    const logoutElements = document.querySelectorAll('.logout, .logout-button, #logout-button');
    
    logoutElements.forEach(element => {
        // Remove existing listeners to prevent duplicates
        const newElement = element.cloneNode(true);
        element.parentNode.replaceChild(newElement, element);
        
        // Add click event listener
        newElement.addEventListener('click', function(e) {
            e.preventDefault();
            logoutUser();
        });
    });
}

// Logout functionality
function logoutUser() {
    try {
        // Show loading indicator if needed
        const loadingIndicator = document.createElement('div');
        loadingIndicator.className = 'logout-loading';
        loadingIndicator.textContent = 'Signing out...';
        loadingIndicator.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            right: 0;
            background: rgba(255,255,255,0.8);
            color: #333;
            text-align: center;
            padding: 10px;
            z-index: 9999;
        `;
        document.body.appendChild(loadingIndicator);
        
        // Use apiService logout if available, otherwise fallback
        if (window.apiService && typeof window.apiService.logout === 'function') {
            window.apiService.logout();
        } else {
            // Fallback logout
            localStorage.removeItem("authToken");
            localStorage.removeItem("loggedInUser");
            console.warn("Fallback logout used - apiService not available");
        }
        
        // Redirect after a short delay to ensure logout completes
        setTimeout(() => {
            window.location.href = "index.html";
        }, 300);
    } catch (error) {
        console.error("Logout Error:", error);
        alert("An error occurred during logout. Please try again.");
        // Still redirect to home page
        window.location.href = "index.html";
    }
}

// Re-check login status when localStorage changes (in other tabs)
window.addEventListener('storage', function(e) {
    if (e.key === 'authToken' || e.key === 'loggedInUser') {
        // Get current page
        const currentPage = window.location.pathname.split('/').pop();
        
        // Skip redirect checks on login and register pages to prevent loops
        if (currentPage !== 'login.html' && currentPage !== 'register.html') {
            checkLoginStatus();
        }
    }
});

