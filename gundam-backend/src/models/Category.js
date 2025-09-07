const mongoose = require("mongoose");

const categorySchema = new mongoose.Schema({
    name: { type: String, required: true, unique: true },
    slug: { type: String, required: true, unique: true, index: true },
    description: { type: String },
    image: { type: String }, // URL to category image
    type: {
        type: String,
        enum: ["grade", "series", "feature", "timeline"], // Added "timeline" for grouping series
        required: true,
        index: true
    },
    parent: { // For hierarchy (e.g., Series belonging to a Timeline)
        type: mongoose.Schema.Types.ObjectId,
        ref: "Category",
        default: null
    },
    status: { type: String, enum: ["active", "inactive"], default: "active" },
    productCount: { type: Number, default: 0 } // Denormalized count, update via hooks/jobs
}, { timestamps: true });

// Indexes
categorySchema.index({ type: 1, name: 1 });
categorySchema.index({ parent: 1 });

// Middleware to generate slug from name if not provided
categorySchema.pre("save", function(next) {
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

// TODO: Add method or hook to update productCount when products are added/removed/category changed

module.exports = mongoose.model("Category", categorySchema);

