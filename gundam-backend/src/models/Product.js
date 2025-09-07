const mongoose = require("mongoose");

const productSchema = new mongoose.Schema({
    name: { type: String, required: true, index: true },
    sku: { type: String, required: true, unique: true, index: true },
    slug: { type: String, required: true, unique: true, index: true }, // For SEO-friendly URLs
    description: { type: String, required: true },
    shortDescription: { type: String },
    price: { type: Number, required: true, min: 0 },
    salePrice: { type: Number, min: 0 }, // Optional sale price
    images: [{ type: String, required: true }], // Array of image URLs
    categories: {
        grade: { type: mongoose.Schema.Types.ObjectId, ref: "Category", required: true },
        series: { type: mongoose.Schema.Types.ObjectId, ref: "Category" },
        features: [{ type: mongoose.Schema.Types.ObjectId, ref: "Category" }]
    },
    brand: { type: String, default: "Bandai" }, // Assuming most are Bandai
    scale: { type: String }, // e.g., "1/100", "1/144"
    stock: {
        quantity: { type: Number, required: true, default: 0, min: 0 },
        status: { type: String, enum: ["in_stock", "out_of_stock", "low_stock"], default: "out_of_stock" },
        reorderPoint: { type: Number, default: 0, min: 0 },
        lastUpdated: { type: Date, default: Date.now }
    },
    attributes: [{ // For additional details like material, release date etc.
        name: String,
        value: String
    }],
    tags: [{ type: String, index: true }],
    reviews: [{ type: mongoose.Schema.Types.ObjectId, ref: "Review" }],
    averageRating: { type: Number, default: 0, min: 0, max: 5 },
    reviewCount: { type: Number, default: 0 },
    status: { type: String, enum: ["published", "draft", "archived"], default: "draft" },
    isFeatured: { type: Boolean, default: false },
    weight: { value: Number, unit: { type: String, enum: ["kg", "g"], default: "g" } }, // For shipping
    dimensions: { // For shipping
        length: Number,
        width: Number,
        height: Number,
        unit: { type: String, enum: ["cm", "mm"], default: "cm" }
    }
}, { timestamps: true });

// Indexes
productSchema.index({ name: "text", description: "text", sku: "text", tags: "text" }); // For text search
productSchema.index({ price: 1 });
productSchema.index({ "categories.grade": 1 });
productSchema.index({ "categories.series": 1 });
productSchema.index({ "stock.status": 1 });
productSchema.index({ averageRating: -1 });
productSchema.index({ createdAt: -1 });

// Middleware to update stock status based on quantity
productSchema.pre("save", function(next) {
    if (this.isModified("stock.quantity")) {
        if (this.stock.quantity <= 0) {
            this.stock.status = "out_of_stock";
        } else if (this.stock.reorderPoint > 0 && this.stock.quantity <= this.stock.reorderPoint) {
            this.stock.status = "low_stock";
        } else {
            this.stock.status = "in_stock";
        }
        this.stock.lastUpdated = Date.now();
    }
    next();
});

// Middleware to generate slug from name if not provided
productSchema.pre("save", function(next) {
    if ((this.isModified("name") || this.isNew) && !this.slug) {
        this.slug = this.name.toLowerCase()
            .replace(/\&/g, "and") // Replace & with and
            .replace(/\s+/g, "-") // Replace spaces with -
            .replace(/[^\w\-]+/g, "") // Remove all non-word chars except -
            .replace(/\-\-+/g, "-") // Replace multiple - with single -
            .replace(/^-+/, "") // Trim - from start of text
            .replace(/-+$/, ""); // Trim - from end of text
    }
    next();
});

module.exports = mongoose.model("Product", productSchema);

