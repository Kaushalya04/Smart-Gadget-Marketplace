const express = require("express");
const oracledb = require("oracledb");

const router = express.Router();


// Seller - Dashboard Summary API
router.get("/dashboard/:sellerId", async (req, res) => {
    let connection;

    const sellerId = Number(req.params.sellerId);

    if (!sellerId) {
        return res.status(400).json({
            success: false,
            message: "Seller ID is required"
        });
    }

    try {
        connection = await oracledb.getConnection({
            user: process.env.ORACLE_USER,
            password: process.env.ORACLE_PASSWORD,
            connectString: process.env.ORACLE_CONNECT_STRING
        });

        const result = await connection.execute(
            `SELECT
                (SELECT COUNT(*) 
                 FROM products 
                 WHERE seller_id = :sellerId) AS total_products,

                (SELECT COUNT(*) 
                 FROM products 
                 WHERE seller_id = :sellerId AND status = 'ACTIVE') AS active_products,

                (SELECT COUNT(*) 
                 FROM products 
                 WHERE seller_id = :sellerId AND stock_quantity <= 5) AS low_stock_products,

                (SELECT COUNT(DISTINCT oi.order_id)
                 FROM order_items oi
                 JOIN products p ON oi.product_id = p.product_id
                 WHERE p.seller_id = :sellerId) AS total_orders,

                (SELECT NVL(SUM(oi.line_total), 0)
                 FROM order_items oi
                 JOIN products p ON oi.product_id = p.product_id
                 WHERE p.seller_id = :sellerId) AS total_sales,

                (SELECT COUNT(DISTINCT oi.order_id)
                 FROM order_items oi
                 JOIN products p ON oi.product_id = p.product_id
                 JOIN orders o ON oi.order_id = o.order_id
                 WHERE p.seller_id = :sellerId 
                 AND o.order_status = 'CONFIRMED') AS confirmed_orders
             FROM dual`,
            { sellerId },
            { outFormat: oracledb.OUT_FORMAT_OBJECT }
        );

        res.json({
            success: true,
            dashboard: result.rows[0]
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });

    } finally {
        if (connection) {
            await connection.close();
        }
    }
});
// Seller - Get Products By Seller ID API
router.get("/products/:sellerId", async (req, res) => {
    let connection;

    const sellerId = Number(req.params.sellerId);

    if (!sellerId) {
        return res.status(400).json({
            success: false,
            message: "Seller ID is required"
        });
    }

    try {
        connection = await oracledb.getConnection({
            user: process.env.ORACLE_USER,
            password: process.env.ORACLE_PASSWORD,
            connectString: process.env.ORACLE_CONNECT_STRING
        });

        const result = await connection.execute(
            `SELECT
                    p.product_id,
                    p.category_id,
                    p.product_name,
                    p.description,
                    p.image_url,
                    p.price,
                    p.stock_quantity,
                    p.status,
                    p.created_date,
                    c.category_name
             FROM products p
             JOIN categories c ON p.category_id = c.category_id
             WHERE p.seller_id = :sellerId
             ORDER BY p.product_id DESC`,
            { sellerId },
            { outFormat: oracledb.OUT_FORMAT_OBJECT }
        );

        res.json({
            success: true,
            products: result.rows
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });

    } finally {
        if (connection) {
            await connection.close();
        }
    }
});

