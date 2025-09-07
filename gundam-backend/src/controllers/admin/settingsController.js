const Setting = require("../../models/Setting");
const { validationResult } = require("express-validator");

// @desc    Get all settings (grouped)
// @route   GET /api/admin/settings
// @access  Private/Admin
exports.getAllSettings = async (req, res) => {
    try {
        const settings = await Setting.find().sort({ group: 1, key: 1 });
        
        // Group settings by their group property
        const groupedSettings = settings.reduce((acc, setting) => {
            if (!acc[setting.group]) {
                acc[setting.group] = [];
            }
            acc[setting.group].push(setting);
            return acc;
        }, {});
        
        res.json(groupedSettings);
    } catch (err) {
        console.error("Get All Settings Error:", err.message);
        res.status(500).send("Server Error");
    }
};

// @desc    Get a specific setting by key
// @route   GET /api/admin/settings/:key
// @access  Private/Admin
exports.getSettingByKey = async (req, res) => {
    const { key } = req.params;
    
    try {
        const setting = await Setting.findOne({ key });
        
        if (!setting) {
            return res.status(404).json({ message: `Setting with key '${key}' not found` });
        }
        
        res.json(setting);
    } catch (err) {
        console.error("Get Setting By Key Error:", err.message);
        res.status(500).send("Server Error");
    }
};

// @desc    Create a new setting
// @route   POST /api/admin/settings
// @access  Private/Admin
exports.createSetting = async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
    }
    
    const { key, value, group, description, isPublic } = req.body;
    
    try {
        // Check if setting with this key already exists
        const existingSetting = await Setting.findOne({ key });
        if (existingSetting) {
            return res.status(400).json({ message: `Setting with key '${key}' already exists` });
        }
        
        const setting = new Setting({
            key,
            value,
            group,
            description,
            isPublic,
            lastUpdatedBy: req.user.id
        });
        
        await setting.save();
        
        res.status(201).json(setting);
    } catch (err) {
        console.error("Create Setting Error:", err.message);
        res.status(500).send("Server Error");
    }
};

// @desc    Update a setting
// @route   PUT /api/admin/settings/:key
// @access  Private/Admin
exports.updateSetting = async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
    }
    
    const { key } = req.params;
    const { value, group, description, isPublic } = req.body;
    
    try {
        let setting = await Setting.findOne({ key });
        
        if (!setting) {
            return res.status(404).json({ message: `Setting with key '${key}' not found` });
        }
        
        // Update fields
        if (value !== undefined) setting.value = value;
        if (group !== undefined) setting.group = group;
        if (description !== undefined) setting.description = description;
        if (isPublic !== undefined) setting.isPublic = isPublic;
        
        setting.lastUpdatedBy = req.user.id;
        
        await setting.save();
        
        res.json(setting);
    } catch (err) {
        console.error("Update Setting Error:", err.message);
        res.status(500).send("Server Error");
    }
};

// @desc    Delete a setting
// @route   DELETE /api/admin/settings/:key
// @access  Private/Admin
exports.deleteSetting = async (req, res) => {
    const { key } = req.params;
    
    try {
        const setting = await Setting.findOne({ key });
        
        if (!setting) {
            return res.status(404).json({ message: `Setting with key '${key}' not found` });
        }
        
        await setting.deleteOne();
        
        res.json({ message: `Setting '${key}' deleted successfully` });
    } catch (err) {
        console.error("Delete Setting Error:", err.message);
        res.status(500).send("Server Error");
    }
};

// @desc    Get public settings (for frontend use)
// @route   GET /api/settings/public
// @access  Public
exports.getPublicSettings = async (req, res) => {
    try {
        const publicSettings = await Setting.find({ isPublic: true });
        
        // Convert to key-value object for easier consumption
        const settingsObject = publicSettings.reduce((acc, setting) => {
            acc[setting.key] = setting.value;
            return acc;
        }, {});
        
        res.json(settingsObject);
    } catch (err) {
        console.error("Get Public Settings Error:", err.message);
        res.status(500).send("Server Error");
    }
};
