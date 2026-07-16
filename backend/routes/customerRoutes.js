const express = require("express");
const oracledb = require("oracledb");

const router = express.Router();


// Customer - Profile API
router.get("/profile/:customerId", async (req, res) => {
    let connection;

    const customerId = Number(req.params.customerId);

    if (!customerId) {
        return res.status(400).json({
            success: false,
            message: "Customer ID is required"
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
                customer_id,
                full_name,
                email,
                phone,
                address,
                city,
                status,
                created_date
             FROM customers
             WHERE customer_id = :customerId`,
            { customerId },
            { outFormat: oracledb.OUT_FORMAT_OBJECT }
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Customer profile not found"
            });
        }

        res.json({
            success: true,
            customer: result.rows[0]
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


// Customer - Update Profile API
router.put("/profile/:customerId", async (req, res) => {
    let connection;

    const customerId = Number(req.params.customerId);

    const {
        fullName,
        email,
        phone,
        address,
        city
    } = req.body;

    if (!customerId) {
        return res.status(400).json({
            success: false,
            message: "Customer ID is required"
        });
    }

    if (!fullName || !email) {
        return res.status(400).json({
            success: false,
            message: "Full name and email are required"
        });
    }

    try {
        connection = await oracledb.getConnection({
            user: process.env.ORACLE_USER,
            password: process.env.ORACLE_PASSWORD,
            connectString: process.env.ORACLE_CONNECT_STRING
        });

        const result = await connection.execute(
            `UPDATE customers
             SET
                full_name = :fullName,
                email = :email,
                phone = :phone,
                address = :address,
                city = :city
             WHERE customer_id = :customerId`,
            {
                fullName,
                email,
                phone,
                address,
                city,
                customerId
            },
            {
                autoCommit: true
            }
        );

        if (result.rowsAffected === 0) {
            return res.status(404).json({
                success: false,
                message: "Customer profile not found"
            });
        }

        res.json({
            success: true,
            message: "Customer profile updated successfully"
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
// Customer - Dashboard Summary API
router.get("/dashboard/:customerId", async (req, res) => {
    let connection;

    const customerId = Number(req.params.customerId);

    if (!customerId) {
        return res.status(400).json({
            success: false,
            message: "Customer ID is required"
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
                 FROM orders
                 WHERE customer_id = :customerId) AS total_orders,

                (SELECT COUNT(*)
                 FROM orders
                 WHERE customer_id = :customerId
                 AND order_status = 'CONFIRMED') AS confirmed_orders,

                (SELECT COUNT(*)
                 FROM orders o
                 JOIN deliveries d ON o.order_id = d.order_id
                 WHERE o.customer_id = :customerId
                 AND d.delivery_status = 'DELIVERED') AS delivered_orders,

                (SELECT COUNT(*)
                 FROM orders o
                 JOIN deliveries d ON o.order_id = d.order_id
                 WHERE o.customer_id = :customerId
                 AND d.delivery_status = 'PROCESSING') AS pending_deliveries,

                (SELECT NVL(SUM(p.amount), 0)
                 FROM orders o
                 JOIN payments p ON o.order_id = p.order_id
                 WHERE o.customer_id = :customerId
                 AND p.payment_status = 'SUCCESS') AS total_spending
             FROM dual`,
            { customerId },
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

module.exports = router;