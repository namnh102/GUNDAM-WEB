const express = require("express");
const { protect, authorize } = require("../middleware/authMiddleware");
const { check, param, validationResult } = require("express-validator");

// Import Admin Controllers
const { getDashboardStats } = require("../controllers/admin/dashboardController");
const { 
    createProduct, 
    updateProduct, 
    deleteProduct, 
    getAllProductsAdmin 
} = require("../controllers/productController");
const { 
    // Public function: getCategories - Not used here
    // Admin functions:
    getAllCategoriesAdmin, // Correct function for admin route
    createCategory, 
    updateCategory, 
    deleteCategory 
} = require("../controllers/categoryController"); 
const { 
    getAllOrdersAdmin, 
    getOrderByIdAdmin, 
    updateOrderStatusAdmin 
} = require("../controllers/orderController"); 
const { 
    getAllUsersAdmin, 
    getUserByIdAdmin, 
    updateUserAdmin, 
    deleteUserAdmin 
} = require("../controllers/userController"); 
const { 
    getAllReviews, 
    updateReviewStatus, 
    deleteReview 
} = require("../controllers/reviewController"); 

// TODO: Import controllers for Reports, Settings, Inventory if separate

const router = express.Router();

// Middleware to handle validation results
const handleValidationErrors = (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
    }
    next();
};

// Apply protect and authorize middleware to all admin routes
router.use(protect, authorize("admin", "superadmin"));

// --- Dashboard --- 
router.route("/dashboard")
    .get(getDashboardStats);

// --- Product Management --- 
router.route("/products")
    .get(getAllProductsAdmin)
    .post([
        check("name", "Product name is required").not().isEmpty(),
        check("sku", "SKU is required").not().isEmpty(),
        check("description", "Description is required").not().isEmpty(),
        check("price", "Price must be a positive number").isFloat({ gt: 0 }),
        check("stock.quantity", "Stock quantity must be a non-negative number").isInt({ min: 0 }),
        check("category", "Category ID is required").isMongoId()
    ], handleValidationErrors, createProduct);

router.route("/products/:id")
    .put([
        param("id", "Invalid product ID").isMongoId(),
        check("name", "Product name is required").optional().not().isEmpty(),
        check("price", "Price must be a positive number").optional().isFloat({ gt: 0 }),
        check("stock.quantity", "Stock quantity must be a non-negative number").optional().isInt({ min: 0 })
    ], handleValidationErrors, updateProduct)
    .delete([
        param("id", "Invalid product ID").isMongoId()
    ], handleValidationErrors, deleteProduct);

// --- Category Management --- 
router.route("/categories")
    .get(getAllCategoriesAdmin) // Corrected: Use admin-specific function
    .post([
        check("name", "Category name is required").not().isEmpty(),
    ], handleValidationErrors, createCategory); 

router.route("/categories/:id")
    .put([
        param("id", "Invalid category ID").isMongoId(),
        check("name", "Category name is required").not().isEmpty(),
    ], handleValidationErrors, updateCategory) 
    .delete([
        param("id", "Invalid category ID").isMongoId()
    ], handleValidationErrors, deleteCategory); 

// --- Order Management --- 
router.route("/orders")
    .get(getAllOrdersAdmin); 

router.route("/orders/:id")
    .get([
        param("id", "Invalid order ID").isMongoId()
    ], handleValidationErrors, getOrderByIdAdmin) 
    .put([
        param("id", "Invalid order ID").isMongoId(),
        check("status", "Invalid order status").isIn(["Pending", "Processing", "Shipped", "Delivered", "Cancelled"])
    ], handleValidationErrors, updateOrderStatusAdmin); 

// --- Customer/User Management --- 
router.route("/users")
    .get(getAllUsersAdmin); 

router.route("/users/:id")
    .get([
        param("id", "Invalid user ID").isMongoId()
    ], handleValidationErrors, getUserByIdAdmin) 
    .put([
        param("id", "Invalid user ID").isMongoId(),
        check("email", "Please include a valid email").optional().isEmail(),
        check("role", "Invalid role").optional().isIn(["user", "admin"])
    ], handleValidationErrors, updateUserAdmin) 
    .delete([
        param("id", "Invalid user ID").isMongoId()
    ], handleValidationErrors, deleteUserAdmin); 

// --- Review Management --- 
router.route("/reviews")
    .get(getAllReviews);

router.route("/reviews/:reviewId")
    .delete([
        param("reviewId", "Invalid review ID").isMongoId()
    ], handleValidationErrors, deleteReview);

router.route("/reviews/:reviewId/status")
    .put([
        param("reviewId", "Invalid review ID").isMongoId(),
        check("status", "Invalid status").isIn(["pending", "approved", "rejected"])
    ], handleValidationErrors, updateReviewStatus);

// --- Inventory Management (Potentially part of Product routes or separate) --- 
// Example: router.route("/inventory").get(getInventoryReport);

// --- Reports --- 
// Example: router.route("/reports/sales").get(getSalesReport);

// --- Settings --- 
// Example: router.route("/settings").get(getSettings).put(updateSettings);

module.exports = router;
