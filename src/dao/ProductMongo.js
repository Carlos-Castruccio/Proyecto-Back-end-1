import { Product } from "../models/product.model.js";

export const getProducts = async (filter = {}, options = {}) => {
    const {
        page = 1,
        limit = 10,
        sort
    } = options;

    const skip = (page - 1) * limit;

    let query = Product.find(filter);

    if (sort === "asc") {
        query = query.sort({ price: 1 });
    }

    if (sort === "desc") {
        query = query.sort({ price: -1 });
    }

    query = query
        .skip(skip)
        .limit(limit)
        .lean();

    const products = await query;

    const totalProducts = await Product.countDocuments(filter);

    const totalPages = Math.ceil(totalProducts / limit);

    return {
        products,
        totalProducts,
        totalPages,
        page,
        hasPrevPage: page > 1,
        hasNextPage: page < totalPages,
        prevPage: page > 1 ? page - 1 : null,
        nextPage: page < totalPages ? page + 1 : null
    };
};

export const getProductById = async (id) => {
    return await Product.findById(id).lean();
};

export const createProduct = async (data) => {
    const product = new Product(data);

    return await product.save();
};

export const updateProduct = async (id, data) => {
    delete data._id;

    return await Product.findByIdAndUpdate(
        id,
        data,
        {
            new: true,
            runValidators: true
        }
    );
};

export const deleteProduct = async (id) => {
    return await Product.findByIdAndDelete(id);
};