import fs from "fs/promises";
import path from "path";

export default class CartManager {
    constructor(filePath) {
        this.filePath = filePath;
    }

    async ensureFile() {
        const directory = path.dirname(this.filePath);

        await fs.mkdir(directory, {
            recursive: true
        });

        try {
            await fs.access(this.filePath);
        } catch {
            await fs.writeFile(
                this.filePath,
                JSON.stringify([], null, 2),
                "utf-8"
            );
        }
    }

    async readCarts() {
        await this.ensureFile();

        const content = await fs.readFile(
            this.filePath,
            "utf-8"
        );

        if (!content.trim()) {
            return [];
        }

        return JSON.parse(content);
    }

    async writeCarts(carts) {
        await this.ensureFile();

        await fs.writeFile(
            this.filePath,
            JSON.stringify(carts, null, 2),
            "utf-8"
        );
    }

    async createCart() {
        const carts = await this.readCarts();

        const newId =
            carts.length === 0
                ? 1
                : Math.max(
                    ...carts.map((cart) => cart.id)
                ) + 1;

        const newCart = {
            id: newId,
            products: []
        };

        carts.push(newCart);

        await this.writeCarts(carts);

        return newCart;
    }

    async getCartById(id) {
        const carts = await this.readCarts();
        const numericId = Number(id);

        return carts.find(
            (cart) => cart.id === numericId
        ) || null;
    }

    async addProductToCart(cartId, productId) {
        const carts = await this.readCarts();
        const numericCartId = Number(cartId);
        const numericProductId = Number(productId);

        const cartIndex = carts.findIndex(
            (cart) => cart.id === numericCartId
        );

        if (cartIndex === -1) {
            return null;
        }

        const existingProduct =
            carts[cartIndex].products.find(
                (item) =>
                    Number(item.product) === numericProductId
            );

        if (existingProduct) {
            existingProduct.quantity += 1;
        } else {
            carts[cartIndex].products.push({
                product: numericProductId,
                quantity: 1
            });
        }

        await this.writeCarts(carts);

        return carts[cartIndex];
    }

    async deleteProductFromCart(cartId, productId) {
        const carts = await this.readCarts();
        const numericCartId = Number(cartId);
        const numericProductId = Number(productId);

        const cartIndex = carts.findIndex(
            (cart) => cart.id === numericCartId
        );

        if (cartIndex === -1) {
            return null;
        }

        const productExists =
            carts[cartIndex].products.some(
                (item) =>
                    Number(item.product) === numericProductId
            );

        if (!productExists) {
            return null;
        }

        carts[cartIndex].products =
            carts[cartIndex].products.filter(
                (item) =>
                    Number(item.product) !== numericProductId
            );

        await this.writeCarts(carts);

        return carts[cartIndex];
    }

    async updateCartProducts(cartId, products) {
        const carts = await this.readCarts();
        const numericCartId = Number(cartId);

        const cartIndex = carts.findIndex(
            (cart) => cart.id === numericCartId
        );

        if (cartIndex === -1) {
            return null;
        }

        if (!Array.isArray(products)) {
            throw new Error(
                "Los productos del carrito deben enviarse como un arreglo"
            );
        }

        carts[cartIndex].products = products;

        await this.writeCarts(carts);

        return carts[cartIndex];
    }

    async updateProductQuantity(
        cartId,
        productId,
        quantity
    ) {
        const carts = await this.readCarts();
        const numericCartId = Number(cartId);
        const numericProductId = Number(productId);
        const numericQuantity = Number(quantity);

        if (
            !Number.isInteger(numericQuantity) ||
            numericQuantity < 1
        ) {
            throw new Error(
                "La cantidad debe ser un entero mayor que 0"
            );
        }

        const cartIndex = carts.findIndex(
            (cart) => cart.id === numericCartId
        );

        if (cartIndex === -1) {
            return null;
        }

        const product = carts[cartIndex].products.find(
            (item) =>
                Number(item.product) === numericProductId
        );

        if (!product) {
            return null;
        }

        product.quantity = numericQuantity;

        await this.writeCarts(carts);

        return carts[cartIndex];
    }

    async emptyCart(cartId) {
        const carts = await this.readCarts();
        const numericCartId = Number(cartId);

        const cartIndex = carts.findIndex(
            (cart) => cart.id === numericCartId
        );

        if (cartIndex === -1) {
            return null;
        }

        carts[cartIndex].products = [];

        await this.writeCarts(carts);

        return carts[cartIndex];
    }
}