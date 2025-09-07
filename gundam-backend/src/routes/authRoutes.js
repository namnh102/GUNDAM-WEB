const express = require("express");
const {
    registerUser, // Renamed from register
    loginUser,    // Renamed from login
    getMe,
    forgotPassword,
    resetPassword
    // Add verifyEmail etc. later
} = require("../controllers/authController");
const { protect } = require("../middleware/authMiddleware");
const { check, param } = require("express-validator"); // Added param

const router = express.Router();

// @route   POST /api/auth/register
// @desc    Register user
// @access  Public
router.post("/register", [
    check("firstName", "First name is required").not().isEmpty(),
    check("lastName", "Last name is required").not().isEmpty(),
    check("email", "Please include a valid email").isEmail(),
    check("password", "Password must be 6 or more characters").isLength({ min: 6 })
], registerUser);

// @route   POST /api/auth/login
// @desc    Authenticate user & get token
// @access  Public
router.post("/login", [
    check("email", "Please include a valid email").isEmail(),
    check("password", "Password is required").exists()
], loginUser);

// @route   GET /api/auth/me
// @desc    Get current logged in user
// @access  Private
router.get("/me", protect, getMe);

// @route   POST /api/auth/forgot-password
// @desc    Request password reset
// @access  Public
router.post("/forgot-password", [
    check("email", "Please include a valid email").isEmail()
], forgotPassword);

// @route   PUT /api/auth/reset-password/:token
// @desc    Reset password using token
// @access  Public
router.put("/reset-password/:token", [
    param("token", "Reset token is required").not().isEmpty(),
    check("password", "New password must be 6 or more characters").isLength({ min: 6 })
], resetPassword);

// TODO: Add routes for email verification etc.

module.exports = router;

