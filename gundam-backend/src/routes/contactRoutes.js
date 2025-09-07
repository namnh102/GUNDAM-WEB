const express = require("express");
const {
    submitContactForm
} = require("../controllers/contactController");
const { check } = require("express-validator");

const router = express.Router();

// @route   POST /api/contact
// @desc    Submit contact form
// @access  Public
router.post("/", [
    check("name", "Name is required").not().isEmpty(),
    check("email", "Please include a valid email").isEmail(),
    check("subject", "Subject is required").not().isEmpty(),
    check("message", "Message is required").not().isEmpty()
], submitContactForm);

module.exports = router;

