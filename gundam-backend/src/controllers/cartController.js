const Cart = require("../models/Cart");
const Product = require("../models/Product");
const mongoose = require("mongoose");

// Helper function to get or create a cart for a user
const getOrCreateCart = async (userId) => {
    let cart = await Cart.findOne({ user: userId });
    if (!cart) {
        cart = await Cart.create({ user: userId, items: [] });
    }
    return cart;
};

// @desc    Get user's cart
// @route   GET /api/cart
// @access  Private
exports.getCart = async (req, res) => {
    try {
        const cart = await getOrCreateCart(req.user.id);
        // Populate product details for the items in the cart
        await cart.populate({
            path: "items.product",
            select: "name sku price salePrice images slug stock.quantity stock.status"
        });

        // Optionally calculate totals here or let frontend do it
        const totals = await cart.calculateTotals(); // Use the method defined in the model

        res.json({
            cart: cart,
            totals: totals
        });
    } catch (err) {
        console.error("Get Cart Error:", err.message);
        res.status(500).send("Server Error");
    }
};

// @desc    Add item to cart or update quantity
// @route   POST /api/cart/items
// @access  Private
exports.addItemToCart = async (req, res) => {
    const { productId, quantity } = req.body;
    const userId = req.user.id;

    if (!mongoose.Types.ObjectId.isValid(productId)) {
        return res.status(400).json({ message: "Invalid product ID format" });
    }
    const qty = parseInt(quantity, 10);
    if (isNaN(qty) || qty <= 0) {
        return res.status(400).json({ message: "Quantity must be a positive number" });
    }

    try {
        const cart = await getOrCreateCart(userId);
        const product = await Product.findById(productId);

        if (!product || product.status !== "published") {
            return res.status(404).json({ message: "Product not found or not available" });
        }

        // Check stock
        if (product.stock.quantity < qty) {
            return res.status(400).json({ message: `Insufficient stock for ${product.name}. Only ${product.stock.quantity} available.` });
        }

        // Check if item already exists in cart
        const existingItemIndex = cart.items.findIndex(item => item.product.toString() === productId);

        if (existingItemIndex > -1) {
            // Update quantity
            cart.items[existingItemIndex].quantity += qty;
            // Re-check stock for the new total quantity
            if (product.stock.quantity < cart.items[existingItemIndex].quantity) {
                 // Rollback the quantity addition and return error
                 cart.items[existingItemIndex].quantity -= qty;
                 return res.status(400).json({ message: `Insufficient stock for ${product.name}. Only ${product.stock.quantity} available.` });
            }
        } else {
            // Add new item
            cart.items.push({ product: productId, quantity: qty });
        }

        await cart.save();
        
        // Repopulate and return the updated cart
        await cart.populate({
            path: "items.product",
            select: "name sku price salePrice images slug stock.quantity stock.status"
        });
        const totals = await cart.calculateTotals();
        res.status(200).json({ cart: cart, totals: totals });

    } catch (err) {
        console.error("Add Cart Item Error:", err.message);
        res.status(500).send("Server Error");
    }
};

// @desc    Update quantity of a specific cart item
// @route   PUT /api/cart/items/:itemId
// @access  Private
exports.updateCartItem = async (req, res) => {
    const { itemId } = req.params;
    const { quantity } = req.body;
    const userId = req.user.id;

    if (!mongoose.Types.ObjectId.isValid(itemId)) {
        return res.status(400).json({ message: "Invalid cart item ID format" });
    }
    const qty = parseInt(quantity, 10);
    if (isNaN(qty) || qty <= 0) {
        return res.status(400).json({ message: "Quantity must be a positive number" });
    }

    try {
        const cart = await Cart.findOne({ user: userId });
        if (!cart) {
            return res.status(404).json({ message: "Cart not found" });
        }

        const item = cart.items.id(itemId);
        if (!item) {
            return res.status(404).json({ message: "Item not found in cart" });
        }

        const product = await Product.findById(item.product);
        if (!product || product.status !== "published") {
            // Optionally remove the item if product is gone
            item.remove();
            await cart.save();
            return res.status(404).json({ message: "Product associated with this item not found or unavailable. Item removed." });
        }

        // Check stock
        if (product.stock.quantity < qty) {
            return res.status(400).json({ message: `Insufficient stock for ${product.name}. Only ${product.stock.quantity} available.` });
        }

        item.quantity = qty;
        await cart.save();

        // Repopulate and return the updated cart
        await cart.populate({
            path: "items.product",
            select: "name sku price salePrice images slug stock.quantity stock.status"
        });
        const totals = await cart.calculateTotals();
        res.status(200).json({ cart: cart, totals: totals });

    } catch (err) {
        console.error("Update Cart Item Error:", err.message);
        res.status(500).send("Server Error");
    }
};

// @desc    Remove item from cart
// @route   DELETE /api/cart/items/:itemId
// @access  Private
exports.removeItemFromCart = async (req, res) => {
    const { itemId } = req.params;
    const userId = req.user.id;

    if (!mongoose.Types.ObjectId.isValid(itemId)) {
        return res.status(400).json({ message: "Invalid cart item ID format" });
    }

    try {
        const cart = await Cart.findOne({ user: userId });
        if (!cart) {
            return res.status(404).json({ message: "Cart not found" });
        }

        const item = cart.items.id(itemId);
        if (!item) {
            // Item might have already been removed, treat as success
            // Or return 404 if strictness is required
            // return res.status(404).json({ message: "Item not found in cart" });
        } else {
            item.remove();
            await cart.save();
        }

        // Repopulate and return the updated cart
        await cart.populate({
            path: "items.product",
            select: "name sku price salePrice images slug stock.quantity stock.status"
        });
        const totals = await cart.calculateTotals();
        res.status(200).json({ cart: cart, totals: totals });

    } catch (err) {
        console.error("Remove Cart Item Error:", err.message);
        res.status(500).send("Server Error");
    }
};

// @desc    Clear all items from cart
// @route   DELETE /api/cart
// @access  Private
exports.clearCart = async (req, res) => {
    const userId = req.user.id;

    try {
        const cart = await Cart.findOne({ user: userId });
        if (cart) {
            cart.items = [];
            await cart.save();
        }
        // Return an empty cart structure
        const emptyCart = await getOrCreateCart(userId); // Ensures user has a cart document
        res.status(200).json({ 
            cart: emptyCart, 
            totals: { subtotal: 0, grandTotal: 0, unavailableItems: [] } 
        });

    } catch (err) {
        console.error("Clear Cart Error:", err.message);
        res.status(500).send("Server Error");
    }
};

