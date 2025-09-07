const Review = require("../models/Review");
const Product = require("../models/Product");
const Order = require("../models/Order");
const mongoose = require("mongoose");

// @desc    Get reviews for a product
// @route   GET /api/products/:productId/reviews
// @access  Public
exports.getProductReviews = async (req, res) => {
    const { productId } = req.params;
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 5;
    const skip = (page - 1) * limit;

    if (!mongoose.Types.ObjectId.isValid(productId)) {
        return res.status(400).json({ message: "Invalid product ID format" });
    }

    try {
        const reviews = await Review.find({ product: productId, status: "approved" })
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit)
            .populate("user", "firstName lastName avatar"); // Populate user info

        const totalReviews = await Review.countDocuments({ product: productId, status: "approved" });

        res.json({
            reviews,
            page,
            limit,
            totalPages: Math.ceil(totalReviews / limit),
            totalReviews
        });
    } catch (err) {
        console.error("Get Product Reviews Error:", err.message);
        res.status(500).send("Server Error");
    }
};

// @desc    Create a new review for a product
// @route   POST /api/products/:productId/reviews
// @access  Private (User must have purchased the product)
exports.createProductReview = async (req, res) => {
    const { productId } = req.params;
    const { rating, title, comment } = req.body;
    const userId = req.user.id;

    if (!mongoose.Types.ObjectId.isValid(productId)) {
        return res.status(400).json({ message: "Invalid product ID format" });
    }

    try {
        // 1. Check if product exists
        const product = await Product.findById(productId);
        if (!product || product.status !== "published") {
            return res.status(404).json({ message: "Product not found or not available" });
        }

        // 2. Check if user has purchased this product (optional but recommended)
        const hasPurchased = await Order.exists({
            customer: userId,
            "items.product": productId,
            status: { $in: ["completed", "shipped"] } // Consider which statuses allow reviews
        });

        if (!hasPurchased) {
            return res.status(403).json({ message: "You can only review products you have purchased." });
        }

        // 3. Check if user already reviewed this product
        const existingReview = await Review.findOne({ product: productId, user: userId });
        if (existingReview) {
            return res.status(400).json({ message: "You have already reviewed this product." });
        }

        // 4. Create and save the review
        const review = new Review({
            product: productId,
            user: userId,
            rating,
            title,
            comment,
            status: "approved" // Default to approved, or "pending" if moderation is needed
        });

        await review.save();

        // No need to manually call calculateAverageRating here, post-save hook handles it.

        res.status(201).json(review);

    } catch (err) {
        console.error("Create Review Error:", err.message);
        if (err.code === 11000) { // Duplicate key error
            return res.status(400).json({ message: "You have already reviewed this product." });
        }
        if (err.name === "ValidationError") {
            return res.status(400).json({ message: err.message });
        }
        res.status(500).send("Server Error");
    }
};

// --- Admin Review Management (Stubs/Basic Implementation) ---

// @desc    Get all reviews (Admin, with filtering/pagination)
// @route   GET /api/admin/reviews
// @access  Private/Admin
exports.getAllReviews = async (req, res) => {
    // TODO: Implement pagination, filtering by status, product, user
    try {
        const reviews = await Review.find()
            .populate("product", "name sku")
            .populate("user", "email firstName lastName")
            .sort({ createdAt: -1 });
        res.json(reviews);
    } catch (err) {
        console.error("Admin Get All Reviews Error:", err.message);
        res.status(500).send("Server Error");
    }
};

// @desc    Update review status (Admin)
// @route   PUT /api/admin/reviews/:reviewId/status
// @access  Private/Admin
exports.updateReviewStatus = async (req, res) => {
    const { reviewId } = req.params;
    const { status } = req.body;

    if (!mongoose.Types.ObjectId.isValid(reviewId)) {
        return res.status(400).json({ message: "Invalid review ID format" });
    }
    if (!status || !["pending", "approved", "rejected"].includes(status)) {
        return res.status(400).json({ message: "Invalid status provided" });
    }

    try {
        const review = await Review.findById(reviewId);
        if (!review) {
            return res.status(404).json({ message: "Review not found" });
        }

        // Check if status is actually changing to avoid unnecessary updates/recalculations
        if (review.status === status) {
            return res.json(review); // Return current review if status is the same
        }

        review.status = status;
        await review.save(); // This will trigger the post-save hook if status changes

        // Manually trigger recalculation if status changed *to* or *from* approved
        // The findOneAndUpdate hook is better for this, but as a fallback:
        await Review.calculateAverageRating(review.product);

        res.json(review);
    } catch (err) {
        console.error("Admin Update Review Status Error:", err.message);
        res.status(500).send("Server Error");
    }
};

// @desc    Delete a review (Admin)
// @route   DELETE /api/admin/reviews/:reviewId
// @access  Private/Admin
exports.deleteReview = async (req, res) => {
    const { reviewId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(reviewId)) {
        return res.status(400).json({ message: "Invalid review ID format" });
    }

    try {
        const review = await Review.findById(reviewId);
        if (!review) {
            return res.status(404).json({ message: "Review not found" });
        }

        const productId = review.product; // Store product ID before removing
        const wasApproved = review.status === "approved";

        await review.remove();

        // Recalculate average rating if an approved review was deleted
        if (wasApproved) {
            await Review.calculateAverageRating(productId);
        }

        res.json({ message: "Review deleted successfully" });
    } catch (err) {
        console.error("Admin Delete Review Error:", err.message);
        res.status(500).send("Server Error");
    }
};

