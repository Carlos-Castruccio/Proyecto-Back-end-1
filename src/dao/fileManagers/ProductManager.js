import fs from "fs/promises";
import path from "path";

export default class ProductManager {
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

    async readProducts() {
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

    async writeProducts(products) {
        await this.ensureFile();

        await fs.writeFile(
            this.filePath,
            JSON.stringify(products, null, 2),
            "utf-8"
        );
    }

    async getProducts() {
        return await this.readProducts();
    }

    async getProductById(id) {
        const products = await this.readProducts();
        const numericId = Number(id);

        return products.find(
            (product) => product.id === numericId
        ) || null;
    }

    async addProduct(productData) {
        const products = await this.readProducts();

        const requiredFields = [
            "title",
            "description",
            "code",
            "price",
            "stock",
            "category"
        ];

        const missingField = requiredFields.find(
            (field) =>
                productData[field] === undefined ||
                productData[field] === null ||
                productData[field] === ""
        );

        if (missingField) {
            throw new Error(
                `El campo ${missingField} es obligatorio`
            );
        }

        const duplicatedCode = products.some(
            (product) => product.code === productData.code
        );

        if (duplicatedCode) {
            throw new Error(
                `Ya existe un producto con el código ${productData.code}`
            );
        }

        const newId =
            products.length === 0
                ? 1
                : Math.max(
                    ...products.map((product) => product.id)
                ) + 1;

        const newProduct = {
            id: newId,
            title: productData.title,
            description: productData.description,
            code: productData.code,
            price: Number(productData.price),
            status:
                productData.status !== undefined
                    ? Boolean(productData.status)
                    : true,
            stock: Number(productData.stock),
            category: productData.category,
            thumbnails: Array.isArray(productData.thumbnails)
                ? productData.thumbnails
                : []
        };

        products.push(newProduct);

        await this.writeProducts(products);

        return newProduct;
    }

    async updateProduct(id, changes) {
        const products = await this.readProducts();
        const numericId = Number(id);

        const productIndex = products.findIndex(
            (product) => product.id === numericId
        );

        if (productIndex === -1) {
            return null;
        }

        const safeChanges = {
            ...changes
        };

        delete safeChanges.id;
        delete safeChanges._id;

        if (
            safeChanges.code &&
            products.some(
                (product, index) =>
                    index !== productIndex &&
                    product.code === safeChanges.code
            )
        ) {
            throw new Error(
                `Ya existe un producto con el código ${safeChanges.code}`
            );
        }

        products[productIndex] = {
            ...products[productIndex],
            ...safeChanges,
            id: numericId
        };

        await this.writeProducts(products);

        return products[productIndex];
    }

    async deleteProduct(id) {
        const products = await this.readProducts();
        const numericId = Number(id);

        const productIndex = products.findIndex(
            (product) => product.id === numericId
        );

        if (productIndex === -1) {
            return null;
        }

        const deletedProduct = products[productIndex];

        products.splice(productIndex, 1);

        await this.writeProducts(products);

        return deletedProduct;
    }
}