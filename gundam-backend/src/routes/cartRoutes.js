const express = require("express");
const {
    getCart,
    addItemToCart,
    updateCartItem,
    removeItemFromCart,
    clearCart
} = require("../controllers/cartController");
const { protect } = require("../middleware/authMiddleware");
const { check, param } = require("express-validator");

const router = express.Router();

// All cart routes are protected
router.use(protect);

router.route("/")
    .get(getCart)
    .delete(clearCart);

router.route("/items")
    .post([
        check("productId", "Product ID is required").isMongoId(),
        check("quantity", "Quantity must be a positive integer").isInt({ gt: 0 })
    ], addItemToCart);

router.route("/items/:itemId")
    .put([
        param("itemId", "Invalid cart item ID").isMongoId(),
        check("quantity", "Quantity must be a positive integer").isInt({ gt: 0 })
    ], updateCartItem)
    .delete([
        param("itemId", "Invalid cart item ID").isMongoId()
    ], removeItemFromCart);

module.exports = router;

