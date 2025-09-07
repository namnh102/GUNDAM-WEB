const Order = require("../../models/Order");
const Product = require("../../models/Product");
const User = require("../../models/User");
const mongoose = require("mongoose");
const moment = require("moment");

// @desc    Get sales report with filters and date range
// @route   GET /api/admin/reports/sales
// @access  Private/Admin
exports.getSalesReport = async (req, res) => {
    try {
        // Date range filters
        const endDate = req.query.endDate ? new Date(req.query.endDate) : new Date();
        // Default to 30 days ago if no start date provided
        const startDate = req.query.startDate 
            ? new Date(req.query.startDate) 
            : new Date(endDate.getTime() - 30 * 24 * 60 * 60 * 1000);
            
        // Ensure end date is at the end of the day
        endDate.setHours(23, 59, 59, 999);
        
        // Base filter for completed orders within date range
        const filter = {
            createdAt: { $gte: startDate, $lte: endDate },
            status: { $in: ["completed", "shipped", "delivered"] }
        };
        
        // Daily sales aggregation
        const dailySales = await Order.aggregate([
            { $match: filter },
            {
                $group: {
                    _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
                    totalSales: { $sum: "$totalAmount" },
                    orderCount: { $sum: 1 }
                }
            },
            { $sort: { _id: 1 } }
        ]);
        
        // Fill in missing dates with zero values
        const salesByDay = [];
        const currentDate = new Date(startDate);
        
        while (currentDate <= endDate) {
            const dateStr = moment(currentDate).format("YYYY-MM-DD");
            const existingData = dailySales.find(item => item._id === dateStr);
            
            salesByDay.push({
                date: dateStr,
                totalSales: existingData ? existingData.totalSales : 0,
                orderCount: existingData ? existingData.orderCount : 0
            });
            
            currentDate.setDate(currentDate.getDate() + 1);
        }
        
        // Overall summary
        const summary = await Order.aggregate([
            { $match: filter },
            {
                $group: {
                    _id: null,
                    totalRevenue: { $sum: "$totalAmount" },
                    totalOrders: { $sum: 1 },
                    averageOrderValue: { $avg: "$totalAmount" }
                }
            }
        ]);
        
        // Top selling products
        const topProducts = await Order.aggregate([
            { $match: filter },
            { $unwind: "$items" },
            {
                $group: {
                    _id: "$items.product",
                    totalQuantity: { $sum: "$items.quantity" },
                    totalRevenue: { $sum: { $multiply: ["$items.price", "$items.quantity"] } }
                }
            },
            { $sort: { totalQuantity: -1 } },
            { $limit: 10 },
            {
                $lookup: {
                    from: "products",
                    localField: "_id",
                    foreignField: "_id",
                    as: "productDetails"
                }
            },
            {
                $project: {
                    _id: 1,
                    totalQuantity: 1,
                    totalRevenue: 1,
                    name: { $arrayElemAt: ["$productDetails.name", 0] },
                    sku: { $arrayElemAt: ["$productDetails.sku", 0] }
                }
            }
        ]);
        
        // Sales by category
        const salesByCategory = await Order.aggregate([
            { $match: filter },
            { $unwind: "$items" },
            {
                $lookup: {
                    from: "products",
                    localField: "items.product",
                    foreignField: "_id",
                    as: "productDetails"
                }
            },
            { $unwind: "$productDetails" },
            {
                $lookup: {
                    from: "categories",
                    localField: "productDetails.categories.grade",
                    foreignField: "_id",
                    as: "categoryDetails"
                }
            },
            {
                $group: {
                    _id: {
                        categoryId: { $arrayElemAt: ["$categoryDetails._id", 0] },
                        categoryName: { $arrayElemAt: ["$categoryDetails.name", 0] }
                    },
                    totalRevenue: { $sum: { $multiply: ["$items.price", "$items.quantity"] } },
                    totalQuantity: { $sum: "$items.quantity" }
                }
            },
            {
                $project: {
                    _id: 0,
                    categoryId: "$_id.categoryId",
                    categoryName: "$_id.categoryName",
                    totalRevenue: 1,
                    totalQuantity: 1
                }
            },
            { $sort: { totalRevenue: -1 } }
        ]);
        
        res.json({
            dateRange: {
                startDate: startDate.toISOString().split('T')[0],
                endDate: endDate.toISOString().split('T')[0]
            },
            summary: summary.length > 0 ? {
                totalRevenue: summary[0].totalRevenue,
                totalOrders: summary[0].totalOrders,
                averageOrderValue: summary[0].averageOrderValue
            } : {
                totalRevenue: 0,
                totalOrders: 0,
                averageOrderValue: 0
            },
            salesByDay,
            topProducts,
            salesByCategory
        });
    } catch (err) {
        console.error("Get Sales Report Error:", err.message);
        res.status(500).send("Server Error");
    }
};

