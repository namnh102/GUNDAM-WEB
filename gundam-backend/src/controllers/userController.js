const User = require("../models/User");
const APIFeatures = require("../utils/apiFeatures");
const mongoose = require("mongoose");

// --- User Profile Management (Logged-in User) ---

// @desc    Get user profile (logged in user)
// @route   GET /api/users/profile (assuming mounted at /api/users)
// @access  Private
exports.getUserProfile = async (req, res) => {
    try {
        // req.user is populated by the protect middleware
        const user = await User.findById(req.user.id).select("-password");
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }
        res.json(user);
    } catch (err) {
        console.error("Get User Profile Error:", err.message);
        res.status(500).send("Server Error");
    }
};

// @desc    Update user profile (logged in user)
// @route   PUT /api/users/profile
// @access  Private
exports.updateUserProfile = async (req, res) => {
    const userId = req.user.id;
    // Fields allowed to be updated by the user themselves
    const { firstName, lastName, phoneNumber, avatar } = req.body;

    try {
        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        // Update fields if provided
        user.firstName = firstName || user.firstName;
        user.lastName = lastName || user.lastName;
        user.phoneNumber = phoneNumber || user.phoneNumber;
        user.avatar = avatar || user.avatar;

        // Password change should be a separate route for security
        // Email change should likely require re-verification

        const updatedUser = await user.save();
        res.json({
            _id: updatedUser._id,
            firstName: updatedUser.firstName,
            lastName: updatedUser.lastName,
            email: updatedUser.email,
            phoneNumber: updatedUser.phoneNumber,
            avatar: updatedUser.avatar,
            role: updatedUser.role,
            // Don't send back the token on profile update
        });
    } catch (err) {
        console.error("Update User Profile Error:", err.message);
        if (err.name === "ValidationError") {
            return res.status(400).json({ message: err.message });
        }
        res.status(500).send("Server Error");
    }
};

// --- User Address Management (Logged-in User) ---

// @desc    Add address for logged in user
// @route   POST /api/users/addresses
// @access  Private
exports.addUserAddress = async (req, res) => {
    const userId = req.user.id;
    const { type, fullName, addressLine1, addressLine2, city, state, postalCode, country, phoneNumber, isDefaultShipping, isDefaultBilling } = req.body;

    try {
        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        const newAddress = {
            type,
            fullName,
            addressLine1,
            addressLine2,
            city,
            state,
            postalCode,
            country,
            phoneNumber,
            isDefaultShipping,
            isDefaultBilling
        };

        // If setting as default, unset other defaults of the same type
        if (isDefaultShipping) {
            user.addresses.forEach(addr => { if (addr.type === "shipping") addr.isDefaultShipping = false; });
        }
        if (isDefaultBilling) {
            user.addresses.forEach(addr => { if (addr.type === "billing") addr.isDefaultBilling = false; });
        }

        user.addresses.push(newAddress);
        await user.save();

        res.status(201).json(user.addresses);
    } catch (err) {
        console.error("Add Address Error:", err.message);
        if (err.name === "ValidationError") {
            return res.status(400).json({ message: err.message });
        }
        res.status(500).send("Server Error");
    }
};

// @desc    Get addresses for logged in user
// @route   GET /api/users/addresses
// @access  Private
exports.getUserAddresses = async (req, res) => {
    const userId = req.user.id;
    try {
        const user = await User.findById(userId).select("addresses");
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }
        res.json(user.addresses);
    } catch (err) {
        console.error("Get Addresses Error:", err.message);
        res.status(500).send("Server Error");
    }
};

// @desc    Update address for logged in user
// @route   PUT /api/users/addresses/:addressId
// @access  Private
exports.updateUserAddress = async (req, res) => {
    const userId = req.user.id;
    const { addressId } = req.params;
    const updateData = req.body;

    if (!mongoose.Types.ObjectId.isValid(addressId)) {
        return res.status(400).json({ message: "Invalid address ID format" });
    }

    try {
        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        const address = user.addresses.id(addressId);
        if (!address) {
            return res.status(404).json({ message: "Address not found" });
        }

        // If setting as default, unset other defaults of the same type
        if (updateData.isDefaultShipping) {
            user.addresses.forEach(addr => { if (addr.type === "shipping" && addr._id.toString() !== addressId) addr.isDefaultShipping = false; });
        }
        if (updateData.isDefaultBilling) {
            user.addresses.forEach(addr => { if (addr.type === "billing" && addr._id.toString() !== addressId) addr.isDefaultBilling = false; });
        }

        // Update fields
        Object.assign(address, updateData);

        await user.save();
        res.json(user.addresses);
    } catch (err) {
        console.error("Update Address Error:", err.message);
        if (err.name === "ValidationError") {
            return res.status(400).json({ message: err.message });
        }
        res.status(500).send("Server Error");
    }
};

// @desc    Delete address for logged in user
// @route   DELETE /api/users/addresses/:addressId
// @access  Private
exports.deleteUserAddress = async (req, res) => {
    const userId = req.user.id;
    const { addressId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(addressId)) {
        return res.status(400).json({ message: "Invalid address ID format" });
    }

    try {
        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        const addressIndex = user.addresses.findIndex(addr => addr._id.toString() === addressId);
        if (addressIndex === -1) {
            return res.status(404).json({ message: "Address not found" });
        }

        user.addresses.splice(addressIndex, 1);
        await user.save();

        res.json({ message: "Address deleted successfully" });
    } catch (err) {
        console.error("Delete Address Error:", err.message);
        res.status(500).send("Server Error");
    }
};

