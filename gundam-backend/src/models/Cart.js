const mongoose = require("mongoose");

const cartItemSchema = new mongoose.Schema({
    product: { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true },
    quantity: { type: Number, required: true, min: 1 },
    // Store price/name here if you want to snapshot them at time of adding
    // name: { type: String, required: true }, 
    // price: { type: Number, required: true },
    addedAt: { type: Date, default: Date.now }
}, { _id: true }); // Use _id for easier item identification

const cartSchema = new mongoose.Schema({
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", unique: true, required: true, index: true },
    items: [cartItemSchema],
    lastUpdated: { type: Date, default: Date.now }
}, { timestamps: true });

// Update lastUpdated timestamp on modification
cartSchema.pre("save", function(next) {
    if (this.isModified("items")) {
        this.lastUpdated = Date.now();
    }
    next();
});

// Method to calculate cart totals (can be virtual or static)
cartSchema.methods.calculateTotals = async function() {
    await this.populate({ 
        path: "items.product", 
        select: "price salePrice name sku images stock" // Select fields needed for display and validation
    });

    let subtotal = 0;
    const unavailableItems = [];

    this.items.forEach(item => {
        if (item.product) { // Check if product still exists
            const price = item.product.salePrice || item.product.price;
            subtotal += price * item.quantity;

            // Check stock availability
            if (!item.product.stock || item.product.stock.quantity < item.quantity) {
                unavailableItems.push({
                    itemId: item._id,
                    productId: item.product._id,
                    name: item.product.name,
                    requested: item.quantity,
                    available: item.product.stock ? item.product.stock.quantity : 0
                });
            }
        } else {
            // Handle case where product was deleted but still in cart
            unavailableItems.push({
                itemId: item._id,
                productId: null,
                name: "Product no longer available",
                requested: item.quantity,
                available: 0
            });
        }
    });

    // You might want to add shipping, tax, discount calculations here later
    // For now, just return subtotal and unavailable items
    return {
        subtotal: subtotal,
        grandTotal: subtotal, // Add other costs later
        unavailableItems: unavailableItems
    };
};

module.exports = mongoose.model("Cart", cartSchema);