// @desc    Get customer report with insights
// @route   GET /api/admin/reports/customers
// @access  Private/Admin
exports.getCustomerReport = async (req, res) => {
    try {
        // Date range filters (default to last 90 days)
        const endDate = req.query.endDate ? new Date(req.query.endDate) : new Date();
        const startDate = req.query.startDate 
            ? new Date(req.query.startDate) 
            : new Date(endDate.getTime() - 90 * 24 * 60 * 60 * 1000);
            
        // Ensure end date is at the end of the day
        endDate.setHours(23, 59, 59, 999);
        
        // New customers in period
        const newCustomers = await User.countDocuments({
            role: "user",
            createdAt: { $gte: startDate, $lte: endDate }
        });
        
        // Total customers
        const totalCustomers = await User.countDocuments({ role: "user" });
        
        // Customer with orders in period
        const customersWithOrders = await Order.aggregate([
            { 
                $match: { 
                    createdAt: { $gte: startDate, $lte: endDate }
                }
            },
            {
                $group: {
                    _id: "$customer"
                }
            },
            {
                $count: "count"
            }
        ]);
        
        // Top customers by order value
        const topCustomers = await Order.aggregate([
            { 
                $match: { 
                    createdAt: { $gte: startDate, $lte: endDate }
                }
            },
            {
                $group: {
                    _id: "$customer",
                    totalSpent: { $sum: "$totalAmount" },
                    orderCount: { $sum: 1 }
                }
            },
            { $sort: { totalSpent: -1 } },
            { $limit: 10 },
            {
                $lookup: {
                    from: "users",
                    localField: "_id",
                    foreignField: "_id",
                    as: "customerDetails"
                }
            },
            {
                $project: {
                    _id: 1,
                    totalSpent: 1,
                    orderCount: 1,
                    firstName: { $arrayElemAt: ["$customerDetails.firstName", 0] },
                    lastName: { $arrayElemAt: ["$customerDetails.lastName", 0] },
                    email: { $arrayElemAt: ["$customerDetails.email", 0] }
                }
            }
        ]);
        
        // Customer retention (returning customers)
        const returningCustomers = await Order.aggregate([
            { 
                $match: { 
                    createdAt: { $gte: startDate, $lte: endDate }
                }
            },
            {
                $group: {
                    _id: "$customer",
                    orderCount: { $sum: 1 }
                }
            },
            {
                $match: {
                    orderCount: { $gt: 1 }
                }
            },
            {
                $count: "count"
            }
        ]);
        
        res.json({
            dateRange: {
                startDate: startDate.toISOString().split('T')[0],
                endDate: endDate.toISOString().split('T')[0]
            },
            summary: {
                totalCustomers,
                newCustomers,
                activeCustomers: customersWithOrders.length > 0 ? customersWithOrders[0].count : 0,
                returningCustomers: returningCustomers.length > 0 ? returningCustomers[0].count : 0
            },
            topCustomers
        });
    } catch (err) {
        console.error("Get Customer Report Error:", err.message);
        res.status(500).send("Server Error");
    }
};

// @desc    Get inventory report with insights
// @route   GET /api/admin/reports/inventory
// @access  Private/Admin
exports.getInventoryReport = async (req, res) => {
    try {
        // Stock status summary
        const stockSummary = await Product.aggregate([
            {
                $group: {
                    _id: "$stock.status",
                    count: { $sum: 1 },
                    totalValue: { $sum: { $multiply: ["$price", "$stock.quantity"] } }
                }
            }
        ]);
        
        // Format stock summary
        const summary = {
            in_stock: { count: 0, value: 0 },
            low_stock: { count: 0, value: 0 },
            out_of_stock: { count: 0, value: 0 }
        };
        
        stockSummary.forEach(item => {
            if (item._id && summary[item._id]) {
                summary[item._id] = {
                    count: item.count,
                    value: item.totalValue || 0
                };
            }
        });
        
        // Total inventory value
        const totalValue = Object.values(summary).reduce((acc, curr) => acc + curr.value, 0);
        
        // Low stock products
        const lowStockProducts = await Product.find({ 'stock.status': 'low_stock' })
            .select('name sku price stock.quantity stock.reorderPoint')
            .sort({ 'stock.quantity': 1 })
            .limit(10);
            
        // Top value products in inventory
        const topValueProducts = await Product.aggregate([
            {
                $project: {
                    name: 1,
                    sku: 1,
                    inventoryValue: { $multiply: ["$price", "$stock.quantity"] },
                    price: 1,
                    quantity: "$stock.quantity"
                }
            },
            { $sort: { inventoryValue: -1 } },
            { $limit: 10 }
        ]);
        
        // Category breakdown
        const categoryBreakdown = await Product.aggregate([
            {
                $lookup: {
                    from: "categories",
                    localField: "categories.grade",
                    foreignField: "_id",
                    as: "categoryDetails"
                }
            },
            {
                $group: {
                    _id: {
                        categoryId: { $arrayElemAt: ["$categoryDetails._id", 0] },
                        categoryName: { $arrayElemAt: ["$categoryDetails.name", 0] }
                    },
                    productCount: { $sum: 1 },
                    totalQuantity: { $sum: "$stock.quantity" },
                    totalValue: { $sum: { $multiply: ["$price", "$stock.quantity"] } }
                }
            },
            {
                $project: {
                    _id: 0,
                    categoryId: "$_id.categoryId",
                    categoryName: "$_id.categoryName",
                    productCount: 1,
                    totalQuantity: 1,
                    totalValue: 1
                }
            },
            { $sort: { totalValue: -1 } }
        ]);
        
        res.json({
            summary: {
                totalProducts: await Product.countDocuments(),
                totalValue,
                stockStatus: summary
            },
            lowStockProducts,
            topValueProducts,
            categoryBreakdown
        });
    } catch (err) {
        console.error("Get Inventory Report Error:", err.message);
        res.status(500).send("Server Error");
    }
};
