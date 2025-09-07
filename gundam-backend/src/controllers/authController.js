const User = require("../models/User");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");
// const sendEmail = require("../utils/sendEmail"); // Assuming an email utility exists

// Generate JWT token
const generateToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET, {
        expiresIn: "30d", // Expires in 30 days
    });
};

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
exports.registerUser = async (req, res) => {
    const { firstName, lastName, email, password, phoneNumber } = req.body;

    try {
        const userExists = await User.findOne({ email });
        if (userExists) {
            return res.status(400).json({ message: "User already exists" });
        }

        const user = await User.create({
            firstName,
            lastName,
            email,
            password, // Password will be hashed by pre-save hook
            phoneNumber
        });

        if (user) {
            res.status(201).json({
                _id: user._id,
                firstName: user.firstName,
                lastName: user.lastName,
                email: user.email,
                role: user.role,
                token: generateToken(user._id),
            });
        } else {
            res.status(400).json({ message: "Invalid user data" });
        }
    } catch (err) {
        console.error("Register Error:", err.message);
        res.status(500).send("Server Error");
    }
};

// @desc    Authenticate user & get token
// @route   POST /api/auth/login
// @access  Public
exports.loginUser = async (req, res) => {
    const { email, password } = req.body;

    try {
        const user = await User.findOne({ email });

        if (user && (await user.comparePassword(password))) {
            // Update last login time
            user.lastLogin = Date.now();
            await user.save();

            res.json({
                _id: user._id,
                firstName: user.firstName,
                lastName: user.lastName,
                email: user.email,
                role: user.role,
                token: generateToken(user._id),
            });
        } else {
            res.status(401).json({ message: "Invalid email or password" });
        }
    } catch (err) {
        console.error("Login Error:", err.message);
        res.status(500).send("Server Error");
    }
};

// @desc    Get user profile
// @route   GET /api/auth/me
// @access  Private
exports.getMe = async (req, res) => {
    try {
        // req.user is set by the protect middleware
        const user = await User.findById(req.user.id).select("-password"); // Exclude password
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }
        res.json(user);
    } catch (err) {
        console.error("Get Me Error:", err.message);
        res.status(500).send("Server Error");
    }
};

// @desc    Forgot password - Generate token and send email (simulation)
// @route   POST /api/auth/forgot-password
// @access  Public
exports.forgotPassword = async (req, res) => {
    const { email } = req.body;

    try {
        const user = await User.findOne({ email });

        if (!user) {
            // Don't reveal if user exists or not for security
            return res.status(200).json({ message: "If an account with that email exists, a password reset link has been sent." });
        }

        // Generate reset token
        const resetToken = crypto.randomBytes(20).toString("hex");

        // Hash token and set to resetPasswordToken field
        user.resetPasswordToken = crypto
            .createHash("sha256")
            .update(resetToken)
            .digest("hex");

        // Set token expire time (e.g., 10 minutes)
        user.resetPasswordExpires = Date.now() + 10 * 60 * 1000;

        await user.save();

        // Create reset URL
        // IMPORTANT: In a real app, use the frontend URL here
        const resetUrl = `${req.protocol}://${req.get("host")}/reset-password/${resetToken}`;

        const message = `You are receiving this email because you (or someone else) has requested the reset of a password. Please make a PUT request to: \n\n ${resetUrl} \n\n If you did not request this, please ignore this email and your password will remain unchanged.`;

        // Simulate sending email
        console.log("---- Password Reset Email Simulation ----");
        console.log(`To: ${user.email}`);
        console.log(`Subject: Password Reset Request`);
        console.log(`Message: ${message}`);
        console.log("---- End Simulation ----");
        /*
        try {
            await sendEmail({
                email: user.email,
                subject: 'Password Reset Token',
                message
            });
            res.status(200).json({ message: 'Email sent' });
        } catch (err) {
            console.error('Email sending error:', err);
            user.resetPasswordToken = undefined;
            user.resetPasswordExpires = undefined;
            await user.save({ validateBeforeSave: false });
            return res.status(500).json({ message: 'Email could not be sent' });
        }
        */

        res.status(200).json({ message: "If an account with that email exists, a password reset link has been sent." });

    } catch (err) {
        console.error("Forgot Password Error:", err.message);
        res.status(500).send("Server Error");
    }
};

// @desc    Reset password using token
// @route   PUT /api/auth/reset-password/:token
// @access  Public
exports.resetPassword = async (req, res) => {
    // Get hashed token from URL
    const resetPasswordToken = crypto
        .createHash("sha256")
        .update(req.params.token)
        .digest("hex");

    try {
        const user = await User.findOne({
            resetPasswordToken,
            resetPasswordExpires: { $gt: Date.now() }, // Check if token is not expired
        });

        if (!user) {
            return res.status(400).json({ message: "Invalid or expired token" });
        }

        // Set new password
        user.password = req.body.password; // Pre-save hook will hash it
        user.resetPasswordToken = undefined;
        user.resetPasswordExpires = undefined;
        await user.save();

        // Optionally log the user in immediately by sending back a new JWT token
        // const token = generateToken(user._id);
        // res.status(200).json({ token });

        res.status(200).json({ message: "Password reset successful" });

    } catch (err) {
        console.error("Reset Password Error:", err.message);
         if (err.name === "ValidationError") {
             return res.status(400).json({ message: "Password validation failed. Ensure it meets requirements." });
         }
        res.status(500).send("Server Error");
    }
};

