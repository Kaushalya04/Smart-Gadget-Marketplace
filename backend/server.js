const express = require("express");
const cors = require("cors");
const oracledb = require("oracledb");
const { MongoClient, Db } = require("mongodb");
require("dotenv").config();

const sellerRoutes = require("./routes/sellerRoutes");
const customerRoutes = require("./routes/customerRoutes");

const app = express();
let db;
app.use(cors());
app.use(express.json());
app.use("/api/seller", sellerRoutes);
app.use("/api/customer", customerRoutes);

const PORT = process.env.PORT || 5000;

// Home test route
app.get("/", (req, res) => {
    res.send("Smart Gadget Marketplace Backend Running...");
});

// Oracle connection test
app.get("/test/oracle", async (req, res) => {
    let connection;

    try {
        connection = await oracledb.getConnection({
            user: process.env.ORACLE_USER,
            password: process.env.ORACLE_PASSWORD,
            connectString: process.env.ORACLE_CONNECT_STRING
        });

        const result = await connection.execute(
            `SELECT 'Oracle Connected Successfully' AS message FROM dual`
        );

        res.json({
            success: true,
            message: result.rows[0][0]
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

// MongoDB connection test
app.get("/test/mongo", async (req, res) => {
    let client;

    try {
        client = new MongoClient(process.env.MONGO_URL);
        await client.connect();

        const db = client.db(process.env.MONGO_DB_NAME);
        const collections = await db.listCollections().toArray();

        res.json({
            success: true,
            message: "MongoDB Connected Successfully",
            collections: collections.map(collection => collection.name)
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });

    } finally {
        if (client) {
            await client.close();
        }
    }
});

// Login API
app.post("/api/login", async (req, res) => {
    let connection;
    let mongoClient;

    const { username, password } = req.body;

    if (!username || !password) {
        return res.status(400).json({
            success: false,
            message: "Username and password are required"
        });
    }

    try {
        connection = await oracledb.getConnection({
            user: process.env.ORACLE_USER,
            password: process.env.ORACLE_PASSWORD,
            connectString: process.env.ORACLE_CONNECT_STRING
        });

        const result = await connection.execute(
            `SELECT user_id, username, role, customer_id, seller_id, status
             FROM user_accounts
             WHERE username = :username AND password = :password`,
            {
                username: username,
                password: password
            }
        );

        if (result.rows.length === 0) {
            return res.status(401).json({
                success: false,
                message: "Invalid username or password"
            });
        }

        const user = result.rows[0];

        const userData = {
            userId: user[0],
            username: user[1],
            role: user[2],
            customerId: user[3],
            sellerId: user[4],
            status: user[5]
        };

        if (userData.status !== "ACTIVE") {
            return res.status(403).json({
                success: false,
                message: "User account is not active"
            });
        }

        let redirectUrl = "";

        if (userData.role === "ADMIN") {
            redirectUrl = "../Admin/admin-dashboard.html";
        } else if (userData.role === "CUSTOMER") {
            redirectUrl = "../Customer/customer-dashboard.html";
        } else if (userData.role === "SELLER") {
            redirectUrl = "../Seller/seller-dashboard.html";
        }

        // Save login log in MongoDB
        mongoClient = new MongoClient(process.env.MONGO_URL);
        await mongoClient.connect();

        const db = mongoClient.db(process.env.MONGO_DB_NAME);

        await db.collection("user_activity_logs").insertOne({
            username: userData.username,
            role: userData.role,
            activity: "LOGIN",
            description: `${userData.role} logged into the system`,
            loginTime: new Date(),
            status: "SUCCESS"
        });

        res.json({
            success: true,
            message: "Login successful",
            user: userData,
            redirectUrl: redirectUrl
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

        if (mongoClient) {
            await mongoClient.close();
        }
    }
});

// Register API
app.post("/api/register", async (req, res) => {
    let connection;
    let mongoClient;

    const { fullName, email, username, password, role } = req.body;

    if (!fullName || !email || !username || !password || !role) {
        return res.status(400).json({
            success: false,
            message: "All fields are required"
        });
    }

    if (role !== "CUSTOMER" && role !== "SELLER") {
        return res.status(400).json({
            success: false,
            message: "Only Customer or Seller registration is allowed"
        });
    }

    try {
        connection = await oracledb.getConnection({
            user: process.env.ORACLE_USER,
            password: process.env.ORACLE_PASSWORD,
            connectString: process.env.ORACLE_CONNECT_STRING
        });

        // Check username already exists
        const existingUser = await connection.execute(
            `SELECT username 
             FROM user_accounts 
             WHERE username = :username`,
            {
                username: username
            }
        );

        if (existingUser.rows.length > 0) {
            return res.status(409).json({
                success: false,
                message: "Username already exists"
            });
        }

        let customerId = null;
        let sellerId = null;

        if (role === "CUSTOMER") {
            const customerResult = await connection.execute(
                `INSERT INTO customers (full_name, email, status)
                 VALUES (:fullName, :email, 'ACTIVE')
                 RETURNING customer_id INTO :customerId`,
                {
                    fullName: fullName,
                    email: email,
                    customerId: {
                        dir: oracledb.BIND_OUT,
                        type: oracledb.NUMBER
                    }
                }
            );

            customerId = customerResult.outBinds.customerId[0];

            await connection.execute(
                `INSERT INTO user_accounts (username, password, role, customer_id, status)
                 VALUES (:username, :password, 'CUSTOMER', :customerId, 'ACTIVE')`,
                {
                    username: username,
                    password: password,
                    customerId: customerId
                }
            );
        }

        if (role === "SELLER") {
            const sellerResult = await connection.execute(
                `INSERT INTO sellers (shop_name, owner_name, email, status)
                 VALUES (:shopName, :ownerName, :email, 'PENDING')
                 RETURNING seller_id INTO :sellerId`,
                {
                    shopName: fullName + " Shop",
                    ownerName: fullName,
                    email: email,
                    sellerId: {
                        dir: oracledb.BIND_OUT,
                        type: oracledb.NUMBER
                    }
                }
            );

            sellerId = sellerResult.outBinds.sellerId[0];

            await connection.execute(
                `INSERT INTO user_accounts (username, password, role, seller_id, status)
                 VALUES (:username, :password, 'SELLER', :sellerId, 'ACTIVE')`,
                {
                    username: username,
                    password: password,
                    sellerId: sellerId
                }
            );
        }

        await connection.commit();

        // Save register log in MongoDB
        mongoClient = new MongoClient(process.env.MONGO_URL);
        await mongoClient.connect();

        const db = mongoClient.db(process.env.MONGO_DB_NAME);

        await db.collection("user_activity_logs").insertOne({
            username: username,
            role: role,
            activity: "REGISTER",
            description: `${role} registered to the system`,
            registerTime: new Date(),
            status: "SUCCESS"
        });

        res.json({
            success: true,
            message: "Registration successful. Please login."
        });

    } catch (error) {
        if (connection) {
            await connection.rollback();
        }

        res.status(500).json({
            success: false,
            error: error.message
        });

    } finally {
        if (connection) {
            await connection.close();
        }

        if (mongoClient) {
            await mongoClient.close();
        }
    }
});
// Get all active products API
app.get("/api/products", async (req, res) => {
    let connection;

    try {
        connection = await oracledb.getConnection({
            user: process.env.ORACLE_USER,
            password: process.env.ORACLE_PASSWORD,
            connectString: process.env.ORACLE_CONNECT_STRING
        });

        const result = await connection.execute(
            `SELECT 
                p.product_id,
                p.product_name,
                p.description,
                p.image_url,
                p.price,
                p.stock_quantity,
                p.status,
                c.category_name,
                s.shop_name
             FROM products p
             JOIN categories c ON p.category_id = c.category_id
             JOIN sellers s ON p.seller_id = s.seller_id
             WHERE p.status = 'ACTIVE'
             ORDER BY p.product_id`,
            [],
            {
                outFormat: oracledb.OUT_FORMAT_OBJECT
            }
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
// Place Order API
app.post("/api/orders/place", async (req, res) => {
    let connection;
    let mongoClient;

    const {
        customerId,
        cart,
        deliveryInfo,
        paymentMethod
    } = req.body;

    if (!customerId || !cart || cart.length === 0 || !deliveryInfo || !paymentMethod) {
        return res.status(400).json({
            success: false,
            message: "Customer, cart, delivery details and payment method are required"
        });
    }

    try {
        connection = await oracledb.getConnection({
            user: process.env.ORACLE_USER,
            password: process.env.ORACLE_PASSWORD,
            connectString: process.env.ORACLE_CONNECT_STRING
        });

        let totalAmount = 0;

        // Calculate total using product price from Oracle DB
        for (const item of cart) {
            const productResult = await connection.execute(
                `SELECT price, stock_quantity 
                 FROM products 
                 WHERE product_id = :productId`,
                {
                    productId: item.id
                }
            );

            if (productResult.rows.length === 0) {
                throw new Error("Product not found. Product ID: " + item.id);
            }

            const price = productResult.rows[0][0];
            const stock = productResult.rows[0][1];

            if (stock < item.quantity) {
                throw new Error("Not enough stock for product ID: " + item.id);
            }

            totalAmount += price * item.quantity;
        }

        // Insert order
        const orderResult = await connection.execute(
            `INSERT INTO orders (customer_id, total_amount, order_status)
             VALUES (:customerId, :totalAmount, 'CONFIRMED')
             RETURNING order_id INTO :orderId`,
            {
                customerId: customerId,
                totalAmount: totalAmount,
                orderId: {
                    dir: oracledb.BIND_OUT,
                    type: oracledb.NUMBER
                }
            }
        );

        const orderId = orderResult.outBinds.orderId[0];

        // Insert order items
        for (const item of cart) {
            const productResult = await connection.execute(
                `SELECT price 
                 FROM products 
                 WHERE product_id = :productId`,
                {
                    productId: item.id
                }
            );

            const unitPrice = productResult.rows[0][0];
            const lineTotal = unitPrice * item.quantity;

            await connection.execute(
                `INSERT INTO order_items (order_id, product_id, quantity, unit_price, line_total)
                 VALUES (:orderId, :productId, :quantity, :unitPrice, :lineTotal)`,
                {
                    orderId: orderId,
                    productId: item.id,
                    quantity: item.quantity,
                    unitPrice: unitPrice,
                    lineTotal: lineTotal
                }
            );
        }

        let paymentStatus = paymentMethod === "Cash on Delivery" ? "PENDING" : "SUCCESS";

        // Insert payment
        await connection.execute(
            `INSERT INTO payments (order_id, payment_method, payment_status, amount)
             VALUES (:orderId, :paymentMethod, :paymentStatus, :amount)`,
            {
                orderId: orderId,
                paymentMethod: paymentMethod,
                paymentStatus: paymentStatus,
                amount: totalAmount
            }
        );

        // Insert delivery
        await connection.execute(
            `INSERT INTO deliveries 
             (order_id, delivery_address, delivery_city, delivery_status, estimated_date)
             VALUES 
             (:orderId, :address, :city, 'PROCESSING', SYSDATE + 3)`,
            {
                orderId: orderId,
                address: deliveryInfo.address,
                city: deliveryInfo.city
            }
        );

        await connection.commit();

        // MongoDB order/payment log
        mongoClient = new MongoClient(process.env.MONGO_URL);
        await mongoClient.connect();

        const db = mongoClient.db(process.env.MONGO_DB_NAME);

        await db.collection("order_payment_logs").insertOne({
            orderId: orderId,
            customerId: customerId,
            paymentMethod: paymentMethod,
            paymentStatus: paymentStatus,
            amount: totalAmount,
            activity: "ORDER_PLACED",
            description: "Customer placed an order successfully",
            activityTime: new Date()
        });

        res.json({
            success: true,
            message: "Order placed successfully",
            orderId: orderId,
            totalAmount: totalAmount,
            paymentStatus: paymentStatus
        });

    } catch (error) {
        if (connection) {
            await connection.rollback();
        }

        res.status(500).json({
            success: false,
            error: error.message
        });

    } finally {
        if (connection) {
            await connection.close();
        }

        if (mongoClient) {
            await mongoClient.close();
        }
    }
});
// Admin - Get All Orders API
app.get("/api/admin/orders", async (req, res) => {
    let connection;

    try {
        connection = await oracledb.getConnection({
            user: process.env.ORACLE_USER,
            password: process.env.ORACLE_PASSWORD,
            connectString: process.env.ORACLE_CONNECT_STRING
        });

        const result = await connection.execute(
            `SELECT 
                o.order_id,
                c.full_name AS customer_name,
                c.email,
                o.order_date,
                o.total_amount,
                o.order_status,
                p.payment_method,
                p.payment_status,
                d.delivery_city,
                d.delivery_status
             FROM orders o
             JOIN customers c ON o.customer_id = c.customer_id
             LEFT JOIN payments p ON o.order_id = p.order_id
             LEFT JOIN deliveries d ON o.order_id = d.order_id
             ORDER BY o.order_id DESC`,
            [],
            {
                outFormat: oracledb.OUT_FORMAT_OBJECT
            }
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
// Admin - Update Delivery Status API
app.post("/api/admin/delivery/update", async (req, res) => {
    let connection;
    let mongoClient;

    const { orderId, newStatus } = req.body;

    if (!orderId || !newStatus) {
        return res.status(400).json({
            success: false,
            message: "Order ID and new status are required"
        });
    }

    try {
        connection = await oracledb.getConnection({
            user: process.env.ORACLE_USER,
            password: process.env.ORACLE_PASSWORD,
            connectString: process.env.ORACLE_CONNECT_STRING
        });

        // Get previous delivery status
        const oldResult = await connection.execute(
            `SELECT 
                d.delivery_status,
                c.full_name
             FROM deliveries d
             JOIN orders o ON d.order_id = o.order_id
             JOIN customers c ON o.customer_id = c.customer_id
             WHERE d.order_id = :orderId`,
            {
                orderId: orderId
            }
        );

        if (oldResult.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Delivery record not found"
            });
        }

        const previousStatus = oldResult.rows[0][0];
        const customerName = oldResult.rows[0][1];

        // Call PL/SQL procedure
        await connection.execute(
            `BEGIN
                update_delivery_status(:orderId, :newStatus);
             END;`,
            {
                orderId: orderId,
                newStatus: newStatus
            }
        );

        // Also update order status if needed
        if (newStatus === "DELIVERED") {
            await connection.execute(
                `UPDATE orders
                 SET order_status = 'COMPLETED'
                 WHERE order_id = :orderId`,
                {
                    orderId: orderId
                }
            );
        }

        if (newStatus === "CANCELLED") {
            await connection.execute(
                `UPDATE orders
                 SET order_status = 'CANCELLED'
                 WHERE order_id = :orderId`,
                {
                    orderId: orderId
                }
            );
        }

        await connection.commit();

        // Save delivery update log in MongoDB
        mongoClient = new MongoClient(process.env.MONGO_URL);
        await mongoClient.connect();

        const db = mongoClient.db(process.env.MONGO_DB_NAME);

        await db.collection("delivery_status_logs").insertOne({
            orderId: Number(orderId),
            customerName: customerName,
            previousStatus: previousStatus,
            newStatus: newStatus,
            updatedBy: "admin",
            role: "ADMIN",
            description: `Admin updated delivery status from ${previousStatus} to ${newStatus}`,
            updatedTime: new Date()
        });

        res.json({
            success: true,
            message: "Delivery status updated successfully",
            orderId: orderId,
            previousStatus: previousStatus,
            newStatus: newStatus
        });

    } catch (error) {
        if (connection) {
            await connection.rollback();
        }

        res.status(500).json({
            success: false,
            error: error.message
        });

    } finally {
        if (connection) {
            await connection.close();
        }

        if (mongoClient) {
            await mongoClient.close();
        }
    }
});

// Customer - Get Orders by Customer ID API
app.get("/api/customer/orders/:customerId", async (req, res) => {
    let connection;

    const customerId = req.params.customerId;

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
                o.total_amount,
                o.order_status,

                p.payment_method,
                p.payment_status,

                d.delivery_status,
                d.delivery_city,
                d.delivery_address,

                pr.product_name,
                oi.quantity,
                oi.unit_price,
                oi.line_total,
                s.shop_name

             FROM orders o
             LEFT JOIN payments p ON o.order_id = p.order_id
             LEFT JOIN deliveries d ON o.order_id = d.order_id
             LEFT JOIN order_items oi ON o.order_id = oi.order_id
             LEFT JOIN products pr ON oi.product_id = pr.product_id
             LEFT JOIN sellers s ON pr.seller_id = s.seller_id
             WHERE o.customer_id = :customerId
             ORDER BY o.order_id DESC`,
            {
                customerId: customerId
            },
            {
                outFormat: oracledb.OUT_FORMAT_OBJECT
            }
        );

        const orderMap = {};

        result.rows.forEach(row => {
            if (!orderMap[row.ORDER_ID]) {
                orderMap[row.ORDER_ID] = {
                    orderId: "ORD" + row.ORDER_ID,
                    orderNumber: row.ORDER_ID,
                    orderDate: row.ORDER_DATE,
                    total: row.TOTAL_AMOUNT,
                    orderStatus: row.ORDER_STATUS,
                    paymentMethod: row.PAYMENT_METHOD,
                    paymentStatus: row.PAYMENT_STATUS,
                    deliveryStatus: row.DELIVERY_STATUS,
                    city: row.DELIVERY_CITY,
                    address: row.DELIVERY_ADDRESS,
                    items: []
                };
            }

            if (row.PRODUCT_NAME) {
                orderMap[row.ORDER_ID].items.push({
                    name: row.PRODUCT_NAME,
                    seller: row.SHOP_NAME,
                    quantity: row.QUANTITY,
                    price: row.UNIT_PRICE,
                    lineTotal: row.LINE_TOTAL,
                    image: "https://images.unsplash.com/photo-1550009158-9ebf69173e03?auto=format&fit=crop&w=800&q=80"
                });
            }
        });

        res.json({
            success: true,
            orders: Object.values(orderMap)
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

// Admin - Get All Products API
app.get("/api/admin/products", async (req, res) => {
    let connection;

    try {
        connection = await oracledb.getConnection({
            user: process.env.ORACLE_USER,
            password: process.env.ORACLE_PASSWORD,
            connectString: process.env.ORACLE_CONNECT_STRING
        });

        const result = await connection.execute(
            `SELECT 
                p.product_id,
                p.product_name,
                p.description,
                p.image_url,
                p.price,
                p.stock_quantity,
                p.status,
                c.category_name,
                s.shop_name
             FROM products p
             JOIN categories c ON p.category_id = c.category_id
             JOIN sellers s ON p.seller_id = s.seller_id
             ORDER BY p.product_id DESC`,
            [],
            {
                outFormat: oracledb.OUT_FORMAT_OBJECT
            }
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

// Admin - Get All Customers API
app.get("/api/admin/customers", async (req, res) => {
    let connection;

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
             ORDER BY customer_id DESC`,
            [],
            {
                outFormat: oracledb.OUT_FORMAT_OBJECT
            }
        );

        res.json({
            success: true,
            customers: result.rows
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

// Admin - Get All Sellers API
app.get("/api/admin/sellers", async (req, res) => {
    let connection;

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
             ORDER BY seller_id DESC`,
            [],
            {
                outFormat: oracledb.OUT_FORMAT_OBJECT
            }
        );

        res.json({
            success: true,
            sellers: result.rows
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
// Admin - Get All Payments API
app.get("/api/admin/payments", async (req, res) => {
    let connection;

    try {
        connection = await oracledb.getConnection({
            user: process.env.ORACLE_USER,
            password: process.env.ORACLE_PASSWORD,
            connectString: process.env.ORACLE_CONNECT_STRING
        });

        const result = await connection.execute(
            `SELECT 
                p.payment_id,
                p.order_id,
                c.full_name AS customer_name,
                p.payment_method,
                p.payment_status,
                p.amount,
                p.payment_date,
                o.order_status
             FROM payments p
             JOIN orders o ON p.order_id = o.order_id
             JOIN customers c ON o.customer_id = c.customer_id
             ORDER BY p.payment_id DESC`,
            [],
            {
                outFormat: oracledb.OUT_FORMAT_OBJECT
            }
        );

        res.json({
            success: true,
            payments: result.rows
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
// Admin - Get All Deliveries API
app.get("/api/admin/deliveries", async (req, res) => {
    let connection;

    try {
        connection = await oracledb.getConnection({
            user: process.env.ORACLE_USER,
            password: process.env.ORACLE_PASSWORD,
            connectString: process.env.ORACLE_CONNECT_STRING
        });

        const result = await connection.execute(
            `SELECT 
                d.delivery_id,
                d.order_id,
                c.full_name AS customer_name,
                d.delivery_address,
                d.delivery_city,
                d.delivery_status,
                d.estimated_date,
                d.delivered_date,
                o.order_status
             FROM deliveries d
             JOIN orders o ON d.order_id = o.order_id
             JOIN customers c ON o.customer_id = c.customer_id
             ORDER BY d.delivery_id DESC`,
            [],
            {
                outFormat: oracledb.OUT_FORMAT_OBJECT
            }
        );

        res.json({
            success: true,
            deliveries: result.rows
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
// Admin - Dashboard Summary API
app.get("/api/admin/dashboard", async (req, res) => {
    let connection;

    try {
        connection = await oracledb.getConnection({
            user: process.env.ORACLE_USER,
            password: process.env.ORACLE_PASSWORD,
            connectString: process.env.ORACLE_CONNECT_STRING
        });

        const result = await connection.execute(
            `SELECT
                (SELECT COUNT(*) FROM customers) AS total_customers,
                (SELECT COUNT(*) FROM sellers) AS total_sellers,
                (SELECT COUNT(*) FROM products) AS total_products,
                (SELECT COUNT(*) FROM orders) AS total_orders,
                (SELECT COUNT(*) FROM payments WHERE payment_status = 'SUCCESS') AS successful_payments,
                (SELECT NVL(SUM(amount), 0) FROM payments WHERE payment_status = 'SUCCESS') AS total_revenue,
                (SELECT COUNT(*) FROM deliveries WHERE delivery_status = 'PROCESSING') AS processing_deliveries,
                (SELECT COUNT(*) FROM products WHERE stock_quantity <= 5) AS low_stock_products
             FROM dual`,
            [],
            {
                outFormat: oracledb.OUT_FORMAT_OBJECT
            }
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


// Admin - Reports API
app.get("/api/admin/reports", async (req, res) => {
    let connection;

    try {
        connection = await oracledb.getConnection({
            user: process.env.ORACLE_USER,
            password: process.env.ORACLE_PASSWORD,
            connectString: process.env.ORACLE_CONNECT_STRING
        });

        const summaryResult = await connection.execute(
            `SELECT
                (SELECT COUNT(*) FROM orders) AS total_orders,
                (SELECT COUNT(*) FROM customers) AS total_customers,
                (SELECT COUNT(*) FROM sellers) AS total_sellers,
                (SELECT COUNT(*) FROM products) AS total_products,
                (SELECT COUNT(*) FROM payments WHERE payment_status = 'SUCCESS') AS successful_payments,
                (SELECT NVL(SUM(amount), 0) FROM payments WHERE payment_status = 'SUCCESS') AS total_revenue,
                (SELECT COUNT(*) FROM deliveries WHERE delivery_status = 'DELIVERED') AS delivered_orders,
                (SELECT COUNT(*) FROM products WHERE stock_quantity <= 5) AS low_stock_products
             FROM dual`,
            [],
            { outFormat: oracledb.OUT_FORMAT_OBJECT }
        );

        const orderStatusResult = await connection.execute(
            `SELECT 
                order_status,
                COUNT(*) AS total
             FROM orders
             GROUP BY order_status
             ORDER BY order_status`,
            [],
            { outFormat: oracledb.OUT_FORMAT_OBJECT }
        );

        const paymentStatusResult = await connection.execute(
            `SELECT 
                payment_status,
                COUNT(*) AS total,
                NVL(SUM(amount), 0) AS amount
             FROM payments
             GROUP BY payment_status
             ORDER BY payment_status`,
            [],
            { outFormat: oracledb.OUT_FORMAT_OBJECT }
        );

        const deliveryStatusResult = await connection.execute(
            `SELECT 
                delivery_status,
                COUNT(*) AS total
             FROM deliveries
             GROUP BY delivery_status
             ORDER BY delivery_status`,
            [],
            { outFormat: oracledb.OUT_FORMAT_OBJECT }
        );

        const topProductsResult = await connection.execute(
            `SELECT 
                p.product_id,
                p.product_name,
                NVL(SUM(oi.quantity), 0) AS units_sold,
                NVL(SUM(oi.line_total), 0) AS sales_amount
             FROM products p
             LEFT JOIN order_items oi ON p.product_id = oi.product_id
             GROUP BY p.product_id, p.product_name
             ORDER BY units_sold DESC
             FETCH FIRST 5 ROWS ONLY`,
            [],
            { outFormat: oracledb.OUT_FORMAT_OBJECT }
        );

        res.json({
            success: true,
            summary: summaryResult.rows[0],
            orderStatus: orderStatusResult.rows,
            paymentStatus: paymentStatusResult.rows,
            deliveryStatus: deliveryStatusResult.rows,
            topProducts: topProductsResult.rows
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

// Admin - Get Activity Logs API from MongoDB
app.get("/api/admin/logs", async (req, res) => {
    try {
        const userLogs = await mongoDb
            .collection("user_activity_logs")
            .find({})
            .sort({ createdAt: -1, timestamp: -1, time: -1 })
            .limit(50)
            .toArray();

        const productLogs = await mongoDb
            .collection("product_activity_logs")
            .find({})
            .sort({ createdAt: -1, timestamp: -1, time: -1 })
            .limit(50)
            .toArray();

        const orderPaymentLogs = await mongoDb
            .collection("order_payment_logs")
            .find({})
            .sort({ createdAt: -1, timestamp: -1, time: -1 })
            .limit(50)
            .toArray();

        const deliveryLogs = await mongoDb
            .collection("delivery_status_logs")
            .find({})
            .sort({ createdAt: -1, timestamp: -1, time: -1 })
            .limit(50)
            .toArray();

        const formattedUserLogs = userLogs.map(log => ({
            type: "USER",
            activity: log.activity || log.action || "USER_ACTIVITY",
            username: log.username || "N/A",
            role: log.role || "N/A",
            description: log.description || log.message || "User activity",
            status: log.status || "SUCCESS",
            time: log.createdAt || log.timestamp || log.time || new Date()
        }));

        const formattedProductLogs = productLogs.map(log => ({
            type: "PRODUCT",
            activity: log.activity || "PRODUCT_ACTIVITY",
            username: log.username || "N/A",
            role: log.role || "CUSTOMER",
            description: log.description || "Product activity",
            status: log.status || "SUCCESS",
            time: log.createdAt || log.timestamp || log.time || new Date()
        }));

        const formattedOrderPaymentLogs = orderPaymentLogs.map(log => ({
            type: "ORDER / PAYMENT",
            activity: log.activity || log.action || "ORDER_PAYMENT_ACTIVITY",
            username: log.username || "N/A",
            role: log.role || "CUSTOMER",
            description: log.description || log.message || "Order or payment activity",
            status: log.status || "SUCCESS",
            time: log.createdAt || log.timestamp || log.time || new Date()
        }));

        const formattedDeliveryLogs = deliveryLogs.map(log => ({
            type: "DELIVERY",
            activity: log.activity || log.action || "DELIVERY_ACTIVITY",
            username: log.username || "N/A",
            role: log.role || "ADMIN",
            description: log.description || log.message || "Delivery status activity",
            status: log.status || "SUCCESS",
            time: log.createdAt || log.timestamp || log.time || new Date()
        }));

        const allLogs = [
            ...formattedUserLogs,
            ...formattedProductLogs,
            ...formattedOrderPaymentLogs,
            ...formattedDeliveryLogs
        ].sort((a, b) => new Date(b.time) - new Date(a.time));

        res.json({
            success: true,
            logs: allLogs
        });

    } catch (error) {
        console.error("Admin logs loading error:", error);

        res.status(500).json({
            success: false,
            error: "Admin logs could not be loaded."
        });
    }
});

// Admin - Get All Categories API
app.get("/api/admin/categories", async (req, res) => {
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
            {
                outFormat: oracledb.OUT_FORMAT_OBJECT
            }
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


// Admin - Add Product API
app.post("/api/admin/products", async (req, res) => {
    let connection;

    const {
        sellerId,
        categoryId,
        productName,
        description,
        price,
        stockQuantity,
        status
    } = req.body;

    if (!sellerId || !categoryId || !productName || !price) {
        return res.status(400).json({
            success: false,
            message: "Seller, category, product name and price are required"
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
                (seller_id, category_id, product_name, description, price, stock_quantity, status)
             VALUES 
                (:sellerId, :categoryId, :productName, :description, :price, :stockQuantity, :status)`,
            {
                sellerId: Number(sellerId),
                categoryId: Number(categoryId),
                productName,
                description: description || null,
                price: Number(price),
                stockQuantity: Number(stockQuantity) || 0,
                status: status || "ACTIVE"
            },
            {
                autoCommit: true
            }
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

// Admin - Update Product Status API
app.put("/api/admin/products/:productId/status", async (req, res) => {
    let connection;

    const productId = Number(req.params.productId);
    const { status } = req.body;

    if (!productId) {
        return res.status(400).json({
            success: false,
            message: "Product ID is required"
        });
    }

    if (!status || !["ACTIVE", "INACTIVE"].includes(status)) {
        return res.status(400).json({
            success: false,
            message: "Valid status is required"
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
             SET status = :status
             WHERE product_id = :productId`,
            {
                status,
                productId
            },
            {
                autoCommit: true
            }
        );

        if (result.rowsAffected === 0) {
            return res.status(404).json({
                success: false,
                message: "Product not found"
            });
        }

        res.json({
            success: true,
            message: "Product status updated successfully"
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

// Admin - Update Seller Status API
app.put("/api/admin/sellers/:sellerId/status", async (req, res) => {
    let connection;

    const sellerId = Number(req.params.sellerId);
    const { status } = req.body;

    const allowedStatuses = ["APPROVED", "PENDING", "BLOCKED", "INACTIVE"];

    if (!sellerId) {
        return res.status(400).json({
            success: false,
            message: "Seller ID is required"
        });
    }

    if (!status || !allowedStatuses.includes(status)) {
        return res.status(400).json({
            success: false,
            message: "Valid seller status is required"
        });
    }

    try {
        connection = await oracledb.getConnection({
            user: process.env.ORACLE_USER,
            password: process.env.ORACLE_PASSWORD,
            connectString: process.env.ORACLE_CONNECT_STRING
        });

        await connection.execute(
            `UPDATE sellers
             SET status = :status
             WHERE seller_id = :sellerId`,
            {
                status,
                sellerId
            }
        );

        let userStatus = "ACTIVE";

        if (status === "BLOCKED" || status === "INACTIVE" || status === "PENDING") {
            userStatus = "INACTIVE";
        }

        await connection.execute(
            `UPDATE user_accounts
             SET status = :userStatus
             WHERE seller_id = :sellerId
             AND role = 'SELLER'`,
            {
                userStatus,
                sellerId
            }
        );

        await connection.commit();

        res.json({
            success: true,
            message: "Seller status updated successfully"
        });

    } catch (error) {
        if (connection) {
            await connection.rollback();
        }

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

// Admin - Update Customer Status API
app.put("/api/admin/customers/:customerId/status", async (req, res) => {
    let connection;

    const customerId = Number(req.params.customerId);
    const { status } = req.body;

    const allowedStatuses = ["ACTIVE", "INACTIVE", "BLOCKED"];

    if (!customerId) {
        return res.status(400).json({
            success: false,
            message: "Customer ID is required"
        });
    }

    if (!status || !allowedStatuses.includes(status)) {
        return res.status(400).json({
            success: false,
            message: "Valid customer status is required"
        });
    }

    try {
        connection = await oracledb.getConnection({
            user: process.env.ORACLE_USER,
            password: process.env.ORACLE_PASSWORD,
            connectString: process.env.ORACLE_CONNECT_STRING
        });

        await connection.execute(
            `UPDATE customers
             SET status = :status
             WHERE customer_id = :customerId`,
            {
                status,
                customerId
            }
        );

        let userStatus = status === "ACTIVE" ? "ACTIVE" : "INACTIVE";

        await connection.execute(
            `UPDATE user_accounts
             SET status = :userStatus
             WHERE customer_id = :customerId
             AND role = 'CUSTOMER'`,
            {
                userStatus,
                customerId
            }
        );

        await connection.commit();

        res.json({
            success: true,
            message: "Customer status updated successfully"
        });

    } catch (error) {
        if (connection) {
            await connection.rollback();
        }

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


// Server start - always keep this at the bottom
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});