const Order = require("../models/Order");
const Cart = require("../models/Cart");
const Product = require("../models/Product");
const APIFeatures = require("../utils/apiFeatures");
const mongoose = require("mongoose");

// --- User Order Routes ---

// @desc    Create new order from user's cart
// @route   POST /api/orders
// @access  Private
exports.createOrder = async (req, res) => {
    const userId = req.user.id;
    const { shippingAddressId, billingAddressId, paymentMethod, paymentResult } = req.body;

    try {
        // 1. Get user's cart
        const cart = await Cart.findOne({ user: userId }).populate("items.product", "name price sku stock");
        if (!cart || cart.items.length === 0) {
            return res.status(400).json({ message: "Cannot create order from empty cart" });
        }

        // 2. Get user's addresses (assuming they are stored on the User model)
        const user = await req.user.populate("addresses");
        const shippingAddress = user.addresses.find(addr => addr._id.toString() === shippingAddressId && addr.type === 'shipping');
        const billingAddress = billingAddressId ? user.addresses.find(addr => addr._id.toString() === billingAddressId && addr.type === 'billing') : shippingAddress; // Use shipping if billing not provided

        if (!shippingAddress) {
            return res.status(400).json({ message: "Invalid shipping address ID" });
        }
        if (billingAddressId && !billingAddress) {
             return res.status(400).json({ message: "Invalid billing address ID" });
        }

        // 3. Check stock and calculate totals
        let itemsPrice = 0;
        const orderItems = [];
        const stockUpdates = [];

        for (const item of cart.items) {
            const product = item.product;
            if (!product || product.stock.quantity < item.quantity) {
                return res.status(400).json({ message: `Product ${product ? product.name : 'ID ' + item.product} is out of stock or insufficient quantity.` });
            }
            const itemTotalPrice = item.quantity * product.price; // Use current product price
            itemsPrice += itemTotalPrice;
            orderItems.push({
                name: product.name,
                quantity: item.quantity,
                price: product.price,
                product: product._id
            });
            // Prepare stock update operation
            stockUpdates.push({
                updateOne: {
                    filter: { _id: product._id },
                    update: { $inc: { "stock.quantity": -item.quantity } }
                }
            });
        }

        // TODO: Calculate shippingPrice, taxPrice based on address, items, etc.
        const shippingPrice = itemsPrice > 100 ? 0 : 10; // Example shipping logic
        const taxPrice = Math.round(itemsPrice * 0.1 * 100) / 100; // Example 10% tax
        const totalPrice = itemsPrice + shippingPrice + taxPrice;

        // 4. Create the order
        const order = new Order({
            customer: userId,
            items: orderItems,
            shippingAddress: {
                fullName: shippingAddress.fullName,
                addressLine1: shippingAddress.addressLine1,
                addressLine2: shippingAddress.addressLine2,
                city: shippingAddress.city,
                state: shippingAddress.state,
                postalCode: shippingAddress.postalCode,
                country: shippingAddress.country,
                phoneNumber: shippingAddress.phoneNumber
            },
            billingAddress: billingAddress ? {
                fullName: billingAddress.fullName,
                addressLine1: billingAddress.addressLine1,
                addressLine2: billingAddress.addressLine2,
                city: billingAddress.city,
                state: billingAddress.state,
                postalCode: billingAddress.postalCode,
                country: billingAddress.country,
                phoneNumber: billingAddress.phoneNumber
            } : undefined,
            payment: {
                method: paymentMethod || "COD", // Default to COD if not provided
                status: paymentResult && paymentResult.status === "COMPLETED" ? "paid" : "pending",
                paymentResult: paymentResult ? {
                    id: paymentResult.id,
                    status: paymentResult.status,
                    update_time: paymentResult.update_time,
                    email_address: paymentResult.payer ? paymentResult.payer.email_address : null
                } : undefined
            },
            pricing: {
                items: itemsPrice,
                shipping: shippingPrice,
                tax: taxPrice,
                total: totalPrice
            },
            status: "pending" // Initial order status
        });

        // 5. Start a session for transaction
        const session = await mongoose.startSession();
        session.startTransaction();

        try {
            // Save the order
            const createdOrder = await order.save({ session });

            // Update product stock
            await Product.bulkWrite(stockUpdates, { session });

            // Clear the user's cart
            await Cart.findOneAndUpdate({ user: userId }, { $set: { items: [] } }, { session });

            // Commit the transaction
            await session.commitTransaction();
            session.endSession();

            res.status(201).json(createdOrder);

        } catch (transactionError) {
            // If anything fails, abort the transaction
            await session.abortTransaction();
            session.endSession();
            console.error("Order Creation Transaction Error:", transactionError.message);
            // Don't reveal specific stock issues, give a general error
            res.status(500).json({ message: "Failed to create order due to an internal error." });
        }

    } catch (err) {
        console.error("Create Order Error:", err.message);
        res.status(500).send("Server Error");
    }
};

