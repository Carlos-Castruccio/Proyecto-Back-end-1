import  Cart  from "../models/cart.model.js";

export const createCart = async () => {
    const cart = new Cart({ products: [] });
    return await cart.save();
};

export const getCartById = async (cid) => {

    return await Cart.findById(cid)
        .populate("products.product")
        .lean();

};

export const addProductToCart = async (cid, pid) => {
    const cart = await Cart.findById(cid);
    if (!cart) return null;

    const existingProduct = cart.products.find(p => p.product.toString() === pid);
    if (existingProduct) {
        existingProduct.quantity += 1;
    } else {
        cart.products.push({ product: pid, quantity: 1 });
    }

    return await cart.save();
};

export const deleteProductFromCart = async (cid, pid) => {
    const cart = await Cart.findById(cid);
    if (!cart) return null;

    cart.products = cart.products.filter(p => p.product.toString() !== pid);
    return await cart.save();
};

export const updateCartProducts = async (cid, products) => {
    const cart = await Cart.findById(cid);
    if (!cart) return null;

    cart.products = products;
    return await cart.save();
};

export const updateProductQuantity = async (cid, pid, quantity) => {
    const cart = await Cart.findById(cid);
    if (!cart) return null;

    const product = cart.products.find(p => p.product.toString() === pid);
    if (!product) return null;

    product.quantity = quantity;
    return await cart.save();
};

export const emptyCart = async (cid) => {
    const cart = await Cart.findById(cid);
    if (!cart) return null;

    cart.products = [];
    return await cart.save();
};
