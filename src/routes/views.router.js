import { Router } from "express";
import { getProducts, getProductById } from "../dao/ProductMongo.js";
import { getCartById } from "../dao/CartMongo.js";

const router = Router();

// ======================================
// Vista listado de productos
// ======================================

router.get("/products", async (req, res) => {

    try {

        const page = Number(req.query.page) || 1;

        const {
            products,
            totalPages,
            hasPrevPage,
            hasNextPage,
            prevPage,
            nextPage
        } = await getProducts(
            {},
            {
                page,
                limit: 10
            }
        );

        res.render("products", {
            products,
            page,
            totalPages,
            hasPrevPage,
            hasNextPage,
            prevPage,
            nextPage
        });

    } catch (error) {

        res.status(500).send("Error al cargar los productos");

    }

});

// ======================================
// Vista detalle de producto
// ======================================

router.get("/products/:pid", async (req, res) => {

    try {

        const product = await getProductById(req.params.pid);

        if (!product) {
            return res.status(404).send("Producto no encontrado");
        }

        res.render("productDetail", {
            product
        });

    } catch (error) {

        res.status(500).send("Error al cargar el producto");

    }

});

// ======================================
// Vista carrito
// ======================================

router.get("/carts/:cid", async (req, res) => {

    try {

        const cart = await getCartById(req.params.cid);

        if (!cart) {
            return res.status(404).send("Carrito no encontrado");
        }

        res.render("cart", {
            cart
        });

    } catch (error) {

        res.status(500).send("Error al cargar el carrito");

    }

});

export default router;