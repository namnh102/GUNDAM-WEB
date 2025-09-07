const Product = require("../models/Product");
const Category = require("../models/Category"); // Needed for category validation/linking
const APIFeatures = require("../utils/apiFeatures");
const mongoose = require("mongoose");

// --- Public Product Routes ---

// @desc    Get all products with filtering, sorting, pagination
// @route   GET /api/products
// @access  Public
exports.getProducts = async (req, res) => {
    try {
        // Basic filtering for published status
        const baseFilter = { status: "published" };

        // Initialize features with base filter
        const features = new APIFeatures(Product.find(baseFilter), req.query)
            .filter() // Apply query filters (e.g., category, price range)
            .sort()   // Apply sorting
            .limitFields() // Select specific fields
            .paginate(); // Apply pagination

        // Execute query
        const products = await features.query.populate("categories.grade categories.series categories.features");

        // Get total count for pagination (applying only filters, not pagination/limits)
        const countFeatures = new APIFeatures(Product.countDocuments(baseFilter), req.query).filter();
        const totalProducts = await countFeatures.query;

        res.json({
            results: products.length,
            totalProducts,
            totalPages: Math.ceil(totalProducts / (features.queryString.limit || 10)), // Adjust default limit if needed
            page: features.queryString.page || 1,
            data: products
        });
    } catch (err) {
        console.error("Get Products Error:", err.message);
        res.status(500).send("Server Error");
    }
};

// @desc    Get single product by ID or Slug
// @route   GET /api/products/:identifier
// @access  Public
exports.getProductByIdentifier = async (req, res) => {
    try {
        const identifier = req.params.identifier;
        let product;

        if (identifier.match(/^[0-9a-fA-F]{24}$/)) {
            product = await Product.findOne({ _id: identifier, status: "published" })
                                     .populate("categories.grade categories.series categories.features");
        } else {
            product = await Product.findOne({ slug: identifier, status: "published" })
                                     .populate("categories.grade categories.series categories.features");
        }

        if (!product) {
            return res.status(404).json({ message: "Product not found or not available" });
        }

        res.json(product);
    } catch (err) {
        console.error("Get Product Error:", err.message);
        res.status(500).send("Server Error");
    }
};

// @desc    Search products by name, description, SKU
// @route   GET /api/products/search
// @access  Public
exports.searchProducts = async (req, res) => {
    const { query } = req.query;
    if (!query) {
        return res.status(400).json({ message: "Search query is required" });
    }

    try {
        // Basic text search (consider using text index for performance)
        const products = await Product.find({
            status: "published",
            $or: [
                { name: { $regex: query, $options: "i" } }, // Case-insensitive regex search
                { description: { $regex: query, $options: "i" } },
                { sku: { $regex: query, $options: "i" } }
            ]
        })
        .limit(20) // Limit search results
        .populate("categories.grade categories.series categories.features");

        res.json(products);
    } catch (err) {
        console.error("Search Products Error:", err.message);
        res.status(500).send("Server Error");
    }
};

// --- Admin Product Management ---

// @desc    Create a new product (Admin)
// @route   POST /api/products (or /api/admin/products)
// @access  Private/Admin
exports.createProduct = async (req, res) => {
    const { 
        name, sku, description, price, salePrice, 
        categories, // { grade: ID, series: ID, features: [ID, ID] }
        stock, // { quantity: Number, status: String, location: String }
        images, // [URL1, URL2]
        specifications, // [{ key: String, value: String }]
        tags, // [String]
        status // published, draft, archived
    } = req.body;

    try {
        // Basic validation (more detailed validation via express-validator in routes)
        if (!name || !sku || !description || !price || !stock || !categories || !categories.grade) {
            return res.status(400).json({ message: "Missing required product fields" });
        }

        // Check if SKU already exists
        const existingProduct = await Product.findOne({ sku });
        if (existingProduct) {
            return res.status(400).json({ message: `Product with SKU ${sku} already exists` });
        }

        // TODO: Validate category IDs exist

        const newProduct = new Product({
            name,
            sku,
            description,
            price,
            salePrice,
            categories,
            stock,
            images,
            specifications,
            tags,
            status: status || "draft" // Default to draft
        });

        const savedProduct = await newProduct.save();
        res.status(201).json(savedProduct);

    } catch (err) {
        console.error("Create Product Error:", err.message);
        if (err.name === "ValidationError") {
            return res.status(400).json({ message: err.message });
        }
        res.status(500).send("Server Error");
    }
};

// @desc    Update a product (Admin)
// @route   PUT /api/products/:id (or /api/admin/products/:id)
// @access  Private/Admin
exports.updateProduct = async (req, res) => {
    const { id } = req.params;
    const updateData = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ message: "Invalid product ID format" });
    }

    try {
        // Check if SKU is being updated and if it conflicts
        if (updateData.sku) {
            const existingProduct = await Product.findOne({ sku: updateData.sku });
            if (existingProduct && existingProduct._id.toString() !== id) {
                return res.status(400).json({ message: `Another product with SKU ${updateData.sku} already exists` });
            }
        }

        // Find and update the product
        // { new: true } returns the updated document
        // { runValidators: true } ensures schema validations are run on update
        const updatedProduct = await Product.findByIdAndUpdate(id, updateData, {
            new: true,
            runValidators: true
        }).populate("categories.grade categories.series categories.features");

        if (!updatedProduct) {
            return res.status(404).json({ message: "Product not found" });
        }

        res.json(updatedProduct);

    } catch (err) {
        console.error("Update Product Error:", err.message);
        if (err.name === "ValidationError") {
            return res.status(400).json({ message: err.message });
        }
        res.status(500).send("Server Error");
    }
};

// @desc    Delete a product (Admin)
// @route   DELETE /api/products/:id (or /api/admin/products/:id)
// @access  Private/Admin
exports.deleteProduct = async (req, res) => {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ message: "Invalid product ID format" });
    }

    try {
        const product = await Product.findById(id);
        if (!product) {
            return res.status(404).json({ message: "Product not found" });
        }

        // Perform deletion (or soft delete by changing status to 'archived')
        // await product.remove(); // Hard delete
        product.status = "archived"; // Soft delete example
        await product.save();

        // res.json({ message: "Product deleted successfully" }); // For hard delete
        res.json({ message: "Product archived successfully" }); // For soft delete

    } catch (err) {
        console.error("Delete Product Error:", err.message);
        res.status(500).send("Server Error");
    }
};

// @desc    Get all products (Admin - including non-published)
// @route   GET /api/admin/products 
// @access  Private/Admin
exports.getAllProductsAdmin = async (req, res) => {
     try {
         // No status filter for admin view
         const features = new APIFeatures(Product.find(), req.query)
             .filter() 
             .sort()
             .limitFields()
             .paginate();
 
         const products = await features.query.populate("categories.grade categories.series categories.features");
 
         const countFeatures = new APIFeatures(Product.countDocuments(), req.query).filter();
         const totalProducts = await countFeatures.query;
 
         res.json({
             results: products.length,
             totalProducts,
             totalPages: Math.ceil(totalProducts / (features.queryString.limit || 10)),
             page: features.queryString.page || 1,
             data: products
         });
     } catch (err) {
         console.error("Admin Get All Products Error:", err.message);
         res.status(500).send("Server Error");
     }
 };

