import { Router } from "express";

import {
    getProductById,
    createProduct,
    updateProduct,
    deleteProduct
} from "../dao/ProductMongo.js";

import {
    getProducts as getProductsController
} from "../controllers/Products.controller.js";

import { getIO } from "../utils/socketInstance.js";

const router = Router();

const isValidObjectId = (id) => {
    return /^[0-9a-fA-F]{24}$/.test(id);
};

// GET /api/products
router.get("/", getProductsController);

// GET /api/products/:pid
router.get("/:pid", async (req, res) => {
    if (!isValidObjectId(req.params.pid)) {
        return res.status(400).json({
            status: "error",
            message: "ID de producto inválido"
        });
    }

    try {
        const product = await getProductById(req.params.pid);

        if (!product) {
            return res.status(404).json({
                status: "error",
                message: "Producto no encontrado"
            });
        }

        return res.json({
            status: "success",
            payload: product
        });
    } catch (error) {
        return res.status(500).json({
            status: "error",
            message: error.message
        });
    }
});

// POST /api/products
router.post("/", async (req, res) => {
    try {
        const newProduct = await createProduct(req.body);

        getIO().emit("refreshProducts");

        return res.status(201).json({
            status: "success",
            payload: newProduct
        });
    } catch (error) {
        return res.status(500).json({
            status: "error",
            message: error.message
        });
    }
});

// PUT /api/products/:pid
router.put("/:pid", async (req, res) => {
    if (!isValidObjectId(req.params.pid)) {
        return res.status(400).json({
            status: "error",
            message: "ID de producto inválido"
        });
    }

    try {
        const updatedProduct = await updateProduct(
            req.params.pid,
            req.body
        );

        if (!updatedProduct) {
            return res.status(404).json({
                status: "error",
                message: "Producto no encontrado"
            });
        }

        getIO().emit("refreshProducts");

        return res.json({
            status: "success",
            payload: updatedProduct
        });
    } catch (error) {
        return res.status(500).json({
            status: "error",
            message: error.message
        });
    }
});

// DELETE /api/products/:pid
router.delete("/:pid", async (req, res) => {
    if (!isValidObjectId(req.params.pid)) {
        return res.status(400).json({
            status: "error",
            message: "ID de producto inválido"
        });
    }

    try {
        const deletedProduct = await deleteProduct(req.params.pid);

        if (!deletedProduct) {
            return res.status(404).json({
                status: "error",
                message: "Producto no encontrado"
            });
        }

        getIO().emit("refreshProducts");

        return res.json({
            status: "success",
            message: "Producto eliminado correctamente",
            payload: deletedProduct
        });
    } catch (error) {
        return res.status(500).json({
            status: "error",
            message: error.message
        });
    }
});

export default router;