const Category = require("../models/Category");
const Product = require("../models/Product"); // Needed for potential product count updates
const APIFeatures = require("../utils/apiFeatures");
const mongoose = require("mongoose");

// @desc    Get all categories (optionally filtered by type or parent)
// @route   GET /api/categories
// @access  Public
exports.getCategories = async (req, res) => {
    try {
        const filter = { status: "active" };
        if (req.query.type) {
            filter.type = req.query.type; // e.g., ?type=grade
        }
        if (req.query.parent) {
            // Can filter by parent ID or parent slug
            if (req.query.parent.match(/^[0-9a-fA-F]{24}$/)) {
                filter.parent = req.query.parent;
            } else {
                // Find parent category by slug first
                const parentCat = await Category.findOne({ slug: req.query.parent, status: "active" });
                if (parentCat) {
                    filter.parent = parentCat._id;
                } else {
                    // If parent slug not found, return empty array as no children exist
                    return res.json([]); 
                }
            }
        } else if (req.query.topLevelOnly === "true") {
            // Option to get only top-level categories (no parent)
            filter.parent = null;
        }

        const categories = await Category.find(filter).sort("name");
        res.json(categories);
    } catch (err) {
        console.error("Get Categories Error:", err.message);
        res.status(500).send("Server Error");
    }
};

// @desc    Get single category by ID or Slug
// @route   GET /api/categories/:identifier
// @access  Public
exports.getCategoryByIdentifier = async (req, res) => {
    try {
        const identifier = req.params.identifier;
        let category;

        if (identifier.match(/^[0-9a-fA-F]{24}$/)) {
            category = await Category.findOne({ _id: identifier, status: "active" });
        } else {
            category = await Category.findOne({ slug: identifier, status: "active" });
        }

        if (!category) {
            return res.status(404).json({ message: "Category not found or not active" });
        }

        res.json(category);
    } catch (err) {
        console.error("Get Category Error:", err.message);
        res.status(500).send("Server Error");
    }
};

// --- Admin Category Management ---

// @desc    Get all categories (Admin - including inactive)
// @route   GET /api/admin/categories 
// @access  Private/Admin
exports.getAllCategoriesAdmin = async (req, res) => {
     try {
         // No status filter for admin view
         const features = new APIFeatures(Category.find(), req.query)
             .filter() // Filter by type, parent etc.
             .sort()   // Sort by name, type etc.
             .paginate()
             .limitFields(); // Select fields if needed
 
         const categories = await features.query.populate("parent", "name slug"); // Populate parent details
 
         const countFeatures = new APIFeatures(Category.countDocuments(), req.query).filter();
         const totalCategories = await countFeatures.query;
 
         res.json({
             results: categories.length,
             totalCategories,
             totalPages: Math.ceil(totalCategories / (features.queryString.limit || 10)),
             page: features.queryString.page || 1,
             data: categories
         });
     } catch (err) {
         console.error("Admin Get All Categories Error:", err.message);
         res.status(500).send("Server Error");
     }
 };

// @desc    Create a new category
// @route   POST /api/admin/categories
// @access  Private/Admin
exports.createCategory = async (req, res) => {
    const { name, slug, description, image, type, parent, status } = req.body;

    try {
        // Check if category already exists (by name or slug)
        let existingCategory = await Category.findOne({ $or: [{ name }, { slug }] });
        if (existingCategory) {
            return res.status(400).json({ message: "Category with this name or slug already exists" });
        }

        const newCategory = new Category({
            name,
            slug,
            description,
            image,
            type,
            parent: parent || null,
            status: status || "active"
        });

        const savedCategory = await newCategory.save();
        res.status(201).json(savedCategory);

    } catch (err) {
        console.error("Create Category Error:", err.message);
        if (err.name === "ValidationError") {
            return res.status(400).json({ message: err.message });
        }
        res.status(500).send("Server Error");
    }
};

// @desc    Update a category
// @route   PUT /api/admin/categories/:id
// @access  Private/Admin
exports.updateCategory = async (req, res) => {
    const { id } = req.params;
    const { name, slug, description, image, type, parent, status } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ message: "Invalid category ID format" });
    }

    try {
        let category = await Category.findById(id);
        if (!category) {
            return res.status(404).json({ message: "Category not found" });
        }

        // Check for potential slug conflicts if slug is being changed
        if (slug && slug !== category.slug) {
            const existing = await Category.findOne({ slug: slug });
            if (existing && existing._id.toString() !== id) {
                return res.status(400).json({ message: "Another category with this slug already exists" });
            }
        }
        // Check for potential name conflicts if name is being changed
        if (name && name !== category.name) {
             const existing = await Category.findOne({ name: name });
             if (existing && existing._id.toString() !== id) {
                 return res.status(400).json({ message: "Another category with this name already exists" });
             }
         }

        // Update fields
        category.name = name || category.name;
        category.slug = slug || category.slug;
        category.description = description !== undefined ? description : category.description;
        category.image = image !== undefined ? image : category.image;
        category.type = type || category.type;
        category.parent = parent !== undefined ? (parent || null) : category.parent;
        category.status = status || category.status;

        const updatedCategory = await category.save();
        res.json(updatedCategory);

    } catch (err) {
        console.error("Update Category Error:", err.message);
        if (err.name === "ValidationError") {
            return res.status(400).json({ message: err.message });
        }
        res.status(500).send("Server Error");
    }
};

// @desc    Delete a category
// @route   DELETE /api/admin/categories/:id
// @access  Private/Admin
exports.deleteCategory = async (req, res) => {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ message: "Invalid category ID format" });
    }

    try {
        const category = await Category.findById(id);
        if (!category) {
            return res.status(404).json({ message: "Category not found" });
        }

        // **Important Consideration:** What happens to products using this category?
        // Option 1: Prevent deletion if products are assigned.
        // Option 2: Set products' category field to null (or a default).
        // Option 3: Allow deletion (simplest, but leaves orphaned data potentially).
        // Let's implement Option 1 for safety.

        const productCount = await Product.countDocuments({ 
            $or: [
                { "categories.grade": id }, 
                { "categories.series": id }, 
                { "categories.features": id }
            ]
         });

        if (productCount > 0) {
            return res.status(400).json({ message: `Cannot delete category. ${productCount} products are assigned to it.` });
        }
        
        // Also check if it's a parent to other categories
        const childCount = await Category.countDocuments({ parent: id });
        if (childCount > 0) {
             return res.status(400).json({ message: `Cannot delete category. It is a parent to ${childCount} other categories.` });
        }

        await category.remove(); // Use remove() instead of deleteOne() to trigger potential middleware
        res.json({ message: "Category deleted successfully" });

    } catch (err) {
        console.error("Delete Category Error:", err.message);
        res.status(500).send("Server Error");
    }
};

