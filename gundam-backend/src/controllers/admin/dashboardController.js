const Order = require("../../models/Order");
const User = require("../../models/User");
const Product = require("../../models/Product");
const moment = require("moment"); // Use moment or native Date for date calculations

// @desc    Get dashboard statistics
// @route   GET /api/admin/dashboard/stats
// @access  Private/Admin
exports.getDashboardStats = async (req, res) => {
    try {
        // --- Date Ranges for Stats ---
        const todayStart = moment().startOf("day").toDate();
        const todayEnd = moment().endOf("day").toDate();
        const yesterdayStart = moment().subtract(1, "days").startOf("day").toDate();
        const monthStart = moment().startOf("month").toDate();
        const lastMonthStart = moment().subtract(1, "month").startOf("month").toDate();
        const lastMonthEnd = moment().subtract(1, "month").endOf("month").toDate();

        // --- Aggregations ---
        // 1. Sales Data (using completed/shipped orders for revenue)
        const salesToday = await Order.aggregate([
            { $match: { status: { $in: ["completed", "shipped"] }, createdAt: { $gte: todayStart, $lte: todayEnd } } },
            { $group: { _id: null, totalSales: { $sum: "$totals.grandTotal" }, count: { $sum: 1 } } }
        ]);
        const salesMonth = await Order.aggregate([
            { $match: { status: { $in: ["completed", "shipped"] }, createdAt: { $gte: monthStart } } },
            { $group: { _id: null, totalSales: { $sum: "$totals.grandTotal" }, count: { $sum: 1 } } }
        ]);

        // 2. New Orders
        const newOrdersToday = await Order.countDocuments({ createdAt: { $gte: todayStart, $lte: todayEnd } });
        const pendingOrders = await Order.countDocuments({ status: "pending" });

        // 3. New Customers
        const newCustomersToday = await User.countDocuments({ role: "customer", createdAt: { $gte: todayStart, $lte: todayEnd } });
        const totalCustomers = await User.countDocuments({ role: "customer" });

        // 4. Product Stats
        const totalProducts = await Product.countDocuments({ status: "published" });
        const lowStockProducts = await Product.countDocuments({ status: "published", "stock.status": "low_stock" });
        const outOfStockProducts = await Product.countDocuments({ status: "published", "stock.status": "out_of_stock" });

        // 5. Recent Orders (Limit 5)
        const recentOrders = await Order.find()
            .sort({ createdAt: -1 })
            .limit(5)
            .populate("customer", "firstName lastName email")
            .select("orderId customer status createdAt totals.grandTotal");

        // --- Format Response ---
        const stats = {
            sales: {
                today: salesToday[0]?.totalSales || 0,
                thisMonth: salesMonth[0]?.totalSales || 0,
                todayCount: salesToday[0]?.count || 0,
                thisMonthCount: salesMonth[0]?.count || 0
            },
            orders: {
                newToday: newOrdersToday,
                pending: pendingOrders
            },
            customers: {
                newToday: newCustomersToday,
                total: totalCustomers
            },
            products: {
                totalActive: totalProducts,
                lowStock: lowStockProducts,
                outOfStock: outOfStockProducts
            },
            recentOrders: recentOrders
        };

        res.json(stats);

    } catch (err) {
        console.error("Get Dashboard Stats Error:", err.message);
        res.status(500).send("Server Error");
    }
};

