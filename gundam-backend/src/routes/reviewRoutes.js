const express = require("express");
const {
    getProductReviews,
    createProductReview,
    // Admin review management functions are typically accessed via admin routes
} = require("../controllers/reviewController");
const { protect, authorize } = require("../middleware/authMiddleware");
const { check, param } = require("express-validator");

// This router will be merged into the product routes usually,
// as reviews are specific to a product.
// Example: router.use("/:productId/reviews", reviewRoutes);

// Option 1: Standalone router (e.g., /api/reviews?productId=...)
// Option 2: Merged router (e.g., /api/products/:productId/reviews)
// We'll design for Option 2 (merged) as it's more RESTful.

const router = express.Router({ mergeParams: true }); // Enable mergeParams to access :productId

// GET /api/products/:productId/reviews
router.route("/")
    .get(getProductReviews)
    .post(
        protect, // Only logged-in users can post reviews
        [
            check("rating", "Rating must be between 1 and 5").isInt({ min: 1, max: 5 }),
            check("comment", "Comment is required").not().isEmpty().trim().escape(),
            check("title", "Title is optional").optional().trim().escape()
        ],
        createProductReview
    );

// Routes for individual reviews (e.g., update/delete by user - not implemented here)
// router.route("/:reviewId")
//     .put(protect, updateMyReview) // User updates their own review
//     .delete(protect, deleteMyReview); // User deletes their own review

module.exports = router;

// --- Admin Review Routes (Separate - e.g., /api/admin/reviews) ---
/*
const adminRouter = express.Router();
const { getAllReviews, updateReviewStatus, deleteReview } = require("../controllers/reviewController");

adminRouter.use(protect, authorize("admin", "superadmin"));

adminRouter.route("/")
    .get(getAllReviews);

adminRouter.route("/:reviewId")
    .delete(deleteReview);

adminRouter.route("/:reviewId/status")
    .put([
        check("status", "Invalid status").isIn(["pending", "approved", "rejected"])
    ], updateReviewStatus);

// Mount this adminRouter under /api/admin/reviews in server.js or adminRoutes.js
// module.exports = adminRouter; // Export separately if needed
*/

