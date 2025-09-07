const express = require("express");
const {
    getCategories,
    getCategoryByIdentifier,
    createCategory, // Admin
    updateCategory, // Admin
    deleteCategory  // Admin
} = require("../controllers/categoryController");
const { protect, authorize } = require("../middleware/authMiddleware");
const { check, param } = require("express-validator");

const router = express.Router();

// Public routes
router.route("/")
    .get(getCategories);
    // POST /api/categories is admin-only

router.route("/:identifier") // Handles both ID and slug
    .get(getCategoryByIdentifier);
    // PUT and DELETE are admin-only

// --- Admin Routes ---
// Apply admin protection and authorization

router.route("/")
    .post(protect, authorize("admin", "superadmin"), [
        // Add validation for category creation
        check("name", "Category name is required").not().isEmpty(),
        check("type", "Category type is required").isIn(["grade", "series", "feature", "timeline"])
        // Slug can be auto-generated or validated if provided
    ], createCategory);

router.route("/:id") // Use ID for updates/deletes
    .put(protect, authorize("admin", "superadmin"), [
        param("id", "Invalid category ID").isMongoId(),
        // Add validation for update fields as needed
    ], updateCategory)
    .delete(protect, authorize("admin", "superadmin"), [
        param("id", "Invalid category ID").isMongoId()
    ], deleteCategory);

module.exports = router;

