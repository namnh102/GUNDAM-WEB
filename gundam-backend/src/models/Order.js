const mongoose = require("mongoose");
const AutoIncrement = require("mongoose-sequence")(mongoose); // For user-friendly order IDs

const orderItemSchema = new mongoose.Schema({
    product: { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true },
    name: { type: String, required: true }, // Denormalized product name
    sku: { type: String, required: true }, // Denormalized SKU
    image: { type: String }, // Denormalized image URL
    price: { type: Number, required: true }, // Price at time of order
    quantity: { type: Number, required: true, min: 1 }
}, { _id: false });

const orderSchema = new mongoose.Schema({
    orderId: { type: Number, unique: true }, // User-friendly, auto-incrementing ID
    customer: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    items: [orderItemSchema],
    shippingAddress: {
        fullName: { type: String, required: true },
        addressLine1: { type: String, required: true },
        addressLine2: { type: String },
        city: { type: String, required: true },
        state: { type: String },
        postalCode: { type: String, required: true },
        country: { type: String, required: true },
        phoneNumber: { type: String, required: true }
    },
    billingAddress: { // Optional, defaults to shipping if not provided
        fullName: { type: String },
        addressLine1: { type: String },
        addressLine2: { type: String },
        city: { type: String },
        state: { type: String },
        postalCode: { type: String },
        country: { type: String },
        phoneNumber: { type: String }
    },
    payment: {
        method: { type: String, enum: ["cod", "credit_card", "bank_transfer", "paypal"], required: true }, // Added paypal
        status: { type: String, enum: ["pending", "paid", "failed", "refunded"], default: "pending", index: true },
        transactionId: { type: String }, // From payment gateway
        paidAt: { type: Date }
    },
    shipping: {
        method: { type: String }, // e.g., "Standard Shipping", "Express"
        cost: { type: Number, default: 0 },
        trackingNumber: { type: String },
        shippedAt: { type: Date }
    },
    totals: {
        subtotal: { type: Number, required: true },
        shipping: { type: Number, default: 0 },
        discount: { type: Number, default: 0 },
        tax: { type: Number, default: 0 },
        grandTotal: { type: Number, required: true }
    },
    status: {
        type: String,
        enum: ["pending", "processing", "shipped", "completed", "cancelled", "refunded", "failed"], // Added failed
        default: "pending",
        index: true
    },
    statusHistory: [{
        status: String,
        updatedAt: { type: Date, default: Date.now },
        updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" } // Admin who changed status
    }],
    notes: { type: String }, // Customer notes during checkout
    adminNotes: { type: String } // Internal admin notes
}, { timestamps: true });

// Add auto-incrementing orderId
orderSchema.plugin(AutoIncrement, { inc_field: "orderId", start_seq: 1001 });

// Indexes
orderSchema.index({ createdAt: -1 });
orderSchema.index({ "payment.status": 1 });

// Middleware to add initial status to history
orderSchema.pre("save", function(next) {
    if (this.isNew) {
        this.statusHistory.push({ status: this.status });
    } else if (this.isModified("status")) {
        // Add status change to history if status is modified
        // Assuming req.user is somehow available or passed to know who updated
        // This might be better handled in the controller/service layer
        this.statusHistory.push({ status: this.status /*, updatedBy: adminUserId */ });
    }
    next();
});

module.exports = mongoose.model("Order", orderSchema);

