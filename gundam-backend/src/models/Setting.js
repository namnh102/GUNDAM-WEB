const mongoose = require("mongoose");

const settingSchema = new mongoose.Schema({
    key: { 
        type: String, 
        required: true, 
        unique: true,
        trim: true
    },
    value: {
        type: mongoose.Schema.Types.Mixed,
        required: true
    },
    group: {
        type: String,
        required: true,
        enum: ["general", "payment", "shipping", "email", "security", "appearance"],
        default: "general"
    },
    description: {
        type: String,
        trim: true
    },
    isPublic: {
        type: Boolean,
        default: false
    },
    lastUpdatedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User"
    }
}, { timestamps: true });

// Indexes
settingSchema.index({ key: 1 }, { unique: true });
settingSchema.index({ group: 1 });
settingSchema.index({ isPublic: 1 });

module.exports = mongoose.model("Setting", settingSchema);
