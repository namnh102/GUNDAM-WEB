const express = require("express");
const { check, param } = require("express-validator");
const { protect, authorize } = require("../middleware/authMiddleware");
const { 
    getInventoryOverview, 
    updateProductInventory, 
    bulkUpdateInventory, 
    getLowStockProducts,
    getProductInventoryHistory
} = require("../controllers/admin/inventoryController");

const router = express.Router();

// All inventory routes are admin-only
router.use(protect, authorize("admin", "superadmin"));

router.route("/")
    .get(getInventoryOverview);

router.route("/low-stock")
    .get(getLowStockProducts);

router.route("/bulk")
    .put([
        check("updates", "Updates array is required").isArray(),
        check("updates.*.productId", "Product ID is required for each update").isMongoId(),
        check("updates.*.quantity", "Quantity must be a non-negative number").optional().isInt({ min: 0 }),
        check("updates.*.reorderPoint", "Reorder point must be a non-negative number").optional().isInt({ min: 0 })
    ], bulkUpdateInventory);

router.route("/:productId")
    .put([
        param("productId", "Invalid product ID").isMongoId(),
        check("quantity", "Quantity must be a non-negative number").optional().isInt({ min: 0 }),
        check("reorderPoint", "Reorder point must be a non-negative number").optional().isInt({ min: 0 })
    ], updateProductInventory);

router.route("/:productId/history")
    .get([
        param("productId", "Invalid product ID").isMongoId()
    ], getProductInventoryHistory);

module.exports = router;
