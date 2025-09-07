const mongoose = require("mongoose");

const reviewSchema = new mongoose.Schema({
    product: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Product",
        required: true,
        index: true
    },
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    rating: {
        type: Number,
        required: true,
        min: 1,
        max: 5
    },
    title: {
        type: String,
        trim: true,
        maxlength: 100
    },
    comment: {
        type: String,
        required: true,
        trim: true,
        maxlength: 1000
    },
    status: {
        type: String,
        enum: ["pending", "approved", "rejected"],
        default: "pending" // Or "approved" if reviews don't need moderation
    }
}, { timestamps: true });

// Prevent user from submitting more than one review per product
reviewSchema.index({ product: 1, user: 1 }, { unique: true });

// Static method to calculate average rating for a product
reviewSchema.statics.calculateAverageRating = async function(productId) {
    const stats = await this.aggregate([
        { $match: { product: productId, status: "approved" } }, // Only count approved reviews
        {
            $group: {
                _id: "$product",
                numRatings: { $sum: 1 },
                avgRating: { $avg: "$rating" }
            }
        }
    ]);

    try {
        if (stats.length > 0) {
            await mongoose.model("Product").findByIdAndUpdate(productId, {
                "reviews.averageRating": stats[0].avgRating,
                "reviews.numRatings": stats[0].numRatings
            });
        } else {
            // If no approved reviews, reset stats
            await mongoose.model("Product").findByIdAndUpdate(productId, {
                "reviews.averageRating": 0,
                "reviews.numRatings": 0
            });
        }
    } catch (err) {
        console.error(`Error updating product rating stats for ${productId}:`, err);
    }
};

// Call calculateAverageRating after saving a review
reviewSchema.post("save", function() {
    // Check status before calculating. Only approved reviews affect average.
    if (this.status === "approved") {
         this.constructor.calculateAverageRating(this.product);
    }
});

// Call calculateAverageRating after removing a review (or changing its status)
// Need to handle status changes from pending/rejected to approved as well
reviewSchema.post("findOneAndUpdate", async function(doc) {
    // 'doc' is the document *before* the update in findOneAndUpdate by default
    // We need the updated doc to check the status
    const updatedDoc = await this.model.findOne(this.getQuery());
    if (updatedDoc) {
        updatedDoc.constructor.calculateAverageRating(updatedDoc.product);
    }
});

reviewSchema.post("remove", function() {
    // Need to recalculate if an approved review is removed
    // This assumes 'remove' is called on an approved review. If status can change,
    // the logic might need adjustment or rely on findOneAndUpdate hook.
    if (this.status === "approved") {
        this.constructor.calculateAverageRating(this.product);
    }
});

module.exports = mongoose.model("Review", reviewSchema);

