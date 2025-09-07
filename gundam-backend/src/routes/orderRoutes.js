const express = require("express");
const {
    createOrder,
    getMyOrders,
    getOrderById,
    // Admin functions
    getAllOrdersAdmin, // Corrected import name
    updateOrderStatusAdmin, // Corrected import name
    // updatePaymentStatus, // Assuming payment status updated via order status or separate payment gateway logic
    // addShippingInfo // Assuming shipping info added via order status update
} = require("../controllers/orderController");
const { protect, authorize } = require("../middleware/authMiddleware");
const { check, param, validationResult } = require("express-validator");

const router = express.Router();

// Middleware to handle validation results
const handleValidationErrors = (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
    }
    next();
};

// Apply protect middleware to all routes below
router.use(protect);

// --- User Routes ---
router.route("/")
    .post([
        // Validation moved to controller or service layer for complex objects
        // check("shippingAddress", "Shipping address is required").not().isEmpty(),
        check("paymentMethod", "Payment method is required").isIn(["COD", "Card"]), // Example methods
        check("orderItems", "Order items cannot be empty").isArray({ min: 1 })
    ], handleValidationErrors, createOrder);

router.route("/myorders")
    .get(getMyOrders);

router.route("/:orderId")
    .get([
        param("orderId", "Invalid Order ID").isMongoId()
    ], handleValidationErrors, getOrderById);

// --- Admin Routes ---
// Prefix these with /admin in server.js if possible, e.g., app.use("/api/admin/orders", adminOrderRoutes);

// GET all orders (Admin only)
router.route("/admin/all") // Changed path to avoid conflict with POST "/"
    .get(authorize("admin"), getAllOrdersAdmin); // Corrected function reference

// Update order status (Admin only)
router.route("/admin/:orderId/status") // Changed path
    .put(
        authorize("admin"),
        [
            param("orderId", "Invalid Order ID").isMongoId(),
            check("status", "Status is required").isIn(["Pending", "Processing", "Shipped", "Delivered", "Cancelled"])
        ],
        handleValidationErrors,
        updateOrderStatusAdmin // Corrected function reference
    );

// Add other admin-specific order routes here if needed (e.g., delete order)
// router.route("/admin/:orderId/payment") ...
// router.route("/admin/:orderId/shipping") ...

module.exports = router;
