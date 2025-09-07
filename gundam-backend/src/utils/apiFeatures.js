class APIFeatures {
    constructor(query, queryString) {
        this.query = query; // Mongoose query object (e.g., Product.find())
        this.queryString = queryString; // The query string from Express (req.query)
    }

    filter() {
        // 1A) Basic Filtering (excluding special fields)
        const queryObj = { ...this.queryString };
        const excludedFields = ["page", "sort", "limit", "fields"];
        excludedFields.forEach(el => delete queryObj[el]);

        // 1B) Advanced Filtering (gte, gt, lte, lt)
        let queryStr = JSON.stringify(queryObj);
        queryStr = queryStr.replace(/\b(gte|gt|lte|lt)\b/g, match => `$${match}`);
        // Example: { price: { gte: 50 } } becomes { price: { $gte: 50 } }

        // Handle category filtering specifically if needed (e.g., mapping slugs to IDs)
        // For now, assumes direct filtering like ?categories.grade=objectId
        // Or handle text search separately if passed via filter params

        this.query = this.query.find(JSON.parse(queryStr));

        return this; // Return the object to allow chaining
    }

    sort() {
        if (this.queryString.sort) {
            // Allow sorting by multiple fields: ?sort=price,-averageRating
            const sortBy = this.queryString.sort.split(",").join(" ");
            this.query = this.query.sort(sortBy);
        } else {
            // Default sort if none provided (e.g., by creation date descending)
            this.query = this.query.sort("-createdAt");
        }
        return this;
    }

    limitFields() {
        if (this.queryString.fields) {
            // Select specific fields: ?fields=name,price,description
            const fields = this.queryString.fields.split(",").join(" ");
            this.query = this.query.select(fields);
        } else {
            // Exclude the __v field by default
            this.query = this.query.select("-__v");
        }
        return this;
    }

    paginate() {
        const page = this.queryString.page * 1 || 1; // Convert to number, default 1
        const limit = this.queryString.limit * 1 || 10; // Convert to number, default 10
        const skip = (page - 1) * limit;

        this.page = page; // Store for response metadata
        this.limit = limit; // Store for response metadata

        this.query = this.query.skip(skip).limit(limit);

        // Note: If you need total count without pagination, run a separate countDocuments query before paginate()

        return this;
    }
}

module.exports = APIFeatures;

