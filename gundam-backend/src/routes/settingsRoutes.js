const express = require("express");
const { check, param } = require("express-validator");
const { protect, authorize } = require("../middleware/authMiddleware");
const { 
    getAllSettings, 
    getSettingByKey, 
    createSetting, 
    updateSetting, 
    deleteSetting,
    getPublicSettings
} = require("../controllers/admin/settingsController");

const router = express.Router();

// Public routes
router.get("/public", getPublicSettings);

// Admin routes - protected
router.use("/admin", protect, authorize("admin", "superadmin"));

router.route("/admin/settings")
    .get(getAllSettings)
    .post([
        check("key", "Setting key is required").not().isEmpty(),
        check("value", "Setting value is required").exists(),
        check("group", "Group must be one of: general, payment, shipping, email, security, appearance")
            .isIn(["general", "payment", "shipping", "email", "security", "appearance"])
    ], createSetting);

router.route("/admin/settings/:key")
    .get(getSettingByKey)
    .put([
        param("key", "Setting key is required").not().isEmpty(),
        check("group", "If provided, group must be one of: general, payment, shipping, email, security, appearance")
            .optional()
            .isIn(["general", "payment", "shipping", "email", "security", "appearance"])
    ], updateSetting)
    .delete(deleteSetting);

module.exports = router;
