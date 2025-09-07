const express = require("express");
const {
    getProducts,
    getProductByIdentifier,
    searchProducts,
    createProduct, // Admin
    updateProduct, // Admin
    deleteProduct  // Admin
} = require("../controllers/productController");
const { protect, authorize } = require("../middleware/authMiddleware");
const { check, param } = require("express-validator");

// Include other routers for nested routes like reviews
const reviewRouter = require("./reviewRoutes");

const router = express.Router();

// Re-route into other resource routers (e.g., for reviews on a product)
router.use("/:productId/reviews", reviewRouter);

// Public routes
router.route("/")
    .get(getProducts);
    // POST /api/products is admin-only

router.route("/search")
    .get(searchProducts);

router.route("/:identifier") // Handles both ID and slug
    .get(getProductByIdentifier);
    // PUT and DELETE are admin-only

// --- Admin Routes ---
// Example: Apply admin protection and authorization
// These routes would typically be mounted under an /api/admin/products prefix
// For simplicity here, we add protection directly, but a separate admin router is better practice.

router.route("/")
    .post(protect, authorize("admin", "superadmin"), [
        // Add validation for product creation
        check("name", "Product name is required").not().isEmpty(),
        check("sku", "SKU is required").not().isEmpty(),
        check("description", "Description is required").not().isEmpty(),
        check("price", "Price must be a positive number").isFloat({ gt: 0 }),
        check("stock.quantity", "Stock quantity must be a non-negative number").isInt({ min: 0 }),
        check("categories.grade", "Grade category ID is required").isMongoId()
    ], createProduct);

router.route("/:id") // Use ID for updates/deletes
    .put(protect, authorize("admin", "superadmin"), [
        param("id", "Invalid product ID").isMongoId(),
        // Add validation for update fields as needed
    ], updateProduct)
    .delete(protect, authorize("admin", "superadmin"), [
        param("id", "Invalid product ID").isMongoId()
    ], deleteProduct);

module.exports = router;

