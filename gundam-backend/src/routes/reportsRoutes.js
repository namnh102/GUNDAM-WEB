const express = require("express");
const { protect, authorize } = require("../middleware/authMiddleware");
const { 
    getSalesReport, 
    getCustomerReport, 
    getInventoryReport 
} = require("../controllers/admin/reportsController");

const router = express.Router();

// All reports routes are admin-only
router.use(protect, authorize("admin", "superadmin"));

router.route("/sales")
    .get(getSalesReport);

router.route("/customers")
    .get(getCustomerReport);

router.route("/inventory")
    .get(getInventoryReport);

module.exports = router;