// Seller - Get Orders By Seller ID API
router.get("/orders/:sellerId", async (req, res) => {
    let connection;

    const sellerId = Number(req.params.sellerId);

    if (!sellerId) {
        return res.status(400).json({
            success: false,
            message: "Seller ID is required"
        });
    }

    try {
        connection = await oracledb.getConnection({
            user: process.env.ORACLE_USER,
            password: process.env.ORACLE_PASSWORD,
            connectString: process.env.ORACLE_CONNECT_STRING
        });

        const result = await connection.execute(
            `SELECT
                o.order_id,
                o.order_date,
                o.order_status,
                c.full_name AS customer_name,
                c.email AS customer_email,
                p.product_name,
                oi.quantity,
                oi.unit_price,
                oi.line_total,
                pay.payment_status,
                d.delivery_status
             FROM order_items oi
             JOIN products p ON oi.product_id = p.product_id
             JOIN orders o ON oi.order_id = o.order_id
             JOIN customers c ON o.customer_id = c.customer_id
             LEFT JOIN payments pay ON o.order_id = pay.order_id
             LEFT JOIN deliveries d ON o.order_id = d.order_id
             WHERE p.seller_id = :sellerId
             ORDER BY o.order_id DESC`,
            { sellerId },
            { outFormat: oracledb.OUT_FORMAT_OBJECT }
        );

        res.json({
            success: true,
            orders: result.rows
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });

    } finally {
        if (connection) {
            await connection.close();
        }
    }
});
// Seller - Sales Report API
router.get("/sales/:sellerId", async (req, res) => {
    let connection;

    const sellerId = Number(req.params.sellerId);

    if (!sellerId) {
        return res.status(400).json({
            success: false,
            message: "Seller ID is required"
        });
    }

    try {
        connection = await oracledb.getConnection({
            user: process.env.ORACLE_USER,
            password: process.env.ORACLE_PASSWORD,
            connectString: process.env.ORACLE_CONNECT_STRING
        });

        const summaryResult = await connection.execute(
            `SELECT
                COUNT(DISTINCT oi.order_id) AS total_orders,
                NVL(SUM(oi.quantity), 0) AS total_units_sold,
                NVL(SUM(oi.line_total), 0) AS total_sales
             FROM order_items oi
             JOIN products p ON oi.product_id = p.product_id
             WHERE p.seller_id = :sellerId`,
            { sellerId },
            { outFormat: oracledb.OUT_FORMAT_OBJECT }
        );

        const productSalesResult = await connection.execute(
            `SELECT
                p.product_id,
                p.product_name,
                c.category_name,
                NVL(SUM(oi.quantity), 0) AS units_sold,
                NVL(SUM(oi.line_total), 0) AS sales_amount
             FROM products p
             JOIN categories c ON p.category_id = c.category_id
             LEFT JOIN order_items oi ON p.product_id = oi.product_id
             WHERE p.seller_id = :sellerId
             GROUP BY p.product_id, p.product_name, c.category_name
             ORDER BY sales_amount DESC`,
            { sellerId },
            { outFormat: oracledb.OUT_FORMAT_OBJECT }
        );

        res.json({
            success: true,
            summary: summaryResult.rows[0],
            productSales: productSalesResult.rows
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });

    } finally {
        if (connection) {
            await connection.close();
        }
    }
});
// Seller - Profile API
router.get("/profile/:sellerId", async (req, res) => {
    let connection;

    const sellerId = Number(req.params.sellerId);

    if (!sellerId) {
        return res.status(400).json({
            success: false,
            message: "Seller ID is required"
        });
    }

    try {
        connection = await oracledb.getConnection({
            user: process.env.ORACLE_USER,
            password: process.env.ORACLE_PASSWORD,
            connectString: process.env.ORACLE_CONNECT_STRING
        });

        const result = await connection.execute(
            `SELECT
                seller_id,
                shop_name,
                owner_name,
                email,
                phone,
                address,
                city,
                status,
                created_date
             FROM sellers
             WHERE seller_id = :sellerId`,
            { sellerId },
            { outFormat: oracledb.OUT_FORMAT_OBJECT }
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Seller profile not found"
            });
        }

        res.json({
            success: true,
            seller: result.rows[0]
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });

    } finally {
        if (connection) {
            await connection.close();
        }
    }
});
// Seller - Update Profile API
router.put("/profile/:sellerId", async (req, res) => {
    let connection;

    const sellerId = Number(req.params.sellerId);

    const {
        shopName,
        ownerName,
        email,
        phone,
        address,
        city
    } = req.body;

    if (!sellerId) {
        return res.status(400).json({
            success: false,
            message: "Seller ID is required"
        });
    }

    if (!shopName || !ownerName || !email) {
        return res.status(400).json({
            success: false,
            message: "Shop name, owner name and email are required"
        });
    }

    try {
        connection = await oracledb.getConnection({
            user: process.env.ORACLE_USER,
            password: process.env.ORACLE_PASSWORD,
            connectString: process.env.ORACLE_CONNECT_STRING
        });

        const result = await connection.execute(
            `UPDATE sellers
             SET 
                shop_name = :shopName,
                owner_name = :ownerName,
                email = :email,
                phone = :phone,
                address = :address,
                city = :city
             WHERE seller_id = :sellerId`,
            {
                shopName,
                ownerName,
                email,
                phone,
                address,
                city,
                sellerId
            },
            {
                autoCommit: true
            }
        );

        if (result.rowsAffected === 0) {
            return res.status(404).json({
                success: false,
                message: "Seller profile not found"
            });
        }

        res.json({
            success: true,
            message: "Seller profile updated successfully"
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });

    } finally {
        if (connection) {
            await connection.close();
        }
    }
});
// Seller - Get Categories API
router.get("/categories", async (req, res) => {
    let connection;

    try {
        connection = await oracledb.getConnection({
            user: process.env.ORACLE_USER,
            password: process.env.ORACLE_PASSWORD,
            connectString: process.env.ORACLE_CONNECT_STRING
        });

        const result = await connection.execute(
            `SELECT 
                category_id,
                category_name,
                description
             FROM categories
             ORDER BY category_name`,
            [],
            { outFormat: oracledb.OUT_FORMAT_OBJECT }
        );

        res.json({
            success: true,
            categories: result.rows
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });

    } finally {
        if (connection) {
            await connection.close();
        }
    }
});


