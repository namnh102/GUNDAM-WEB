const User = require("../models/User");
const Product = require("../models/Product");
const mongoose = require("mongoose");

// @desc    Get user's wishlist
// @route   GET /api/wishlist
// @access  Private
exports.getWishlist = async (req, res) => {
    try {
        const user = await User.findById(req.user.id)
            .select("wishlist")
            .populate({
                path: "wishlist", // Populate the product details in the wishlist array
                select: "name sku price salePrice images slug stock.status" // Select desired fields
            });

        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        res.json(user.wishlist || []); // Return the populated wishlist array or empty array
    } catch (err) {
        console.error("Get Wishlist Error:", err.message);
        res.status(500).send("Server Error");
    }
};

// @desc    Add item to wishlist
// @route   POST /api/wishlist
// @access  Private
exports.addItemToWishlist = async (req, res) => {
    const { productId } = req.body;
    const userId = req.user.id;

    if (!mongoose.Types.ObjectId.isValid(productId)) {
        return res.status(400).json({ message: "Invalid product ID format" });
    }

    try {
        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        const product = await Product.findById(productId);
        if (!product || product.status !== "published") {
            return res.status(404).json({ message: "Product not found or not available" });
        }

        // Add product to wishlist if not already present (using $addToSet)
        await User.updateOne(
            { _id: userId },
            { $addToSet: { wishlist: productId } }
        );

        // Fetch updated wishlist to return
        const updatedUser = await User.findById(userId)
            .select("wishlist")
            .populate({ path: "wishlist", select: "name sku price salePrice images slug stock.status" });

        res.status(200).json(updatedUser.wishlist || []);

    } catch (err) {
        console.error("Add Wishlist Item Error:", err.message);
        res.status(500).send("Server Error");
    }
};

// @desc    Remove item from wishlist
// @route   DELETE /api/wishlist/:productId
// @access  Private
exports.removeItemFromWishlist = async (req, res) => {
    const { productId } = req.params;
    const userId = req.user.id;

    if (!mongoose.Types.ObjectId.isValid(productId)) {
        return res.status(400).json({ message: "Invalid product ID format" });
    }

    try {
        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        // Remove product from wishlist (using $pull)
        await User.updateOne(
            { _id: userId },
            { $pull: { wishlist: productId } }
        );

        // Fetch updated wishlist to return
        const updatedUser = await User.findById(userId)
            .select("wishlist")
            .populate({ path: "wishlist", select: "name sku price salePrice images slug stock.status" });

        res.status(200).json(updatedUser.wishlist || []);

    } catch (err) {
        console.error("Remove Wishlist Item Error:", err.message);
        res.status(500).send("Server Error");
    }
};