// @desc    Get logged in user's orders
// @route   GET /api/orders/myorders
// @access  Private
exports.getMyOrders = async (req, res) => {
    try {
        const orders = await Order.find({ customer: req.user.id }).sort({ createdAt: -1 });
        res.json(orders);
    } catch (err) {
        console.error("Get My Orders Error:", err.message);
        res.status(500).send("Server Error");
    }
};

// @desc    Get single order by ID (for the logged-in user)
// @route   GET /api/orders/:id
// @access  Private
exports.getOrderById = async (req, res) => {
    const { id } = req.params;
    const userId = req.user.id;

    if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ message: "Invalid order ID format" });
    }

    try {
        const order = await Order.findOne({ _id: id, customer: userId })
                                 .populate("customer", "firstName lastName email")
                                 .populate("items.product", "sku"); // Populate product SKU for reference

        if (!order) {
            return res.status(404).json({ message: "Order not found or you do not have permission to view it" });
        }

        res.json(order);
    } catch (err) {
        console.error("Get Order By ID Error:", err.message);
        res.status(500).send("Server Error");
    }
};

// --- Admin Order Management ---

// @desc    Get all orders (Admin)
// @route   GET /api/admin/orders
// @access  Private/Admin
exports.getAllOrdersAdmin = async (req, res) => {
    try {
        const features = new APIFeatures(Order.find(), req.query)
            .filter() // Filter by status, user, date range etc.
            .sort()   // Sort by date, total etc.
            .paginate()
            .limitFields(); // Select fields if needed

        const orders = await features.query.populate("customer", "email firstName lastName");

        const countFeatures = new APIFeatures(Order.countDocuments(), req.query).filter();
        const totalOrders = await countFeatures.query;

        res.json({
            results: orders.length,
            totalOrders,
            totalPages: Math.ceil(totalOrders / (features.queryString.limit || 10)),
            page: features.queryString.page || 1,
            data: orders
        });
    } catch (err) {
        console.error("Admin Get All Orders Error:", err.message);
        res.status(500).send("Server Error");
    }
};

// @desc    Get single order by ID (Admin)
// @route   GET /api/admin/orders/:id
// @access  Private/Admin
exports.getOrderByIdAdmin = async (req, res) => {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ message: "Invalid order ID format" });
    }

    try {
        const order = await Order.findById(id)
                                 .populate("customer", "firstName lastName email phoneNumber addresses")
                                 .populate("items.product", "sku images"); // Populate more details for admin

        if (!order) {
            return res.status(404).json({ message: "Order not found" });
        }

        res.json(order);
    } catch (err) {
        console.error("Admin Get Order By ID Error:", err.message);
        res.status(500).send("Server Error");
    }
};

// @desc    Update order status (Admin)
// @route   PUT /api/admin/orders/:id
// @access  Private/Admin
exports.updateOrderStatusAdmin = async (req, res) => {
    const { id } = req.params;
    const { status } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ message: "Invalid order ID format" });
    }
    if (!status || !["pending", "processing", "shipped", "delivered", "cancelled", "refunded"].includes(status)) {
        return res.status(400).json({ message: "Invalid status provided" });
    }

    try {
        const order = await Order.findById(id);

        if (!order) {
            return res.status(404).json({ message: "Order not found" });
        }

        // Add logic here if status changes require other actions (e.g., sending notifications, refunding)
        if (status === "delivered" && !order.deliveredAt) {
            order.deliveredAt = Date.now();
        }
        if (status === "paid" && !order.paidAt) { // Assuming payment status can also be updated here
             order.paidAt = Date.now();
             order.payment.status = "paid";
        }

        order.status = status;
        const updatedOrder = await order.save();

        // TODO: Send notification to user about status update

        res.json(updatedOrder);
    } catch (err) {
        console.error("Admin Update Order Status Error:", err.message);
        res.status(500).send("Server Error");
    }
};