// --- Admin User Management ---

// @desc    Get all users (Admin)
// @route   GET /api/admin/users
// @access  Private/Admin
exports.getAllUsersAdmin = async (req, res) => {
    try {
        const features = new APIFeatures(User.find(), req.query)
            .filter() // Filter by role, status, email etc.
            .sort()   // Sort by name, email, registration date etc.
            .paginate()
            .limitFields(); // Select fields if needed

        const users = await features.query.select("-password"); // Exclude passwords

        const countFeatures = new APIFeatures(User.countDocuments(), req.query).filter();
        const totalUsers = await countFeatures.query;

        res.json({
            results: users.length,
            totalUsers,
            totalPages: Math.ceil(totalUsers / (features.queryString.limit || 10)),
            page: features.queryString.page || 1,
            data: users
        });
    } catch (err) {
        console.error("Admin Get All Users Error:", err.message);
        res.status(500).send("Server Error");
    }
};

// @desc    Get single user by ID (Admin)
// @route   GET /api/admin/users/:id
// @access  Private/Admin
exports.getUserByIdAdmin = async (req, res) => {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ message: "Invalid user ID format" });
    }

    try {
        const user = await User.findById(id).select("-password"); // Exclude password

        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        res.json(user);
    } catch (err) {
        console.error("Admin Get User By ID Error:", err.message);
        res.status(500).send("Server Error");
    }
};

// @desc    Update user (Admin)
// @route   PUT /api/admin/users/:id
// @access  Private/Admin
exports.updateUserAdmin = async (req, res) => {
    const { id } = req.params;
    // Admin can update more fields than the user themselves
    const { firstName, lastName, email, phoneNumber, role, status, membership, permissions } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ message: "Invalid user ID format" });
    }

    try {
        const user = await User.findById(id);
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        // Check if email is being changed and if it conflicts
        if (email && email !== user.email) {
            const existingUser = await User.findOne({ email });
            if (existingUser && existingUser._id.toString() !== id) {
                return res.status(400).json({ message: `Another user with email ${email} already exists` });
            }
            user.email = email;
            // Consider setting emailVerified to false if email changes
            // user.emailVerified = false;
        }

        // Update other fields
        user.firstName = firstName || user.firstName;
        user.lastName = lastName || user.lastName;
        user.phoneNumber = phoneNumber || user.phoneNumber;
        user.role = role || user.role;
        user.status = status || user.status;
        user.membership = membership || user.membership;
        user.permissions = permissions || user.permissions;

        // Admin should not update password via this route - use a dedicated reset mechanism

        const updatedUser = await user.save();
        res.json(updatedUser.select("-password")); // Exclude password from response

    } catch (err) {
        console.error("Admin Update User Error:", err.message);
        if (err.name === "ValidationError") {
            return res.status(400).json({ message: err.message });
        }
        if (err.code === 11000) { // Duplicate key error for email
            return res.status(400).json({ message: `Email ${email} is already in use.` });
        }
        res.status(500).send("Server Error");
    }
};

// @desc    Delete user (Admin)
// @route   DELETE /api/admin/users/:id
// @access  Private/Admin
exports.deleteUserAdmin = async (req, res) => {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ message: "Invalid user ID format" });
    }

    try {
        const user = await User.findById(id);
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        // Prevent deleting superadmin or self?
        // if (user.role === 'superadmin' || user._id.toString() === req.user.id) {
        //     return res.status(400).json({ message: "Cannot delete this user account." });
        // }

        // Perform deletion
        // Consider implications: what happens to user's orders, reviews etc.?
        // Option 1: Hard delete (remove user document)
        await user.remove();
        // Option 2: Soft delete (change status to 'deleted' or 'inactive')
        // user.status = 'inactive';
        // await user.save();

        res.json({ message: "User deleted successfully" });

    } catch (err) {
        console.error("Admin Delete User Error:", err.message);
        res.status(500).send("Server Error");
    }
};


// @desc    Set default shipping or billing address for logged in user
// @route   PUT /api/users/addresses/:addressId/default
// @access  Private
exports.setDefaultAddress = async (req, res) => {
    const userId = req.user.id;
    const { addressId } = req.params;
    const { type } = req.body; // "shipping" or "billing"

    if (!mongoose.Types.ObjectId.isValid(addressId)) {
        return res.status(400).json({ message: "Invalid address ID format" });
    }
    if (!type || !["shipping", "billing"].includes(type)) {
        return res.status(400).json({ message: "Invalid address type provided. Must be \"shipping\" or \"billing\"." });
    }

    try {
        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        const address = user.addresses.id(addressId);
        if (!address) {
            return res.status(404).json({ message: "Address not found" });
        }

        // Ensure the address type matches the request type
        if (address.type !== type) {
             return res.status(400).json({ message: `This address is type ${address.type}, cannot set as default ${type}.` });
        }

        // Unset other defaults of the same type
        if (type === "shipping") {
            user.addresses.forEach(addr => { if (addr.type === "shipping") addr.isDefaultShipping = false; });
            address.isDefaultShipping = true;
        } else { // type === "billing"
            user.addresses.forEach(addr => { if (addr.type === "billing") addr.isDefaultBilling = false; });
            address.isDefaultBilling = true;
        }

        await user.save();
        res.json(user.addresses);
    } catch (err) {
        console.error("Set Default Address Error:", err.message);
        if (err.name === "ValidationError") {
            return res.status(400).json({ message: err.message });
        }
        res.status(500).send("Server Error");
    }
};

