const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const addressSchema = new mongoose.Schema({
    type: { type: String, enum: ['shipping', 'billing'], default: 'shipping' },
    fullName: { type: String, required: true },
    addressLine1: { type: String, required: true },
    addressLine2: { type: String },
    city: { type: String, required: true },
    state: { type: String }, // Or province
    postalCode: { type: String, required: true },
    country: { type: String, required: true, default: 'VN' },
    phoneNumber: { type: String, required: true },
    isDefaultShipping: { type: Boolean, default: false },
    isDefaultBilling: { type: Boolean, default: false }
}, { _id: true }); // Ensure subdocuments get IDs

const userSchema = new mongoose.Schema({
    firstName: { type: String, required: true },
    lastName: { type: String, required: true },
    email: { type: String, required: true, unique: true, lowercase: true, index: true },
    password: { type: String, required: true },
    phoneNumber: { type: String },
    avatar: { type: String }, // URL to avatar image
    role: {
        type: String,
        enum: ['customer', 'admin', 'superadmin'],
        default: 'customer'
    },
    status: {
        type: String,
        enum: ['active', 'inactive', 'pending_verification'],
        default: 'active'
    },
    membership: {
        type: String,
        enum: ['standard', 'vip', 'premium'],
        default: 'standard'
    },
    addresses: [addressSchema],
    wishlist: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Product' }],
    registrationDate: { type: Date, default: Date.now },
    lastLogin: { type: Date },
    resetPasswordToken: { type: String },
    resetPasswordExpires: { type: Date },
    emailVerificationToken: { type: String },
    emailVerified: { type: Boolean, default: false },
    // Admin-specific fields
    permissions: [{ type: String }] // Granular permissions for admins
}, { timestamps: true });

// Indexes
userSchema.index({ email: 1 });
userSchema.index({ registrationDate: -1 });

// Virtual for full name
userSchema.virtual('fullName').get(function() {
    return `${this.firstName} ${this.lastName}`;
});

// Password hashing middleware
userSchema.pre('save', async function(next) {
    if (!this.isModified('password')) return next();
    try {
        const salt = await bcrypt.genSalt(10);
        this.password = await bcrypt.hash(this.password, salt);
        next();
    } catch (err) {
        next(err);
    }
});

// Method to compare password
userSchema.methods.comparePassword = async function(candidatePassword) {
    return bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model('User', userSchema);

