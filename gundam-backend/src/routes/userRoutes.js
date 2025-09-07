const express = require("express");
const {
    getUserProfile,
    updateUserProfile,
    getUserAddresses,
    addUserAddress,      // Corrected import name
    updateUserAddress,   // Corrected import name
    deleteUserAddress,   // Corrected import name
    setDefaultAddress    // Keep this, will implement controller
} = require("../controllers/userController");
const { protect } = require("../middleware/authMiddleware");
const { check, param } = require("express-validator");

const router = express.Router();

// All routes below are protected
router.use(protect);

// Profile routes
router.route("/profile")
    .get(getUserProfile)
    .put(updateUserProfile); // Add validation if needed for specific fields

// Address routes
router.route("/addresses")
    .get(getUserAddresses)
    .post([
        // Basic validation for required address fields
        check("fullName", "Full name is required").not().isEmpty(),
        check("addressLine1", "Address line 1 is required").not().isEmpty(),
        check("city", "City is required").not().isEmpty(),
        check("postalCode", "Postal code is required").not().isEmpty(),
        check("country", "Country is required").not().isEmpty(),
        check("phoneNumber", "Phone number is required").not().isEmpty(),
        check("type", "Address type (shipping/billing) is required").isIn(["shipping", "billing"])
    ], addUserAddress);

router.route("/addresses/:addressId")
    .put([
        param("addressId", "Invalid address ID").isMongoId()
        // Add validation for body fields if needed, similar to POST
    ], updateUserAddress)
    .delete([
        param("addressId", "Invalid address ID").isMongoId()
    ], deleteUserAddress);

router.put("/addresses/:addressId/default", [
    param("addressId", "Invalid address ID").isMongoId(),
    check("type", "Address type (shipping/billing) is required").isIn(["shipping", "billing"])
], setDefaultAddress);

// TODO: Add routes for Wishlist management
// TODO: Add routes for Order History viewing

module.exports = router;

