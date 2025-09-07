document.addEventListener("DOMContentLoaded", function () {
    // Register account functionality
    const registerBtn = document.getElementById("register-btn");
    if (registerBtn) {
        registerBtn.addEventListener("click", function () {
            let email = document.getElementById("reg-email").value;
            let phone = document.getElementById("reg-phone").value;
            let password = document.getElementById("reg-password").value;
            let confirmPassword = document.getElementById("reg-confirm-password").value;
            let errorMsg = document.getElementById("register-error");

            // Validation
            if (!email || !phone || !password || !confirmPassword) {
                errorMsg.textContent = "Please fill in all fields.";
                return;
            }
            if (password !== confirmPassword) {
                errorMsg.textContent = "Passwords do not match.";
                return;
            }

            // Check if email already exists
            let users = JSON.parse(localStorage.getItem("users")) || [];
            if (users.some(user => user.email === email)) {
                errorMsg.textContent = "Email already exists.";
                return;
            }

            // Save to localStorage
            users.push({ email, phone, password, name: email.split('@')[0] });
            localStorage.setItem("users", JSON.stringify(users));
            localStorage.setItem(`cart_${email}`, JSON.stringify([]));
            localStorage.setItem(`wishlist_${email}`, JSON.stringify([]));

            alert("Registration successful! Please log in.");
            window.location.href = "login.html";
        });
    }

    // Login functionality
    const loginBtn = document.getElementById("login-btn");
    if (loginBtn) {
        loginBtn.addEventListener("click", function () {
            let email = document.getElementById("login-email").value;
            let password = document.getElementById("login-password").value;
            let errorMsg = document.getElementById("login-error");

            let users = JSON.parse(localStorage.getItem("users")) || [];
            let user = users.find(user => user.email === email && user.password === password);

            if (!user) {
                errorMsg.textContent = "Invalid email or password.";
                return;
            }

            // Save login state
            localStorage.setItem("loggedInUser", JSON.stringify(user));

            // Check for redirect after login
            const urlParams = new URLSearchParams(window.location.search);
            const redirect = urlParams.get('redirect');
            
            // Get hash for wishlist section if needed
            const hash = urlParams.get('hash') || '';
            
            // Redirect to specified page or index
            if (redirect) {
                window.location.href = redirect + (hash ? '#' + hash : '');
            } else {
                window.location.href = "index.html";
            }
        });
    }

    // Check login status
    checkLoginStatus();
});

// Check if user is logged in
function checkLoginStatus() {
    const authContainer = document.getElementById("auth-container");
    const userAccount = document.getElementById("user-account");
    const loggedInUser = JSON.parse(localStorage.getItem("loggedInUser"));

    if (loggedInUser) {
        if (authContainer) authContainer.style.display = "none"; // Hide Sign in & Register
        if (userAccount) userAccount.style.display = "flex"; // Show My Account
        
        // Check for wishlist redirect in current URL
        const currentPage = window.location.pathname.split('/').pop();
        if (currentPage === 'login.html') {
            // Handle redirect after login
            const urlParams = new URLSearchParams(window.location.search);
            const redirect = urlParams.get('redirect');
            
            if (redirect) {
                // Already logged in, redirect immediately
                window.location.href = redirect;
            }
        }
    } else {
        // If on account page or wishlist and not logged in, redirect to login
        const currentPage = window.location.pathname.split('/').pop();
        if (currentPage === 'account.html') {
            window.location.href = "login.html?redirect=account.html";
        }
    }
}