// Seller - Add Product API
router.post("/products/:sellerId", async (req, res) => {
    let connection;

    const sellerId = Number(req.params.sellerId);

    const {
        categoryId,
        productName,
        description,
        imageUrl,
        price,
        stockQuantity,
        status
    } = req.body;

    if (!sellerId) {
        return res.status(400).json({
            success: false,
            message: "Seller ID is required"
        });
    }

    if (!categoryId || !productName || !price) {
        return res.status(400).json({
            success: false,
            message: "Category, product name and price are required"
        });
    }

    if (Number(price) <= 0) {
        return res.status(400).json({
            success: false,
            message: "Product price must be greater than 0"
        });
    }

    if (Number(stockQuantity) < 0) {
        return res.status(400).json({
            success: false,
            message: "Stock quantity cannot be negative"
        });
    }

    try {
        connection = await oracledb.getConnection({
            user: process.env.ORACLE_USER,
            password: process.env.ORACLE_PASSWORD,
            connectString: process.env.ORACLE_CONNECT_STRING
        });

await connection.execute(
    `INSERT INTO products
        (seller_id, category_id, product_name, description, image_url, price, stock_quantity, status)
     VALUES
        (:sellerId, :categoryId, :productName, :description, :imageUrl, :price, :stockQuantity, :status)`,
    {
        sellerId,
        categoryId: Number(categoryId),
        productName,
        description: description || null,
        imageUrl: imageUrl || null,
        price: Number(price),
        stockQuantity: Number(stockQuantity) || 0,
        status: status || "ACTIVE"
    },
    { autoCommit: true }
);

        res.json({
            success: true,
            message: "Product added successfully"
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });

    } finally {
        if (connection) {
            await connection.close();
        }
    }
});

// Seller - Update Product API
router.put("/products/:sellerId/:productId", async (req, res) => {
    let connection;

    const sellerId = Number(req.params.sellerId);
    const productId = Number(req.params.productId);

    const {
        categoryId,
        productName,
        description,
        imageUrl,
        price,
        stockQuantity,
        status
    } = req.body;

    if (!sellerId || !productId) {
        return res.status(400).json({
            success: false,
            message: "Seller ID and Product ID are required"
        });
    }

    if (!categoryId || !productName || !price) {
        return res.status(400).json({
            success: false,
            message: "Category, product name and price are required"
        });
    }

    if (Number(price) <= 0) {
        return res.status(400).json({
            success: false,
            message: "Product price must be greater than 0"
        });
    }

    if (Number(stockQuantity) < 0) {
        return res.status(400).json({
            success: false,
            message: "Stock quantity cannot be negative"
        });
    }

    try {
        connection = await oracledb.getConnection({
            user: process.env.ORACLE_USER,
            password: process.env.ORACLE_PASSWORD,
            connectString: process.env.ORACLE_CONNECT_STRING
        });

        const result = await connection.execute(
    `UPDATE products
     SET 
        category_id = :categoryId,
        product_name = :productName,
        description = :description,
        image_url = :imageUrl,
        price = :price,
        stock_quantity = :stockQuantity,
        status = :status
     WHERE product_id = :productId
     AND seller_id = :sellerId`,
    {
        categoryId: Number(categoryId),
        productName,
        description: description || null,
        imageUrl: imageUrl || null,
        price: Number(price),
        stockQuantity: Number(stockQuantity) || 0,
        status: status || "ACTIVE",
        productId,
        sellerId
    },
    {
        autoCommit: true
    }
);
        if (result.rowsAffected === 0) {
            return res.status(404).json({
                success: false,
                message: "Product not found or this product does not belong to this seller"
            });
        }

        res.json({
            success: true,
            message: "Product updated successfully"
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });

    } finally {
        if (connection) {
            await connection.close();
        }
    }
});
// Seller - Disable Product API
router.put("/products/:sellerId/:productId/disable", async (req, res) => {
    let connection;

    const sellerId = Number(req.params.sellerId);
    const productId = Number(req.params.productId);

    if (!sellerId || !productId) {
        return res.status(400).json({
            success: false,
            message: "Seller ID and Product ID are required"
        });
    }

    try {
        connection = await oracledb.getConnection({
            user: process.env.ORACLE_USER,
            password: process.env.ORACLE_PASSWORD,
            connectString: process.env.ORACLE_CONNECT_STRING
        });

        const result = await connection.execute(
            `UPDATE products
             SET status = 'INACTIVE'
             WHERE product_id = :productId
             AND seller_id = :sellerId`,
            {
                productId,
                sellerId
            },
            {
                autoCommit: true
            }
        );

        if (result.rowsAffected === 0) {
            return res.status(404).json({
                success: false,
                message: "Product not found or this product does not belong to this seller"
            });
        }

        res.json({
            success: true,
            message: "Product disabled successfully"
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });

    } finally {
        if (connection) {
            await connection.close();
        }
    }
});
module.exports = router;