const express = require("express");
const {
    getWishlist,
    addItemToWishlist,
    removeItemFromWishlist
} = require("../controllers/wishlistController");
const { protect } = require("../middleware/authMiddleware");
const { check, param } = require("express-validator");

const router = express.Router();

// All wishlist routes are protected
router.use(protect);

router.route("/")
    .get(getWishlist)
    .post([
        check("productId", "Product ID is required").isMongoId()
    ], addItemToWishlist);

router.route("/:productId")
    .delete([
        param("productId", "Invalid product ID").isMongoId()
    ], removeItemFromWishlist);

module.exports = router;

