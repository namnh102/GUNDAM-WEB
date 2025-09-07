const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors"); // Keep this require
const connectDB = require("./src/config/db");
const errorHandler = require("./src/middleware/errorHandler");
const securityMiddleware = require("./src/middleware/securityMiddleware");
// const corsOptions = require("./src/config/corsConfig"); // Commented out

// Load environment variables
dotenv.config();

// Connect to database
connectDB();

// Initialize Express
const app = express();

// Apply CORS middleware FIRST with simplified config
// Allows requests specifically from the frontend origin observed in the error logs
app.use(cors({ origin: 'http://127.0.0.1:5500', credentials: true })); // Added simplified CORS

// Other Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
// app.use(cors(corsOptions)); // Commented out original CORS usage

// Apply security middleware
securityMiddleware(app); // Keep this

// Routes
app.use("/api/auth", require("./src/routes/authRoutes"));
app.use("/api/users", require("./src/routes/userRoutes"));
app.use("/api/products", require("./src/routes/productRoutes"));
app.use("/api/categories", require("./src/routes/categoryRoutes"));
app.use("/api/cart", require("./src/routes/cartRoutes"));
app.use("/api/wishlist", require("./src/routes/wishlistRoutes"));
app.use("/api/orders", require("./src/routes/orderRoutes"));
app.use("/api/contact", require("./src/routes/contactRoutes"));
app.use("/api/reviews", require("./src/routes/reviewRoutes"));
app.use("/api/admin", require("./src/routes/adminRoutes"));

// New routes for admin features
app.use("/api/settings", require("./src/routes/settingsRoutes"));
app.use("/api/admin/inventory", require("./src/routes/inventoryRoutes"));
app.use("/api/admin/reports", require("./src/routes/reportsRoutes"));

// Error handler middleware
app.use(errorHandler);

// Root route
app.get("/", (req, res) => {
  res.send("API is running...");
});

// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running in ${process.env.NODE_ENV} mode on port ${PORT}`);
});

