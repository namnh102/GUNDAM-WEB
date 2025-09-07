const Product = require("../../models/Product");
const { validationResult } = require("express-validator");
const mongoose = require("mongoose");

// @desc    Get inventory overview with filters and pagination
// @route   GET /api/admin/inventory
// @access  Private/Admin
exports.getInventoryOverview = async (req, res) => {
    try {
        const page = parseInt(req.query.page, 10) || 1;
        const limit = parseInt(req.query.limit, 10) || 20;
        const skip = (page - 1) * limit;
        
        // Filter options
        const filter = {};
        
        // Stock status filter
        if (req.query.status && ['in_stock', 'out_of_stock', 'low_stock'].includes(req.query.status)) {
            filter['stock.status'] = req.query.status;
        }
        
        // Category filter
        if (req.query.category && mongoose.Types.ObjectId.isValid(req.query.category)) {
            filter['$or'] = [
                { 'categories.grade': mongoose.Types.ObjectId(req.query.category) },
                { 'categories.series': mongoose.Types.ObjectId(req.query.category) },
                { 'categories.features': mongoose.Types.ObjectId(req.query.category) }
            ];
        }
        
        // Search by name, SKU
        if (req.query.search) {
            filter['$or'] = [
                { name: { $regex: req.query.search, $options: 'i' } },
                { sku: { $regex: req.query.search, $options: 'i' } }
            ];
        }
        
        // Stock threshold filter
        if (req.query.minStock) {
            filter['stock.quantity'] = { $gte: parseInt(req.query.minStock, 10) };
        }
        if (req.query.maxStock) {
            if (!filter['stock.quantity']) filter['stock.quantity'] = {};
            filter['stock.quantity'].$lte = parseInt(req.query.maxStock, 10);
        }
        
        // Sort options
        let sort = { 'stock.lastUpdated': -1 }; // Default sort by last stock update
        if (req.query.sort) {
            switch (req.query.sort) {
                case 'name_asc':
                    sort = { name: 1 };
                    break;
                case 'name_desc':
                    sort = { name: -1 };
                    break;
                case 'stock_asc':
                    sort = { 'stock.quantity': 1 };
                    break;
                case 'stock_desc':
                    sort = { 'stock.quantity': -1 };
                    break;
                case 'sku_asc':
                    sort = { sku: 1 };
                    break;
                case 'updated_asc':
                    sort = { 'stock.lastUpdated': 1 };
                    break;
            }
        }
        
        // Execute query with pagination
        const products = await Product.find(filter)
            .select('name sku images stock categories.grade status')
            .populate('categories.grade', 'name')
            .sort(sort)
            .skip(skip)
            .limit(limit);
            
        // Get total count for pagination
        const total = await Product.countDocuments(filter);
        
        // Get stock statistics
        const stockStats = await Product.aggregate([
            { $group: {
                _id: '$stock.status',
                count: { $sum: 1 },
                totalQuantity: { $sum: '$stock.quantity' }
            }}
        ]);
        
        // Format stock statistics
        const stats = {
            total: total,
            in_stock: 0,
            out_of_stock: 0,
            low_stock: 0,
            totalQuantity: 0
        };
        
        stockStats.forEach(stat => {
            if (stat._id) {
                stats[stat._id] = stat.count;
                stats.totalQuantity += stat.totalQuantity || 0;
            }
        });
        
        res.json({
            products,
            pagination: {
                page,
                limit,
                total,
                pages: Math.ceil(total / limit)
            },
            stats
        });
    } catch (err) {
        console.error("Get Inventory Overview Error:", err.message);
        res.status(500).send("Server Error");
    }
};

