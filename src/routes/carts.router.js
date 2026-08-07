import { Router } from "express";

import {
    createCart,
    getCartById,
    addProductToCart,
    deleteProductFromCart,
    updateCartProducts,
    updateProductQuantity,
    emptyCart
} from "../dao/CartMongo.js";

import {
    getProductById
} from "../dao/ProductMongo.js";

const router = Router();

const isValidObjectId = (id) => {
    return /^[0-9a-fA-F]{24}$/.test(id);
};

const getCartProductId = (item) => {
    if (!item.product) {
        return null;
    }

    if (item.product._id) {
        return item.product._id.toString();
    }

    return item.product.toString();
};

const cartContainsProduct = (cart, productId) => {
    return cart.products.some(
        (item) => getCartProductId(item) === productId
    );
};

// POST /api/carts
router.post("/", async (req, res) => {
    try {
        const newCart = await createCart();

        return res.status(201).json({
            status: "success",
            payload: newCart
        });
    } catch (error) {
        return res.status(500).json({
            status: "error",
            message: error.message
        });
    }
});

// GET /api/carts/:cid
router.get("/:cid", async (req, res) => {
    const { cid } = req.params;

    if (!isValidObjectId(cid)) {
        return res.status(400).json({
            status: "error",
            message: "ID de carrito inválido"
        });
    }

    try {
        const cart = await getCartById(cid);

        if (!cart) {
            return res.status(404).json({
                status: "error",
                message: "Carrito no encontrado"
            });
        }

        return res.json({
            status: "success",
            payload: cart
        });
    } catch (error) {
        return res.status(500).json({
            status: "error",
            message: error.message
        });
    }
});

// POST /api/carts/:cid/products/:pid
router.post("/:cid/products/:pid", async (req, res) => {
    const { cid, pid } = req.params;

    if (!isValidObjectId(cid) || !isValidObjectId(pid)) {
        return res.status(400).json({
            status: "error",
            message: "ID inválido de carrito o producto"
        });
    }

    try {
        const cart = await getCartById(cid);

        if (!cart) {
            return res.status(404).json({
                status: "error",
                message: "Carrito no encontrado"
            });
        }

        const product = await getProductById(pid);

        if (!product) {
            return res.status(404).json({
                status: "error",
                message: "Producto no encontrado"
            });
        }

        const updatedCart = await addProductToCart(cid, pid);

        return res.json({
            status: "success",
            payload: updatedCart
        });
    } catch (error) {
        return res.status(500).json({
            status: "error",
            message: error.message
        });
    }
});

// DELETE /api/carts/:cid/products/:pid
router.delete("/:cid/products/:pid", async (req, res) => {
    const { cid, pid } = req.params;

    if (!isValidObjectId(cid) || !isValidObjectId(pid)) {
        return res.status(400).json({
            status: "error",
            message: "ID inválido de carrito o producto"
        });
    }

    try {
        const cart = await getCartById(cid);

        if (!cart) {
            return res.status(404).json({
                status: "error",
                message: "Carrito no encontrado"
            });
        }

        if (!cartContainsProduct(cart, pid)) {
            return res.status(404).json({
                status: "error",
                message: "El producto no se encuentra en el carrito"
            });
        }

        const updatedCart = await deleteProductFromCart(
            cid,
            pid
        );

        return res.json({
            status: "success",
            payload: updatedCart
        });
    } catch (error) {
        return res.status(500).json({
            status: "error",
            message: error.message
        });
    }
});

// PUT /api/carts/:cid
router.put("/:cid", async (req, res) => {
    const { cid } = req.params;
    const { products } = req.body;

    if (!isValidObjectId(cid)) {
        return res.status(400).json({
            status: "error",
            message: "ID de carrito inválido"
        });
    }

    if (!Array.isArray(products)) {
        return res.status(400).json({
            status: "error",
            message: "El campo products debe ser un arreglo"
        });
    }

    const invalidItem = products.find((item) => {
        return (
            !item ||
            !isValidObjectId(item.product) ||
            !Number.isInteger(item.quantity) ||
            item.quantity < 1
        );
    });

    if (invalidItem) {
        return res.status(400).json({
            status: "error",
            message:
                "Cada producto debe incluir un ID válido y una cantidad entera mayor que 0"
        });
    }

    try {
        const cart = await getCartById(cid);

        if (!cart) {
            return res.status(404).json({
                status: "error",
                message: "Carrito no encontrado"
            });
        }

        const productResults = await Promise.all(
            products.map((item) =>
                getProductById(item.product)
            )
        );

        if (productResults.some((product) => !product)) {
            return res.status(404).json({
                status: "error",
                message:
                    "Uno o más productos enviados no existen"
            });
        }

        const updatedCart = await updateCartProducts(
            cid,
            products
        );

        return res.json({
            status: "success",
            payload: updatedCart
        });
    } catch (error) {
        return res.status(500).json({
            status: "error",
            message: error.message
        });
    }
});

// PUT /api/carts/:cid/products/:pid
router.put("/:cid/products/:pid", async (req, res) => {
    const { cid, pid } = req.params;
    const quantity = Number(req.body.quantity);

    if (!isValidObjectId(cid) || !isValidObjectId(pid)) {
        return res.status(400).json({
            status: "error",
            message: "ID inválido de carrito o producto"
        });
    }

    if (!Number.isInteger(quantity) || quantity < 1) {
        return res.status(400).json({
            status: "error",
            message:
                "La cantidad debe ser un número entero mayor que 0"
        });
    }

    try {
        const cart = await getCartById(cid);

        if (!cart) {
            return res.status(404).json({
                status: "error",
                message: "Carrito no encontrado"
            });
        }

        if (!cartContainsProduct(cart, pid)) {
            return res.status(404).json({
                status: "error",
                message: "El producto no se encuentra en el carrito"
            });
        }

        const updatedCart = await updateProductQuantity(
            cid,
            pid,
            quantity
        );

        return res.json({
            status: "success",
            payload: updatedCart
        });
    } catch (error) {
        return res.status(500).json({
            status: "error",
            message: error.message
        });
    }
});

// DELETE /api/carts/:cid
router.delete("/:cid", async (req, res) => {
    const { cid } = req.params;

    if (!isValidObjectId(cid)) {
        return res.status(400).json({
            status: "error",
            message: "ID de carrito inválido"
        });
    }

    try {
        const cart = await getCartById(cid);

        if (!cart) {
            return res.status(404).json({
                status: "error",
                message: "Carrito no encontrado"
            });
        }

        const updatedCart = await emptyCart(cid);

        return res.json({
            status: "success",
            message: "Carrito vaciado correctamente",
            payload: updatedCart
        });
    } catch (error) {
        return res.status(500).json({
            status: "error",
            message: error.message
        });
    }
});

export default router;
