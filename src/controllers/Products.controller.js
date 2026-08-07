import * as productDAO from "../dao/ProductMongo.js";

export const getProducts = async (req, res) => {
    try {
        const limit = Number(req.query.limit) || 10;
        const page = Number(req.query.page) || 1;
        const sort = req.query.sort;
        const query = req.query.query;

        if (!Number.isInteger(limit) || limit < 1) {
            return res.status(400).json({
                status: "error",
                message: "El parámetro limit debe ser un entero mayor que 0"
            });
        }

        if (!Number.isInteger(page) || page < 1) {
            return res.status(400).json({
                status: "error",
                message: "El parámetro page debe ser un entero mayor que 0"
            });
        }

        if (sort && sort !== "asc" && sort !== "desc") {
            return res.status(400).json({
                status: "error",
                message: "El parámetro sort debe ser asc o desc"
            });
        }

        const filter = {};

        if (query) {
            const normalizedQuery = query.toLowerCase();

            if (
                normalizedQuery === "true" ||
                normalizedQuery === "available" ||
                normalizedQuery === "disponible"
            ) {
                filter.status = true;
            } else if (
                normalizedQuery === "false" ||
                normalizedQuery === "unavailable" ||
                normalizedQuery === "no-disponible"
            ) {
                filter.status = false;
            } else {
                filter.category = query;
            }
        }

        const { products, totalProducts } =
            await productDAO.getProducts(filter, {
                page,
                limit,
                sort
            });

        const totalPages = Math.ceil(totalProducts / limit);
        const hasPrevPage = page > 1;
        const hasNextPage = page < totalPages;

        const buildLink = (targetPage) => {
            const params = new URLSearchParams();

            params.set("page", targetPage);
            params.set("limit", limit);

            if (query) {
                params.set("query", query);
            }

            if (sort) {
                params.set("sort", sort);
            }

            return `/api/products?${params.toString()}`;
        };

        return res.json({
            status: "success",
            payload: products,
            totalPages,
            prevPage: hasPrevPage ? page - 1 : null,
            nextPage: hasNextPage ? page + 1 : null,
            page,
            hasPrevPage,
            hasNextPage,
            prevLink: hasPrevPage ? buildLink(page - 1) : null,
            nextLink: hasNextPage ? buildLink(page + 1) : null
        });
    } catch (error) {
        return res.status(500).json({
            status: "error",
            message: error.message
        });
    }
};