// @desc    Update product inventory (stock quantity and reorder point)
// @route   PUT /api/admin/inventory/:productId
// @access  Private/Admin
exports.updateProductInventory = async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
    }
    
    const { productId } = req.params;
    const { quantity, reorderPoint } = req.body;
    
    if (!mongoose.Types.ObjectId.isValid(productId)) {
        return res.status(400).json({ message: "Invalid product ID format" });
    }
    
    try {
        const product = await Product.findById(productId);
        
        if (!product) {
            return res.status(404).json({ message: "Product not found" });
        }
        
        // Update stock fields
        if (quantity !== undefined) {
            product.stock.quantity = quantity;
        }
        
        if (reorderPoint !== undefined) {
            product.stock.reorderPoint = reorderPoint;
        }
        
        // Stock status will be updated by pre-save middleware
        product.stock.lastUpdated = Date.now();
        
        await product.save();
        
        res.json({
            _id: product._id,
            name: product.name,
            sku: product.sku,
            stock: product.stock
        });
    } catch (err) {
        console.error("Update Product Inventory Error:", err.message);
        res.status(500).send("Server Error");
    }
};

// @desc    Bulk update product inventory
// @route   PUT /api/admin/inventory/bulk
// @access  Private/Admin
exports.bulkUpdateInventory = async (req, res) => {
    const { updates } = req.body;
    
    if (!updates || !Array.isArray(updates) || updates.length === 0) {
        return res.status(400).json({ message: "Invalid updates data. Expected array of product updates." });
    }
    
    try {
        const results = {
            success: [],
            failed: []
        };
        
        // Process each update
        for (const update of updates) {
            const { productId, quantity, reorderPoint } = update;
            
            if (!mongoose.Types.ObjectId.isValid(productId)) {
                results.failed.push({
                    productId,
                    error: "Invalid product ID format"
                });
                continue;
            }
            
            try {
                const product = await Product.findById(productId);
                
                if (!product) {
                    results.failed.push({
                        productId,
                        error: "Product not found"
                    });
                    continue;
                }
                
                // Update stock fields
                if (quantity !== undefined) {
                    product.stock.quantity = quantity;
                }
                
                if (reorderPoint !== undefined) {
                    product.stock.reorderPoint = reorderPoint;
                }
                
                product.stock.lastUpdated = Date.now();
                
                await product.save();
                
                results.success.push({
                    productId,
                    name: product.name,
                    sku: product.sku,
                    stock: product.stock
                });
            } catch (err) {
                results.failed.push({
                    productId,
                    error: err.message
                });
            }
        }
        
        res.json({
            totalProcessed: updates.length,
            successCount: results.success.length,
            failedCount: results.failed.length,
            results
        });
    } catch (err) {
        console.error("Bulk Update Inventory Error:", err.message);
        res.status(500).send("Server Error");
    }
};

// @desc    Get low stock products
// @route   GET /api/admin/inventory/low-stock
// @access  Private/Admin
exports.getLowStockProducts = async (req, res) => {
    try {
        const products = await Product.find({ 'stock.status': 'low_stock' })
            .select('name sku images stock categories.grade')
            .populate('categories.grade', 'name')
            .sort({ 'stock.quantity': 1 });
            
        res.json(products);
    } catch (err) {
        console.error("Get Low Stock Products Error:", err.message);
        res.status(500).send("Server Error");
    }
};

// @desc    Get inventory history for a product
// @route   GET /api/admin/inventory/:productId/history
// @access  Private/Admin
exports.getProductInventoryHistory = async (req, res) => {
    const { productId } = req.params;
    
    if (!mongoose.Types.ObjectId.isValid(productId)) {
        return res.status(400).json({ message: "Invalid product ID format" });
    }
    
    try {
        // Note: This is a placeholder. In a real implementation, you would have
        // a separate InventoryHistory model to track all inventory changes.
        // For now, we'll return a simulated history.
        
        const product = await Product.findById(productId).select('name sku stock');
        
        if (!product) {
            return res.status(404).json({ message: "Product not found" });
        }
        
        // Simulated history data
        const history = [
            {
                date: new Date(product.stock.lastUpdated),
                quantity: product.stock.quantity,
                type: "update",
                user: req.user.id
            }
        ];
        
        res.json({
            product: {
                _id: product._id,
                name: product.name,
                sku: product.sku,
                currentStock: product.stock.quantity
            },
            history
        });
    } catch (err) {
        console.error("Get Product Inventory History Error:", err.message);
        res.status(500).send("Server Error");
    }
};
