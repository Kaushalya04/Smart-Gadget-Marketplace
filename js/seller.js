document.addEventListener("DOMContentLoaded", function () {
    loadSellerDashboard();
});

function getCurrentSellerName() {
    let loggedUser = localStorage.getItem("loggedUser");

    if (loggedUser) {
        let users = JSON.parse(localStorage.getItem("users")) || [];
        let sellerUser = users.find(user => user.username === loggedUser && user.role === "SELLER");

        if (sellerUser) {
            return sellerUser.fullName || sellerUser.username;
        }
    }

    return "Tech World";
}

function getSellerProducts() {
    let products = JSON.parse(localStorage.getItem("sellerProducts"));

    if (products && products.length > 0) {
        return products;
    }

    let defaultProducts = [
        {
            id: 1,
            name: "Samsung Galaxy A15",
            category: "Smartphones",
            price: 85000,
            stock: 12,
            seller: "Tech World",
            image: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=800&q=80"
        },
        {
            id: 2,
            name: "HP Laptop i5",
            category: "Laptops",
            price: 185000,
            stock: 6,
            seller: "Tech World",
            image: "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=800&q=80"
        },
        {
            id: 3,
            name: "Gaming Mouse",
            category: "Accessories",
            price: 9500,
            stock: 4,
            seller: "Tech World",
            image: "https://images.unsplash.com/photo-1527814050087-3793815479db?auto=format&fit=crop&w=800&q=80"
        }
    ];

    localStorage.setItem("sellerProducts", JSON.stringify(defaultProducts));
    return defaultProducts;
}

function saveSellerProducts(products) {
    localStorage.setItem("sellerProducts", JSON.stringify(products));
}

function loadSellerDashboard() {
    const sellerProductGrid = document.getElementById("sellerProductGrid");

    if (!sellerProductGrid) return;

    let sellerName = getCurrentSellerName();

    const sellerNameText = document.getElementById("sellerNameText");
    if (sellerNameText) sellerNameText.textContent = sellerName;

    renderSellerProducts();
    renderSellerOrders();
    updateSellerSummary();
}

function renderSellerProducts() {
    const sellerProductGrid = document.getElementById("sellerProductGrid");
    const sellerProductText = document.getElementById("sellerProductText");

    if (!sellerProductGrid) return;

    let products = getSellerProducts();

    sellerProductGrid.innerHTML = "";

    if (products.length === 0) {
        sellerProductGrid.innerHTML = `
            <div class="empty-seller-box">
                <h3>No products added</h3>
                <p>Add your first product using the form above.</p>
            </div>
        `;

        if (sellerProductText) sellerProductText.textContent = "0 Products";
        return;
    }

    products.forEach(product => {
        let stockStatus = getSellerStockStatus(product.stock);
        let stockClass = getSellerStockClass(product.stock);

        sellerProductGrid.innerHTML += `
            <div class="seller-product-card">
                <img src="${product.image}" alt="${product.name}" class="seller-product-img">

                <div class="seller-product-body">
                    <span class="seller-status seller-info">${product.category}</span>
                    <h4>${product.name}</h4>
                    <p>Seller: ${product.seller}</p>
                    <p class="seller-product-price">Rs. ${Number(product.price).toLocaleString()}</p>
                    <span class="seller-status ${stockClass}">${stockStatus}</span>

                    <div class="seller-product-actions">
                        <button class="seller-small-btn seller-edit-btn" onclick="editSellerProduct(${product.id})">
                            Edit
                        </button>

                        <button class="seller-small-btn seller-delete-btn" onclick="deleteSellerProduct(${product.id})">
                            Delete
                        </button>
                    </div>
                </div>
            </div>
        `;
    });

    if (sellerProductText) {
        sellerProductText.textContent = products.length + " Products";
    }
}

function addSellerProduct() {
    let name = document.getElementById("sellerProductName").value.trim();
    let category = document.getElementById("sellerProductCategory").value;
    let price = document.getElementById("sellerProductPrice").value.trim();
    let stock = document.getElementById("sellerProductStock").value.trim();
    let image = document.getElementById("sellerProductImage").value.trim();
    const imageUrl = document.getElementById("sellerAddProductImage").value.trim();

    if (name === "" || category === "" || price === "" || stock === "") {
        alert("Please fill product name, category, price and stock.");
        return;
    }

    if (Number(price) <= 0 || Number(stock) < 0) {
        alert("Please enter valid price and stock values.");
        return;
    }

    if (image === "") {
        image = "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=800&q=80";
    }

    let products = getSellerProducts();

    let newProduct = {
        id: Date.now(),
        name: name,
        category: category,
        price: Number(price),
        stock: Number(stock),
        seller: getCurrentSellerName(),
        image: image
    };

    products.push(newProduct);
    saveSellerProducts(products);

    document.getElementById("sellerProductName").value = "";
    document.getElementById("sellerProductCategory").value = "";
    document.getElementById("sellerProductPrice").value = "";
    document.getElementById("sellerProductStock").value = "";
    document.getElementById("sellerProductImage").value = "";

    alert("Product added successfully.");

    renderSellerProducts();
    updateSellerSummary();
}

function editSellerProduct(productId) {
    let products = getSellerProducts();
    let product = products.find(item => item.id === productId);

    if (!product) {
        alert("Product not found.");
        return;
    }

    let newPrice = prompt("Enter new price for " + product.name, product.price);
    let newStock = prompt("Enter new stock quantity for " + product.name, product.stock);

    if (newPrice === null || newStock === null) return;

    if (Number(newPrice) <= 0 || Number(newStock) < 0) {
        alert("Invalid price or stock.");
        return;
    }

    product.price = Number(newPrice);
    product.stock = Number(newStock);

    saveSellerProducts(products);

    alert("Product updated successfully.");

    renderSellerProducts();
    updateSellerSummary();
}

function deleteSellerProduct(productId) {
    let confirmDelete = confirm("Are you sure you want to delete this product?");

    if (!confirmDelete) return;

    let products = getSellerProducts();
    products = products.filter(item => item.id !== productId);

    saveSellerProducts(products);

    alert("Product deleted successfully.");

    renderSellerProducts();
    updateSellerSummary();
}

function getSellerStockStatus(stock) {
    if (Number(stock) === 0) {
        return "Out of Stock";
    }

    if (Number(stock) <= 5) {
        return "Low Stock";
    }

    return "In Stock";
}

function getSellerStockClass(stock) {
    if (Number(stock) === 0) {
        return "seller-danger";
    }

    if (Number(stock) <= 5) {
        return "seller-pending";
    }

    return "seller-success";
}

/* Seller Orders from customerOrders */
function getSellerOrders() {
    let orders = JSON.parse(localStorage.getItem("customerOrders")) || [];
    let sellerName = getCurrentSellerName();

    let sellerOrders = [];

    orders.forEach(order => {
        order.items.forEach(item => {
            if (item.seller === sellerName || sellerName === "Tech World") {
                sellerOrders.push({
                    orderId: order.orderId,
                    customerName: order.customerName,
                    productName: item.name,
                    quantity: item.quantity,
                    amount: item.price * item.quantity,
                    paymentStatus: order.paymentStatus,
                    orderStatus: order.orderStatus,
                    deliveryStatus: order.deliveryStatus
                });
            }
        });
    });

    return sellerOrders;
}

function renderSellerOrders() {
    const sellerOrdersTable = document.getElementById("sellerOrdersTable");

    if (!sellerOrdersTable) return;

    let sellerOrders = getSellerOrders();

    sellerOrdersTable.innerHTML = `
        <tr>
            <th>Order ID</th>
            <th>Customer</th>
            <th>Product</th>
            <th>Qty</th>
            <th>Amount</th>
            <th>Payment</th>
            <th>Status</th>
            <th>Action</th>
        </tr>
    `;

    if (sellerOrders.length === 0) {
        sellerOrdersTable.innerHTML += `
            <tr>
                <td colspan="8">No customer orders found for your products.</td>
            </tr>
        `;
        return;
    }

    sellerOrders.slice().reverse().forEach(order => {
        sellerOrdersTable.innerHTML += `
            <tr>
                <td><strong>${order.orderId}</strong></td>
                <td>${order.customerName}</td>
                <td>${order.productName}</td>
                <td>${order.quantity}</td>
                <td>Rs. ${order.amount.toLocaleString()}</td>
                <td>
                    <span class="seller-status ${getSellerOrderStatusClass(order.paymentStatus)}">
                        ${order.paymentStatus}
                    </span>
                </td>
                <td>
                    <span class="seller-status ${getSellerOrderStatusClass(order.deliveryStatus)}">
                        ${order.deliveryStatus}
                    </span>
                </td>
                <td>
                    <button class="seller-small-btn seller-edit-btn" onclick="viewSellerOrder('${order.orderId}')">
                        View
                    </button>
                </td>
            </tr>
        `;
    });
}

function getSellerOrderStatusClass(status) {
    if (status === "Success" || status === "Confirmed" || status === "Delivered") {
        return "seller-success";
    }

    if (status === "Pending" || status === "Processing" || status === "Refund Pending") {
        return "seller-pending";
    }

    if (status === "Shipped" || status === "Out for Delivery") {
        return "seller-info";
    }

    return "seller-danger";
}

function viewSellerOrder(orderId) {
    alert("Viewing seller order details for " + orderId);
}

function updateSellerSummary() {
    let products = getSellerProducts();
    let orders = getSellerOrders();

    let lowStock = products.filter(product => Number(product.stock) <= 5).length;

    let totalSales = orders.reduce((total, order) => {
        if (order.paymentStatus === "Success") {
            return total + order.amount;
        }
        return total;
    }, 0);

    let paidOrders = orders.filter(order => order.paymentStatus === "Success").length;
    let pendingOrders = orders.filter(order => order.paymentStatus === "Pending").length;
    let activeDeliveries = orders.filter(order =>
        order.deliveryStatus === "Processing" ||
        order.deliveryStatus === "Shipped" ||
        order.deliveryStatus === "Out for Delivery"
    ).length;

    setSellerText("sellerProductCount", products.length);
    setSellerText("sellerOrderCount", orders.length);
    setSellerText("sellerSalesTotal", "Rs. " + totalSales.toLocaleString());
    setSellerText("sellerLowStockCount", lowStock);

    setSellerText("sellerPaidOrderCount", paidOrders);
    setSellerText("sellerPendingOrderCount", pendingOrders);
    setSellerText("sellerDeliveryCount", activeDeliveries);
}

function setSellerText(id, value) {
    const element = document.getElementById(id);

    if (element) {
        element.textContent = value;
    }
}


/* SELLER PRODUCTS PAGE FUNCTIONS */
document.addEventListener("DOMContentLoaded", function () {
    loadSellerProductsPage();
});

function loadSellerProductsPage() {
    const productsTable = document.getElementById("sellerProductsPageTable");

    if (!productsTable) return;

    const sellerNameText = document.getElementById("sellerProductsNameText");

    if (sellerNameText) {
        sellerNameText.textContent = getCurrentSellerName();
    }

    renderSellerProductsPage();
    updateSellerProductsPageSummary();
}

function renderSellerProductsPage(productList = null) {
    const productsTable = document.getElementById("sellerProductsPageTable");
    const countText = document.getElementById("productsPageCountText");

    if (!productsTable) return;

    let products = productList || getSellerProducts();

    productsTable.innerHTML = `
        <tr>
            <th>Product</th>
            <th>Category</th>
            <th>Seller</th>
            <th>Price</th>
            <th>Stock</th>
            <th>Status</th>
            <th>Action</th>
        </tr>
    `;

    if (products.length === 0) {
        productsTable.innerHTML += `
            <tr>
                <td colspan="7">No products found.</td>
            </tr>
        `;

        if (countText) countText.textContent = "0 Products";
        return;
    }

    products.forEach(product => {
        let stockStatus = getSellerStockStatus(product.stock);
        let stockClass = getSellerStockClass(product.stock);

        productsTable.innerHTML += `
            <tr>
                <td>
                    <div class="seller-product-table-info">
                        <img src="${product.image}" alt="${product.name}">
                        <div>
                            <h4>${product.name}</h4>
                            <p>ID: ${product.id}</p>
                        </div>
                    </div>
                </td>

                <td>${product.category}</td>
                <td>${product.seller}</td>
                <td><strong>Rs. ${Number(product.price).toLocaleString()}</strong></td>
                <td>${product.stock}</td>
                <td><span class="seller-status ${stockClass}">${stockStatus}</span></td>

                <td>
                    <div class="seller-action-group">
                        <button class="seller-small-btn seller-edit-btn" onclick="editSellerProductFromPage(${product.id})">
                            Edit
                        </button>

                        <button class="seller-small-btn seller-delete-btn" onclick="deleteSellerProductFromPage(${product.id})">
                            Delete
                        </button>
                    </div>
                </td>
            </tr>
        `;
    });

    if (countText) {
        countText.textContent = products.length + " Products";
    }
}

function addSellerProductFromPage() {
    let name = document.getElementById("pageProductName").value.trim();
    let category = document.getElementById("pageProductCategory").value;
    let price = document.getElementById("pageProductPrice").value.trim();
    let stock = document.getElementById("pageProductStock").value.trim();
    let image = document.getElementById("pageProductImage").value.trim();

    if (name === "" || category === "" || price === "" || stock === "") {
        alert("Please fill product name, category, price and stock.");
        return;
    }

    if (Number(price) <= 0 || Number(stock) < 0) {
        alert("Please enter valid price and stock values.");
        return;
    }

    if (image === "") {
        image = "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=800&q=80";
    }

    let products = getSellerProducts();

    let newProduct = {
        id: Date.now(),
        name: name,
        category: category,
        price: Number(price),
        stock: Number(stock),
        seller: getCurrentSellerName(),
        image: image
    };

    products.push(newProduct);
    saveSellerProducts(products);

    document.getElementById("pageProductName").value = "";
    document.getElementById("pageProductCategory").value = "";
    document.getElementById("pageProductPrice").value = "";
    document.getElementById("pageProductStock").value = "";
    document.getElementById("pageProductImage").value = "";

    alert("Product added successfully.");

    renderSellerProductsPage();
    updateSellerProductsPageSummary();

    if (typeof renderSellerProducts === "function") {
        renderSellerProducts();
    }

    if (typeof updateSellerSummary === "function") {
        updateSellerSummary();
    }
}

function filterSellerProductsPage() {
    let searchText = document.getElementById("sellerProductSearch").value.toLowerCase();
    let categoryFilter = document.getElementById("sellerProductCategoryFilter").value;
    let stockFilter = document.getElementById("sellerProductStockFilter").value;

    let products = getSellerProducts();

    let filteredProducts = products.filter(product => {
        let matchesSearch =
            product.name.toLowerCase().includes(searchText) ||
            product.category.toLowerCase().includes(searchText) ||
            product.seller.toLowerCase().includes(searchText);

        let matchesCategory =
            categoryFilter === "ALL" || product.category === categoryFilter;

        let stockStatus = getSellerStockStatus(product.stock);

        let matchesStock = true;

        if (stockFilter === "IN") {
            matchesStock = stockStatus === "In Stock";
        } else if (stockFilter === "LOW") {
            matchesStock = stockStatus === "Low Stock";
        } else if (stockFilter === "OUT") {
            matchesStock = stockStatus === "Out of Stock";
        }

        return matchesSearch && matchesCategory && matchesStock;
    });

    renderSellerProductsPage(filteredProducts);
}

function editSellerProductFromPage(productId) {
    let products = getSellerProducts();
    let product = products.find(item => item.id === productId);

    if (!product) {
        alert("Product not found.");
        return;
    }

    let newPrice = prompt("Enter new price for " + product.name, product.price);
    let newStock = prompt("Enter new stock quantity for " + product.name, product.stock);

    if (newPrice === null || newStock === null) return;

    if (Number(newPrice) <= 0 || Number(newStock) < 0) {
        alert("Invalid price or stock.");
        return;
    }

    product.price = Number(newPrice);
    product.stock = Number(newStock);

    saveSellerProducts(products);

    alert("Product updated successfully.");

    renderSellerProductsPage();
    updateSellerProductsPageSummary();

    if (typeof renderSellerProducts === "function") {
        renderSellerProducts();
    }

    if (typeof updateSellerSummary === "function") {
        updateSellerSummary();
    }
}

function deleteSellerProductFromPage(productId) {
    let confirmDelete = confirm("Are you sure you want to delete this product?");

    if (!confirmDelete) return;

    let products = getSellerProducts();
    products = products.filter(item => item.id !== productId);

    saveSellerProducts(products);

    alert("Product deleted successfully.");

    renderSellerProductsPage();
    updateSellerProductsPageSummary();

    if (typeof renderSellerProducts === "function") {
        renderSellerProducts();
    }

    if (typeof updateSellerSummary === "function") {
        updateSellerSummary();
    }
}

function updateSellerProductsPageSummary() {
    let products = getSellerProducts();

    let inStock = products.filter(product => Number(product.stock) > 5).length;
    let lowStock = products.filter(product => Number(product.stock) > 0 && Number(product.stock) <= 5).length;
    let outStock = products.filter(product => Number(product.stock) === 0).length;

    setSellerText("productsPageTotal", products.length);
    setSellerText("productsPageInStock", inStock);
    setSellerText("productsPageLowStock", lowStock);
    setSellerText("productsPageOutStock", outStock);
}

/* SELLER ORDERS PAGE FUNCTIONS */
document.addEventListener("DOMContentLoaded", function () {
    loadSellerOrdersPage();
});

function loadSellerOrdersPage() {
    const ordersTable = document.getElementById("sellerOrdersPageTable");

    if (!ordersTable) return;

    const sellerNameText = document.getElementById("sellerOrdersNameText");

    if (sellerNameText) {
        sellerNameText.textContent = getCurrentSellerName();
    }

    renderSellerOrdersPage();
    updateSellerOrdersPageSummary();
}

function renderSellerOrdersPage(orderList = null) {
    const ordersTable = document.getElementById("sellerOrdersPageTable");
    const countText = document.getElementById("ordersPageCountText");

    if (!ordersTable) return;

    let orders = orderList || getSellerOrders();

    ordersTable.innerHTML = `
        <tr>
            <th>Order ID</th>
            <th>Customer</th>
            <th>Product</th>
            <th>Qty</th>
            <th>Amount</th>
            <th>Payment</th>
            <th>Delivery</th>
            <th>Action</th>
        </tr>
    `;

    if (orders.length === 0) {
        ordersTable.innerHTML += `
            <tr>
                <td colspan="8">No customer orders found for your products.</td>
            </tr>
        `;

        if (countText) countText.textContent = "0 Orders";
        return;
    }

    orders.slice().reverse().forEach(order => {
        ordersTable.innerHTML += `
            <tr>
                <td><strong>${order.orderId}</strong></td>
                <td>${order.customerName}</td>
                <td>${order.productName}</td>
                <td>${order.quantity}</td>
                <td><strong>Rs. ${order.amount.toLocaleString()}</strong></td>

                <td>
                    <span class="seller-status ${getSellerOrderStatusClass(order.paymentStatus)}">
                        ${order.paymentStatus}
                    </span>
                </td>

                <td>
                    <span class="seller-status ${getSellerOrderStatusClass(order.deliveryStatus)}">
                        ${order.deliveryStatus}
                    </span>
                </td>

                <td>
                    <div class="seller-order-action-box">
                        <button class="seller-small-btn seller-view-btn" onclick="viewSellerOrderDetails('${order.orderId}')">
                            View
                        </button>

                        <button class="seller-small-btn seller-process-btn" onclick="markSellerOrderProcessing('${order.orderId}')">
                            Processing
                        </button>

                        <button class="seller-small-btn seller-ship-btn" onclick="markSellerOrderShipped('${order.orderId}')">
                            Shipped
                        </button>
                    </div>
                </td>
            </tr>
        `;
    });

    if (countText) {
        countText.textContent = orders.length + " Orders";
    }
}

function filterSellerOrdersPage() {
    let searchText = document.getElementById("sellerOrderSearch").value.toLowerCase();
    let orderStatusFilter = document.getElementById("sellerOrderStatusFilter").value;
    let paymentStatusFilter = document.getElementById("sellerPaymentStatusFilter").value;

    let orders = getSellerOrders();

    let filteredOrders = orders.filter(order => {
        let matchesSearch =
            order.orderId.toLowerCase().includes(searchText) ||
            order.customerName.toLowerCase().includes(searchText) ||
            order.productName.toLowerCase().includes(searchText);

        let matchesOrderStatus =
            orderStatusFilter === "ALL" ||
            order.orderStatus === orderStatusFilter ||
            order.deliveryStatus === orderStatusFilter;

        let matchesPayment =
            paymentStatusFilter === "ALL" ||
            order.paymentStatus === paymentStatusFilter;

        return matchesSearch && matchesOrderStatus && matchesPayment;
    });

    renderSellerOrdersPage(filteredOrders);
}

function updateSellerOrdersPageSummary() {
    let orders = getSellerOrders();

    let paidOrders = orders.filter(order => order.paymentStatus === "Success").length;

    let pendingOrders = orders.filter(order =>
        order.deliveryStatus === "Processing" ||
        order.paymentStatus === "Pending"
    ).length;

    let deliveryOrders = orders.filter(order =>
        order.deliveryStatus === "Processing" ||
        order.deliveryStatus === "Shipped" ||
        order.deliveryStatus === "Out for Delivery"
    ).length;

    setSellerText("ordersPageTotal", orders.length);
    setSellerText("ordersPagePaid", paidOrders);
    setSellerText("ordersPagePending", pendingOrders);
    setSellerText("ordersPageDelivery", deliveryOrders);
}

function viewSellerOrderDetails(orderId) {
    let allOrders = JSON.parse(localStorage.getItem("customerOrders")) || [];
    let order = allOrders.find(item => item.orderId === orderId);

    if (!order) {
        alert("Order not found.");
        return;
    }

    let productNames = order.items.map(item => {
        return item.name + " x " + item.quantity;
    }).join(", ");

    alert(
        "Order ID: " + order.orderId +
        "\nCustomer: " + order.customerName +
        "\nPhone: " + order.phone +
        "\nCity: " + order.city +
        "\nProducts: " + productNames +
        "\nPayment: " + order.paymentStatus +
        "\nDelivery: " + order.deliveryStatus +
        "\nTotal: Rs. " + order.total.toLocaleString()
    );
}

function markSellerOrderProcessing(orderId) {
    updateSellerOrderDeliveryStatus(orderId, "Processing");
}

function markSellerOrderShipped(orderId) {
    updateSellerOrderDeliveryStatus(orderId, "Shipped");
}

function updateSellerOrderDeliveryStatus(orderId, newStatus) {
    let allOrders = JSON.parse(localStorage.getItem("customerOrders")) || [];

    let order = allOrders.find(item => item.orderId === orderId);

    if (!order) {
        alert("Order not found.");
        return;
    }

    if (order.orderStatus === "Cancelled") {
        alert("Cancelled orders cannot be updated.");
        return;
    }

    order.deliveryStatus = newStatus;

    if (newStatus === "Processing") {
        order.orderStatus = "Processing";
    }

    if (newStatus === "Shipped") {
        order.orderStatus = "Shipped";
    }

    localStorage.setItem("customerOrders", JSON.stringify(allOrders));

    alert("Order " + orderId + " updated to " + newStatus + ".");

    renderSellerOrdersPage();
    updateSellerOrdersPageSummary();

    if (typeof renderSellerOrders === "function") {
        renderSellerOrders();
    }

    if (typeof updateSellerSummary === "function") {
        updateSellerSummary();
    }
}


/* SELLER SALES PAGE FUNCTIONS */
document.addEventListener("DOMContentLoaded", function () {
    loadSellerSalesPage();
});

function loadSellerSalesPage() {
    const salesTable = document.getElementById("sellerSalesProductTable");

    if (!salesTable) return;

    const sellerNameText = document.getElementById("sellerSalesNameText");

    if (sellerNameText) {
        sellerNameText.textContent = getCurrentSellerName();
    }

    updateSellerSalesSummary();
    renderSellerProductSalesTable();
    updateSellerPaymentSummary();
}

function updateSellerSalesSummary() {
    let orders = getSellerOrders();

    let totalRevenue = orders.reduce((total, order) => {
        if (order.paymentStatus === "Success") {
            return total + order.amount;
        }
        return total;
    }, 0);

    let paidOrders = orders.filter(order => order.paymentStatus === "Success").length;
    let pendingPayments = orders.filter(order => order.paymentStatus === "Pending").length;

    let totalQuantity = orders.reduce((total, order) => {
        return total + Number(order.quantity);
    }, 0);

    let activeDeliveries = orders.filter(order =>
        order.deliveryStatus === "Processing" ||
        order.deliveryStatus === "Shipped" ||
        order.deliveryStatus === "Out for Delivery"
    ).length;

    let topProduct = getSellerTopProductName(orders);

    setSellerText("salesPageRevenue", "Rs. " + totalRevenue.toLocaleString());
    setSellerText("salesPagePaidOrders", paidOrders);
    setSellerText("salesPagePendingPayments", pendingPayments);
    setSellerText("salesPageTopProduct", topProduct);

    setSellerText("salesOverviewOrders", orders.length);
    setSellerText("salesOverviewQuantity", totalQuantity);
    setSellerText("salesOverviewDeliveries", activeDeliveries);
}

function getSellerTopProductName(orders) {
    if (orders.length === 0) {
        return "-";
    }

    let productMap = {};

    orders.forEach(order => {
        if (!productMap[order.productName]) {
            productMap[order.productName] = 0;
        }

        productMap[order.productName] += Number(order.quantity);
    });

    let topProduct = "-";
    let topQty = 0;

    Object.keys(productMap).forEach(productName => {
        if (productMap[productName] > topQty) {
            topQty = productMap[productName];
            topProduct = productName;
        }
    });

    return topProduct;
}

function renderSellerProductSalesTable() {
    const salesTable = document.getElementById("sellerSalesProductTable");
    const countText = document.getElementById("salesProductCountText");

    if (!salesTable) return;

    let orders = getSellerOrders();

    let productSales = {};

    orders.forEach(order => {
        if (!productSales[order.productName]) {
            productSales[order.productName] = {
                productName: order.productName,
                orderCount: 0,
                soldQty: 0,
                revenue: 0
            };
        }

        productSales[order.productName].orderCount += 1;
        productSales[order.productName].soldQty += Number(order.quantity);

        if (order.paymentStatus === "Success") {
            productSales[order.productName].revenue += Number(order.amount);
        }
    });

    let salesArray = Object.values(productSales);

    salesTable.innerHTML = `
        <tr>
            <th>Product</th>
            <th>Orders</th>
            <th>Sold Qty</th>
            <th>Revenue</th>
            <th>Status</th>
        </tr>
    `;

    if (salesArray.length === 0) {
        salesTable.innerHTML += `
            <tr>
                <td colspan="5">No sales records found yet.</td>
            </tr>
        `;

        if (countText) countText.textContent = "0 Products";
        return;
    }

    salesArray.forEach(item => {
        let statusText = item.revenue > 0 ? "Selling" : "No Paid Sales";
        let statusClass = item.revenue > 0 ? "seller-success" : "seller-pending";

        salesTable.innerHTML += `
            <tr>
                <td><strong>${item.productName}</strong></td>
                <td>${item.orderCount}</td>
                <td>${item.soldQty}</td>
                <td><strong>Rs. ${item.revenue.toLocaleString()}</strong></td>
                <td><span class="seller-status ${statusClass}">${statusText}</span></td>
            </tr>
        `;
    });

    if (countText) {
        countText.textContent = salesArray.length + " Products";
    }
}

function updateSellerPaymentSummary() {
    let orders = getSellerOrders();

    let success = orders.filter(order => order.paymentStatus === "Success").length;
    let pending = orders.filter(order => order.paymentStatus === "Pending").length;
    let failed = orders.filter(order => order.paymentStatus === "Failed").length;
    let refund = orders.filter(order => order.paymentStatus === "Refund Pending").length;

    setSellerText("salesPaymentSuccess", success);
    setSellerText("salesPaymentPending", pending);
    setSellerText("salesPaymentFailed", failed);
    setSellerText("salesPaymentRefund", refund);
}

function generateSellerSalesReport() {
    let period = document.getElementById("sellerSalesPeriod").value;
    let type = document.getElementById("sellerSalesType").value;

    alert("Generating seller sales report: " + type + " for " + period + ".");
}

function exportSellerSalesReport() {
    alert("Seller sales report export will be connected to backend later.");
}

/* SELLER PROFILE PAGE FUNCTIONS */

document.addEventListener("DOMContentLoaded", function () {
    loadSellerProfilePage();
});

function getSellerProfileData() {
    let savedProfile = JSON.parse(localStorage.getItem("sellerProfile"));

    if (savedProfile) {
        return savedProfile;
    }

    let loggedUsername = localStorage.getItem("loggedUser") || "seller";
    let users = JSON.parse(localStorage.getItem("users")) || [];
    let sellerUser = users.find(item => item.username === loggedUsername && item.role === "SELLER");

    if (sellerUser) {
        return {
            shopName: sellerUser.fullName || "Seller Store",
            ownerName: sellerUser.fullName || "Seller Owner",
            email: sellerUser.email || "seller@email.com",
            phone: "",
            city: "",
            businessType: "Electronics Store",
            address: "",
            description: "",
            password: sellerUser.password || ""
        };
    }

    return {
        shopName: "Tech World",
        ownerName: "Seller Owner",
        email: "seller@email.com",
        phone: "",
        city: "",
        businessType: "Electronics Store",
        address: "",
        description: "",
        password: ""
    };
}

function loadSellerProfilePage() {
    const sellerShopName = document.getElementById("sellerShopName");

    if (!sellerShopName) return;

    let profile = getSellerProfileData();

    // Display card
    setSellerText("sellerProfileTopName", profile.shopName);
    setSellerText("sellerDisplayShopName", profile.shopName);
    setSellerText("sellerDisplayEmail", profile.email);
    setSellerText("sellerDisplayOwner", profile.ownerName);
    setSellerText("sellerDisplayPhone", profile.phone || "Not added");
    setSellerText("sellerDisplayCity", profile.city || "Not added");
    setSellerText("sellerDisplayAddress", profile.address || "Not added");

    // Form values
    document.getElementById("sellerShopName").value = profile.shopName || "";
    document.getElementById("sellerOwnerName").value = profile.ownerName || "";
    document.getElementById("sellerEmail").value = profile.email || "";
    document.getElementById("sellerPhone").value = profile.phone || "";
    document.getElementById("sellerCity").value = profile.city || "";
    document.getElementById("sellerBusinessType").value = profile.businessType || "Electronics Store";
    document.getElementById("sellerAddress").value = profile.address || "";
    document.getElementById("sellerDescription").value = profile.description || "";

    updateSellerProfileSummary();
}

function saveSellerProfile() {
    let shopName = document.getElementById("sellerShopName").value.trim();
    let ownerName = document.getElementById("sellerOwnerName").value.trim();
    let email = document.getElementById("sellerEmail").value.trim();
    let phone = document.getElementById("sellerPhone").value.trim();
    let city = document.getElementById("sellerCity").value.trim();
    let businessType = document.getElementById("sellerBusinessType").value;
    let address = document.getElementById("sellerAddress").value.trim();
    let description = document.getElementById("sellerDescription").value.trim();

    if (shopName === "" || ownerName === "" || email === "") {
        alert("Please fill shop name, owner name and email.");
        return;
    }

    let oldProfile = getSellerProfileData();

    let updatedProfile = {
        shopName: shopName,
        ownerName: ownerName,
        email: email,
        phone: phone,
        city: city,
        businessType: businessType,
        address: address,
        description: description,
        password: oldProfile.password || ""
    };

    localStorage.setItem("sellerProfile", JSON.stringify(updatedProfile));
    localStorage.setItem("loggedUser", shopName);

    let users = JSON.parse(localStorage.getItem("users")) || [];
    let userIndex = users.findIndex(item => item.role === "SELLER");

    if (userIndex !== -1) {
        users[userIndex].fullName = shopName;
        users[userIndex].email = email;
        users[userIndex].username = shopName;
        localStorage.setItem("users", JSON.stringify(users));
    }

    alert("Seller profile updated successfully.");
    loadSellerProfilePage();
}

function changeSellerPassword() {
    let currentPassword = document.getElementById("sellerCurrentPassword").value.trim();
    let newPassword = document.getElementById("sellerNewPassword").value.trim();
    let confirmPassword = document.getElementById("sellerConfirmPassword").value.trim();

    if (currentPassword === "" || newPassword === "" || confirmPassword === "") {
        alert("Please fill all password fields.");
        return;
    }

    if (newPassword.length < 4) {
        alert("New password should have at least 4 characters.");
        return;
    }

    if (newPassword !== confirmPassword) {
        alert("New password and confirm password do not match.");
        return;
    }

    let profile = getSellerProfileData();

    if (profile.password && currentPassword !== profile.password) {
        alert("Current password is incorrect.");
        return;
    }

    profile.password = newPassword;
    localStorage.setItem("sellerProfile", JSON.stringify(profile));

    let users = JSON.parse(localStorage.getItem("users")) || [];
    let userIndex = users.findIndex(item => item.role === "SELLER");

    if (userIndex !== -1) {
        users[userIndex].password = newPassword;
        localStorage.setItem("users", JSON.stringify(users));
    }

    document.getElementById("sellerCurrentPassword").value = "";
    document.getElementById("sellerNewPassword").value = "";
    document.getElementById("sellerConfirmPassword").value = "";

    alert("Seller password changed successfully.");
}

function updateSellerProfileSummary() {
    let products = getSellerProducts();
    let orders = getSellerOrders();

    let totalSales = orders.reduce((total, order) => {
        if (order.paymentStatus === "Success") {
            return total + order.amount;
        }
        return total;
    }, 0);

    setSellerText("sellerProfileProducts", products.length);
    setSellerText("sellerProfileOrders", orders.length);
    setSellerText("sellerProfileSales", "Rs. " + totalSales.toLocaleString());
}
/* SELLER DASHBOARD FIX */
document.addEventListener("DOMContentLoaded", function () {
    loadSellerDashboardFixed();
});

function loadSellerDashboardFixed() {
    const dashboardSellerProducts = document.getElementById("dashboardSellerProducts");

    if (!dashboardSellerProducts) return;

    let products = JSON.parse(localStorage.getItem("sellerProducts")) || [];

    if (products.length === 0) {
        products = [
            {
                id: 1,
                name: "Samsung Galaxy A15",
                category: "Smartphones",
                price: 85000,
                stock: 12,
                seller: "Tech World",
                image: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=800&q=80"
            },
            {
                id: 2,
                name: "HP Laptop i5",
                category: "Laptops",
                price: 185000,
                stock: 6,
                seller: "Tech World",
                image: "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=800&q=80"
            },
            {
                id: 3,
                name: "Gaming Mouse",
                category: "Accessories",
                price: 9500,
                stock: 4,
                seller: "Tech World",
                image: "https://images.unsplash.com/photo-1527814050087-3793815479db?auto=format&fit=crop&w=800&q=80"
            }
        ];

        localStorage.setItem("sellerProducts", JSON.stringify(products));
    }

    let orders = JSON.parse(localStorage.getItem("customerOrders")) || [];

    let sellerOrders = [];

    orders.forEach(order => {
        order.items.forEach(item => {
            sellerOrders.push({
                orderId: order.orderId,
                customerName: order.customerName,
                productName: item.name,
                quantity: item.quantity,
                amount: item.price * item.quantity,
                paymentStatus: order.paymentStatus,
                deliveryStatus: order.deliveryStatus
            });
        });
    });

    let lowStock = products.filter(product => Number(product.stock) <= 5).length;

    let revenue = sellerOrders.reduce((total, order) => {
        if (order.paymentStatus === "Success") {
            return total + order.amount;
        }
        return total;
    }, 0);

    document.getElementById("dashboardSellerProducts").textContent = products.length;
    document.getElementById("dashboardSellerOrders").textContent = sellerOrders.length;
    document.getElementById("dashboardSellerRevenue").textContent = "Rs. " + revenue.toLocaleString();
    document.getElementById("dashboardSellerLowStock").textContent = lowStock;

    loadDashboardRecentSellerOrders(sellerOrders);
    loadDashboardStockAlerts(products);
}

function loadDashboardRecentSellerOrders(orders) {
    const box = document.getElementById("dashboardSellerRecentOrders");

    if (!box) return;

    box.innerHTML = "";

    if (orders.length === 0) {
        box.innerHTML = `
            <div class="seller-dashboard-empty-box">
                <h3>No recent orders</h3>
                <p>No customer orders received yet.</p>
                <a href="seller-orders.html">View Orders</a>
            </div>
        `;
        return;
    }

    orders.slice().reverse().slice(0, 4).forEach(order => {
        box.innerHTML += `
            <div class="seller-dashboard-order-box">
                <div class="seller-dashboard-order-top">
                    <div>
                        <h4>${order.orderId}</h4>
                        <p>${order.customerName} • ${order.productName}</p>
                    </div>

                    <span class="seller-status seller-info">
                        ${order.deliveryStatus}
                    </span>
                </div>

                <div class="seller-dashboard-order-bottom">
                    <strong>Rs. ${order.amount.toLocaleString()}</strong>
                    <a href="seller-orders.html">Manage</a>
                </div>
            </div>
        `;
    });
}

function loadDashboardStockAlerts(products) {
    const box = document.getElementById("dashboardSellerStockAlerts");

    if (!box) return;

    let lowStockProducts = products.filter(product => Number(product.stock) <= 5);

    box.innerHTML = "";

    if (lowStockProducts.length === 0) {
        box.innerHTML = `
            <div class="seller-dashboard-empty-box">
                <h3>No stock alerts</h3>
                <p>All products have enough stock.</p>
                <a href="seller-products.html">Manage Products</a>
            </div>
        `;
        return;
    }

    lowStockProducts.forEach(product => {
        box.innerHTML += `
            <div class="seller-dashboard-stock-box">
                <img src="${product.image}" alt="${product.name}">

                <div>
                    <h4>${product.name}</h4>
                    <p>Low Stock</p>
                </div>

                <strong>${product.stock}</strong>
            </div>
        `;
    });
}
async function loadSellerDashboard() {
    const marker = document.getElementById("sellerTotalProducts");

    if (!marker) {
        return;
    }

    const sellerId = localStorage.getItem("sellerId");

    if (!sellerId) {
        alert("Please login as a seller first.");
        window.location.href = "../public/login.html";
        return;
    }

    try {
        const response = await fetch(`http://localhost:5000/api/seller/dashboard/${sellerId}`);
        const data = await response.json();

        if (!data.success || !data.dashboard) {
            alert("Seller dashboard data could not be loaded.");
            return;
        }

        const dashboard = data.dashboard;

        setSellerText("sellerTotalProducts", dashboard.TOTAL_PRODUCTS);
        setSellerText("sellerActiveProducts", dashboard.ACTIVE_PRODUCTS);
        setSellerText("sellerLowStockProducts", dashboard.LOW_STOCK_PRODUCTS);
        setSellerText("sellerTotalOrders", dashboard.TOTAL_ORDERS);
        setSellerText("sellerConfirmedOrders", dashboard.CONFIRMED_ORDERS);

        setSellerText(
            "sellerTotalSales",
            "Rs. " + Number(dashboard.TOTAL_SALES).toLocaleString()
        );

        setSellerText("sellerCurrentId", sellerId);

        const loggedUser = localStorage.getItem("loggedUser") || "Seller User";
        setSellerText("sellerDashboardName", loggedUser);

    } catch (error) {
        console.error("Seller dashboard loading error:", error);
        alert("Backend server error. Please check backend server.");
    }
}

function setSellerText(elementId, value) {
    const element = document.getElementById(elementId);

    if (element) {
        element.textContent = value;
    }
}

document.addEventListener("DOMContentLoaded", loadSellerDashboard);


let sellerProductsData = [];

async function loadSellerProductsFromDB() {
    const tableBody = document.getElementById("sellerProductsTableBody");

    if (!tableBody) {
        return;
    }

    const sellerId = localStorage.getItem("sellerId");

    if (!sellerId) {
        alert("Please login as a seller first.");
        window.location.href = "../public/login.html";
        return;
    }

    const loggedUser = localStorage.getItem("loggedUser") || "Seller User";
    setSellerText("sellerProductsName", loggedUser);

    tableBody.innerHTML = `
        <tr>
            <td colspan="8">Loading products...</td>
        </tr>
    `;

    try {
        const response = await fetch(`http://localhost:5000/api/seller/products/${sellerId}`);
        const data = await response.json();

        if (!data.success || !Array.isArray(data.products)) {
            tableBody.innerHTML = `
                <tr>
                    <td colspan="8">Products could not be loaded.</td>
                </tr>
            `;
            return;
        }

        sellerProductsData = data.products;

        renderSellerProducts(sellerProductsData);
        updateSellerProductCards(sellerProductsData);

    } catch (error) {
        console.error("Seller products loading error:", error);

        tableBody.innerHTML = `
            <tr>
                <td colspan="8">Backend server error.</td>
            </tr>
        `;
    }
}

function renderSellerProducts(products) {
    const tableBody = document.getElementById("sellerProductsTableBody");

    if (!tableBody) {
        return;
    }

    tableBody.innerHTML = "";

    if (!products || products.length === 0) {
        tableBody.innerHTML = `
            <tr>
                <td colspan="10">No products found for this seller.</td>
            </tr>
        `;
        return;
    }

    products.forEach(product => {
        tableBody.innerHTML += `
            <tr>
                <td>PRD${product.PRODUCT_ID}</td>
                <td>${product.PRODUCT_NAME}</td>
                <td>${product.CATEGORY_NAME}</td>
                <td>${product.DESCRIPTION || "N/A"}</td>
                <td>Rs. ${Number(product.PRICE).toLocaleString()}</td>
                <td>${product.STOCK_QUANTITY}</td>
                <td>
                    <span class="status ${getSellerProductStatusClass(product.STATUS, product.STOCK_QUANTITY)}">
                        ${getSellerProductStatusText(product.STATUS, product.STOCK_QUANTITY)}
                    </span>
                </td>
                <td>${formatSellerDate(product.CREATED_DATE)}</td>
            </tr>
        `;
    });
}

function updateSellerProductCards(products) {
    const totalProducts = products.length;

    const activeProducts = products.filter(product =>
        product.STATUS === "ACTIVE"
    ).length;

    const lowStockProducts = products.filter(product =>
        Number(product.STOCK_QUANTITY) > 0 && Number(product.STOCK_QUANTITY) <= 5
    ).length;

    const outOfStockProducts = products.filter(product =>
        Number(product.STOCK_QUANTITY) === 0
    ).length;

    setSellerText("sellerProductsTotal", totalProducts);
    setSellerText("sellerProductsActive", activeProducts);
    setSellerText("sellerProductsLowStock", lowStockProducts);
    setSellerText("sellerProductsOutOfStock", outOfStockProducts);
}

function filterSellerProducts() {
    const searchInput = document.getElementById("sellerProductSearch")
        ? document.getElementById("sellerProductSearch").value.toLowerCase()
        : "";

    const statusFilter = document.getElementById("sellerProductStatusFilter")
        ? document.getElementById("sellerProductStatusFilter").value.toUpperCase()
        : "ALL";

    let filteredProducts = sellerProductsData.filter(product => {
        let searchableText = `
            ${product.PRODUCT_ID || ""}
            ${product.PRODUCT_NAME || ""}
            ${product.CATEGORY_NAME || ""}
            ${product.DESCRIPTION || ""}
            ${product.PRICE || ""}
            ${product.STOCK_QUANTITY || ""}
            ${product.STATUS || ""}
        `.toLowerCase();

        let matchesSearch = searchableText.includes(searchInput);

        let matchesStatus = true;

        if (statusFilter === "ACTIVE") {
            matchesStatus = product.STATUS === "ACTIVE";
        } else if (statusFilter === "INACTIVE") {
            matchesStatus = product.STATUS === "INACTIVE";
        } else if (statusFilter === "LOW_STOCK") {
            matchesStatus =
                Number(product.STOCK_QUANTITY) > 0 &&
                Number(product.STOCK_QUANTITY) <= 5;
        } else if (statusFilter === "OUT_OF_STOCK") {
            matchesStatus = Number(product.STOCK_QUANTITY) === 0;
        } else {
            matchesStatus = true;
        }

        return matchesSearch && matchesStatus;
    });

    renderSellerProducts(filteredProducts);
}

function getSellerProductStatusText(status, stockQuantity) {
    if (Number(stockQuantity) === 0) {
        return "OUT OF STOCK";
    }

    if (Number(stockQuantity) <= 5) {
        return "LOW STOCK";
    }

    return status || "ACTIVE";
}

function getSellerProductStatusClass(status, stockQuantity) {
    if (Number(stockQuantity) === 0) {
        return "danger-status";
    }

    if (Number(stockQuantity) <= 5) {
        return "pending-status";
    }

    if (status === "ACTIVE") {
        return "success-status";
    }

    return "danger-status";
}

function formatSellerDate(dateValue) {
    if (!dateValue) {
        return "N/A";
    }

    const date = new Date(dateValue);

    if (isNaN(date.getTime())) {
        return "N/A";
    }

    return date.toLocaleDateString();
}

document.addEventListener("DOMContentLoaded", function () {
    loadSellerProductsFromDB();

    const searchInput = document.getElementById("sellerProductSearch");
    const statusFilter = document.getElementById("sellerProductStatusFilter");

    if (searchInput) {
        searchInput.addEventListener("input", filterSellerProducts);
    }

    if (statusFilter) {
        statusFilter.addEventListener("change", filterSellerProducts);
    }
});

let sellerOrdersData = [];

async function loadSellerOrdersFromDB() {
    const tableBody = document.getElementById("sellerOrdersTableBody");

    if (!tableBody) {
        return;
    }

    const sellerId = localStorage.getItem("sellerId");

    if (!sellerId) {
        alert("Please login as a seller first.");
        window.location.href = "../public/login.html";
        return;
    }

    const loggedUser = localStorage.getItem("loggedUser") || "Seller User";
    setSellerText("sellerOrdersName", loggedUser);

    tableBody.innerHTML = `
        <tr>
            <td colspan="10">Loading seller orders...</td>
        </tr>
    `;

    try {
        const response = await fetch(`http://localhost:5000/api/seller/orders/${sellerId}`);
        const data = await response.json();

        if (!data.success || !Array.isArray(data.orders)) {
            tableBody.innerHTML = `
                <tr>
                    <td colspan="10">Seller orders could not be loaded.</td>
                </tr>
            `;
            return;
        }

        sellerOrdersData = data.orders;

        renderSellerOrders(sellerOrdersData);
        updateSellerOrderCards(sellerOrdersData);

    } catch (error) {
        console.error("Seller orders loading error:", error);

        tableBody.innerHTML = `
            <tr>
                <td colspan="10">Backend server error.</td>
            </tr>
        `;
    }
}

function renderSellerOrders(orders) {
    const tableBody = document.getElementById("sellerOrdersTableBody");

    if (!tableBody) {
        return;
    }

    tableBody.innerHTML = "";

    if (!orders || orders.length === 0) {
        tableBody.innerHTML = `
            <tr>
                <td colspan="10">No orders found for this seller.</td>
            </tr>
        `;
        return;
    }

    orders.forEach(order => {
        tableBody.innerHTML += `
            <tr>
                <td>ORD${order.ORDER_ID}</td>
                <td>${formatSellerDate(order.ORDER_DATE)}</td>
                <td>
                    ${order.CUSTOMER_NAME}<br>
                    <small>${order.CUSTOMER_EMAIL || "N/A"}</small>
                </td>
                <td>${order.PRODUCT_NAME}</td>
                <td>${order.QUANTITY}</td>
                <td>Rs. ${Number(order.UNIT_PRICE).toLocaleString()}</td>
                <td>Rs. ${Number(order.LINE_TOTAL).toLocaleString()}</td>
                <td>
                    <span class="status ${getSellerStatusClass(order.ORDER_STATUS)}">
                        ${order.ORDER_STATUS || "N/A"}
                    </span>
                </td>
                <td>
                    <span class="status ${getSellerStatusClass(order.PAYMENT_STATUS)}">
                        ${order.PAYMENT_STATUS || "N/A"}
                    </span>
                </td>
                <td>
                    <span class="status ${getSellerStatusClass(order.DELIVERY_STATUS)}">
                        ${order.DELIVERY_STATUS || "N/A"}
                    </span>
                </td>
            </tr>
        `;
    });
}

function updateSellerOrderCards(orders) {
    const uniqueOrderIds = [...new Set(orders.map(order => order.ORDER_ID))];

    const confirmedOrderIds = [
        ...new Set(
            orders
                .filter(order => order.ORDER_STATUS === "CONFIRMED")
                .map(order => order.ORDER_ID)
        )
    ];

    const processingOrderIds = [
        ...new Set(
            orders
                .filter(order => order.DELIVERY_STATUS === "PROCESSING")
                .map(order => order.ORDER_ID)
        )
    ];

    const totalSales = orders.reduce((total, order) => {
        return total + Number(order.LINE_TOTAL || 0);
    }, 0);

    setSellerText("sellerOrdersTotal", uniqueOrderIds.length);
    setSellerText("sellerOrdersConfirmed", confirmedOrderIds.length);
    setSellerText("sellerOrdersProcessing", processingOrderIds.length);
    setSellerText("sellerOrdersSales", "Rs. " + totalSales.toLocaleString());
}

function filterSellerOrders() {
    const searchInput = document.getElementById("sellerOrderSearch")
        ? document.getElementById("sellerOrderSearch").value.toLowerCase()
        : "";

    const statusFilter = document.getElementById("sellerOrderStatusFilter")
        ? document.getElementById("sellerOrderStatusFilter").value.toUpperCase()
        : "ALL";

    let filteredOrders = sellerOrdersData.filter(order => {
        let searchableText = `
            ${order.ORDER_ID || ""}
            ${order.CUSTOMER_NAME || ""}
            ${order.CUSTOMER_EMAIL || ""}
            ${order.PRODUCT_NAME || ""}
            ${order.QUANTITY || ""}
            ${order.UNIT_PRICE || ""}
            ${order.LINE_TOTAL || ""}
            ${order.ORDER_STATUS || ""}
            ${order.PAYMENT_STATUS || ""}
            ${order.DELIVERY_STATUS || ""}
        `.toLowerCase();

        let matchesSearch = searchableText.includes(searchInput);

        let matchesStatus =
            statusFilter === "ALL" ||
            order.ORDER_STATUS === statusFilter ||
            order.PAYMENT_STATUS === statusFilter ||
            order.DELIVERY_STATUS === statusFilter;

        return matchesSearch && matchesStatus;
    });

    renderSellerOrders(filteredOrders);
}

function getSellerStatusClass(status) {
    if (!status) {
        return "pending-status";
    }

    status = status.toUpperCase();

    if (
        status === "SUCCESS" ||
        status === "CONFIRMED" ||
        status === "COMPLETED" ||
        status === "DELIVERED" ||
        status === "ACTIVE" ||
        status === "APPROVED"
    ) {
        return "success-status";
    }

    if (
        status === "PENDING" ||
        status === "PROCESSING"
    ) {
        return "pending-status";
    }

    if (
        status === "SHIPPED" ||
        status === "OUT FOR DELIVERY"
    ) {
        return "info-status";
    }

    if (
        status === "FAILED" ||
        status === "CANCELLED" ||
        status === "BLOCKED" ||
        status === "REJECTED"
    ) {
        return "danger-status";
    }

    return "pending-status";
}

document.addEventListener("DOMContentLoaded", function () {
    loadSellerOrdersFromDB();

    const searchInput = document.getElementById("sellerOrderSearch");
    const statusFilter = document.getElementById("sellerOrderStatusFilter");

    if (searchInput) {
        searchInput.addEventListener("input", filterSellerOrders);
    }

    if (statusFilter) {
        statusFilter.addEventListener("change", filterSellerOrders);
    }
});
let sellerSalesData = [];

async function loadSellerSalesFromDB() {
    const tableBody = document.getElementById("sellerSalesTableBody");

    if (!tableBody) {
        return;
    }

    const sellerId = localStorage.getItem("sellerId");

    if (!sellerId) {
        alert("Please login as a seller first.");
        window.location.href = "../public/login.html";
        return;
    }

    const loggedUser = localStorage.getItem("loggedUser") || "Seller User";
    setSellerText("sellerSalesName", loggedUser);

    tableBody.innerHTML = `
        <tr>
            <td colspan="6">Loading seller sales...</td>
        </tr>
    `;

    try {
        const response = await fetch(`http://localhost:5000/api/seller/sales/${sellerId}`);
        const data = await response.json();

        if (!data.success || !Array.isArray(data.productSales)) {
            tableBody.innerHTML = `
                <tr>
                    <td colspan="6">Seller sales data could not be loaded.</td>
                </tr>
            `;
            return;
        }

        sellerSalesData = data.productSales;

        updateSellerSalesCards(data.summary, sellerSalesData);
        renderSellerSales(sellerSalesData);

    } catch (error) {
        console.error("Seller sales loading error:", error);

        tableBody.innerHTML = `
            <tr>
                <td colspan="6">Backend server error.</td>
            </tr>
        `;
    }
}

function updateSellerSalesCards(summary, productSales) {
    if (!summary) {
        return;
    }

    setSellerText(
        "sellerSalesTotal",
        "Rs. " + Number(summary.TOTAL_SALES || 0).toLocaleString()
    );

    setSellerText("sellerSalesUnitsSold", summary.TOTAL_UNITS_SOLD || 0);
    setSellerText("sellerSalesOrders", summary.TOTAL_ORDERS || 0);

    let bestProduct = "N/A";

    if (productSales && productSales.length > 0) {
        const soldProducts = productSales.filter(product =>
            Number(product.UNITS_SOLD || 0) > 0
        );

        if (soldProducts.length > 0) {
            bestProduct = soldProducts[0].PRODUCT_NAME;
        }
    }

    setSellerText("sellerSalesBestProduct", bestProduct);
}

function renderSellerSales(productSales) {
    const tableBody = document.getElementById("sellerSalesTableBody");

    if (!tableBody) {
        return;
    }

    tableBody.innerHTML = "";

    if (!productSales || productSales.length === 0) {
        tableBody.innerHTML = `
            <tr>
                <td colspan="6">No sales records found for this seller.</td>
            </tr>
        `;
        return;
    }

    productSales.forEach(product => {
        const unitsSold = Number(product.UNITS_SOLD || 0);
        const salesAmount = Number(product.SALES_AMOUNT || 0);

        tableBody.innerHTML += `
            <tr>
                <td>PRD${product.PRODUCT_ID}</td>
                <td>${product.PRODUCT_NAME}</td>
                <td>${product.CATEGORY_NAME}</td>
                <td>${unitsSold}</td>
                <td>Rs. ${salesAmount.toLocaleString()}</td>
                <td>
                    <span class="status ${getSellerSalesPerformanceClass(unitsSold, salesAmount)}">
                        ${getSellerSalesPerformanceText(unitsSold, salesAmount)}
                    </span>
                </td>
            </tr>
        `;
    });
}

function filterSellerSales() {
    const searchInput = document.getElementById("sellerSalesSearch")
        ? document.getElementById("sellerSalesSearch").value.toLowerCase()
        : "";

    const salesFilter = document.getElementById("sellerSalesFilter")
        ? document.getElementById("sellerSalesFilter").value.toUpperCase()
        : "ALL";

    let filteredSales = sellerSalesData.filter(product => {
        const unitsSold = Number(product.UNITS_SOLD || 0);
        const salesAmount = Number(product.SALES_AMOUNT || 0);

        let searchableText = `
            ${product.PRODUCT_ID || ""}
            ${product.PRODUCT_NAME || ""}
            ${product.CATEGORY_NAME || ""}
            ${unitsSold}
            ${salesAmount}
        `.toLowerCase();

        let matchesSearch = searchableText.includes(searchInput);

        let matchesFilter = true;

        if (salesFilter === "SOLD") {
            matchesFilter = unitsSold > 0;
        } else if (salesFilter === "NO_SALES") {
            matchesFilter = unitsSold === 0;
        } else if (salesFilter === "HIGH_SALES") {
            matchesFilter = salesAmount >= 50000;
        } else {
            matchesFilter = true;
        }

        return matchesSearch && matchesFilter;
    });

    renderSellerSales(filteredSales);
}

function getSellerSalesPerformanceText(unitsSold, salesAmount) {
    if (unitsSold === 0) {
        return "NO SALES";
    }

    if (salesAmount >= 50000) {
        return "HIGH SALES";
    }

    return "SOLD";
}

function getSellerSalesPerformanceClass(unitsSold, salesAmount) {
    if (unitsSold === 0) {
        return "pending-status";
    }

    if (salesAmount >= 50000) {
        return "success-status";
    }

    return "info-status";
}

document.addEventListener("DOMContentLoaded", function () {
    loadSellerSalesFromDB();

    const searchInput = document.getElementById("sellerSalesSearch");
    const salesFilter = document.getElementById("sellerSalesFilter");

    if (searchInput) {
        searchInput.addEventListener("input", filterSellerSales);
    }

    if (salesFilter) {
        salesFilter.addEventListener("change", filterSellerSales);
    }
});

async function loadSellerProfileFromDB() {
    const marker = document.getElementById("sellerProfileShopName");

    if (!marker) {
        return;
    }

    const sellerId = localStorage.getItem("sellerId");

    if (!sellerId) {
        alert("Please login as a seller first.");
        window.location.href = "../public/login.html";
        return;
    }

    try {
        const response = await fetch(`http://localhost:5000/api/seller/profile/${sellerId}`);
        const data = await response.json();

        if (!data.success || !data.seller) {
            alert("Seller profile could not be loaded.");
            return;
        }

        const seller = data.seller;

        setSellerText("sellerProfileTopName", seller.OWNER_NAME || "Seller User");

        setSellerText("sellerProfileId", seller.SELLER_ID);
        setSellerText("sellerProfileShopName", seller.SHOP_NAME || "N/A");
        setSellerText("sellerProfileOwnerName", seller.OWNER_NAME || "N/A");
        setSellerText("sellerProfileStatus", seller.STATUS || "N/A");

        setSellerText("sellerProfileShopNameText", seller.SHOP_NAME || "N/A");
        setSellerText("sellerProfileOwnerNameText", seller.OWNER_NAME || "N/A");
        setSellerText("sellerProfileEmail", seller.EMAIL || "N/A");
        setSellerText("sellerProfilePhone", seller.PHONE || "N/A");
        setSellerText("sellerProfileAddress", seller.ADDRESS || "N/A");
        setSellerText("sellerProfileCity", seller.CITY || "N/A");
        setSellerText("sellerProfileCreatedDate", formatSellerDate(seller.CREATED_DATE));

        const statusBadge = document.getElementById("sellerProfileStatusBadge");

        if (statusBadge) {
            statusBadge.textContent = seller.STATUS || "N/A";
            statusBadge.className = "status " + getSellerStatusClass(seller.STATUS);
        }

    } catch (error) {
        console.error("Seller profile loading error:", error);
        alert("Backend server error. Please check backend server.");
    }
}

document.addEventListener("DOMContentLoaded", loadSellerProfileFromDB);


//    SELLER PROFILE VIEW + UPDATE

async function loadSellerProfileFromDB() {
    const marker = document.getElementById("sellerProfileShopName");

    if (!marker) {
        return;
    }

    const sellerId = localStorage.getItem("sellerId");

    if (!sellerId) {
        alert("Please login as a seller first.");
        window.location.href = "../public/login.html";
        return;
    }

    try {
        const response = await fetch(`http://localhost:5000/api/seller/profile/${sellerId}`);
        const data = await response.json();

        if (!data.success || !data.seller) {
            alert("Seller profile could not be loaded.");
            return;
        }

        const seller = data.seller;

        setSellerText("sellerProfileTopName", seller.OWNER_NAME || "Seller User");

        setSellerText("sellerProfileId", seller.SELLER_ID);
        setSellerText("sellerProfileShopName", seller.SHOP_NAME || "N/A");
        setSellerText("sellerProfileOwnerName", seller.OWNER_NAME || "N/A");
        setSellerText("sellerProfileStatus", seller.STATUS || "N/A");

        setSellerText("sellerProfileShopNameText", seller.SHOP_NAME || "N/A");
        setSellerText("sellerProfileOwnerNameText", seller.OWNER_NAME || "N/A");
        setSellerText("sellerProfileEmail", seller.EMAIL || "N/A");
        setSellerText("sellerProfilePhone", seller.PHONE || "N/A");
        setSellerText("sellerProfileAddress", seller.ADDRESS || "N/A");
        setSellerText("sellerProfileCity", seller.CITY || "N/A");
        setSellerText("sellerProfileCreatedDate", formatSellerDate(seller.CREATED_DATE));

        setSellerInputValue("editSellerShopName", seller.SHOP_NAME || "");
        setSellerInputValue("editSellerOwnerName", seller.OWNER_NAME || "");
        setSellerInputValue("editSellerEmail", seller.EMAIL || "");
        setSellerInputValue("editSellerPhone", seller.PHONE || "");
        setSellerInputValue("editSellerAddress", seller.ADDRESS || "");
        setSellerInputValue("editSellerCity", seller.CITY || "");

        const statusBadge = document.getElementById("sellerProfileStatusBadge");

        if (statusBadge) {
            statusBadge.textContent = seller.STATUS || "N/A";
            statusBadge.className = "status " + getSellerStatusClass(seller.STATUS);
        }

    } catch (error) {
        console.error("Seller profile loading error:", error);
        alert("Backend server error. Please check backend server.");
    }
}

async function updateSellerProfile() {
    const sellerId = localStorage.getItem("sellerId");

    if (!sellerId) {
        alert("Please login as a seller first.");
        window.location.href = "../public/login.html";
        return;
    }

    const shopName = getSellerInputValue("editSellerShopName");
    const ownerName = getSellerInputValue("editSellerOwnerName");
    const email = getSellerInputValue("editSellerEmail");
    const phone = getSellerInputValue("editSellerPhone");
    const address = getSellerInputValue("editSellerAddress");
    const city = getSellerInputValue("editSellerCity");

    if (shopName === "" || ownerName === "" || email === "") {
        alert("Shop name, owner name and email are required.");
        return;
    }

    try {
        const response = await fetch(`http://localhost:5000/api/seller/profile/${sellerId}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                shopName,
                ownerName,
                email,
                phone,
                address,
                city
            })
        });

        const data = await response.json();

        if (!data.success) {
            alert(data.message || data.error || "Profile update failed.");
            return;
        }

        alert("Seller profile updated successfully.");

        localStorage.setItem("loggedUser", ownerName);

        loadSellerProfileFromDB();

    } catch (error) {
        console.error("Seller profile update error:", error);
        alert("Backend server error. Please check backend server.");
    }
}

function setSellerInputValue(elementId, value) {
    const element = document.getElementById(elementId);

    if (element) {
        element.value = value;
    }
}

function getSellerInputValue(elementId) {
    const element = document.getElementById(elementId);

    if (!element) {
        return "";
    }

    return element.value.trim();
}

document.addEventListener("DOMContentLoaded", loadSellerProfileFromDB);

/* =====================================================
   SELLER ADD PRODUCT
===================================================== */

async function loadSellerAddProductCategories() {
    const categorySelect = document.getElementById("sellerAddProductCategory");

    if (!categorySelect) {
        return;
    }

    try {
        const response = await fetch("http://localhost:5000/api/seller/categories");
        const data = await response.json();

        categorySelect.innerHTML = `<option value="">Select Category</option>`;

        if (data.success && Array.isArray(data.categories)) {
            data.categories.forEach(category => {
                categorySelect.innerHTML += `
                    <option value="${category.CATEGORY_ID}">
                        ${category.CATEGORY_NAME}
                    </option>
                `;
            });
        }

    } catch (error) {
        console.error("Seller categories loading error:", error);
    }
}

async function addSellerProduct() {
    const sellerId = localStorage.getItem("sellerId");

    if (!sellerId) {
        alert("Please login as a seller first.");
        window.location.href = "../public/login.html";
        return;
    }

    const categoryId = document.getElementById("sellerAddProductCategory").value;
    const productName = document.getElementById("sellerAddProductName").value.trim();
    const price = document.getElementById("sellerAddProductPrice").value;
    const stockQuantity = document.getElementById("sellerAddProductStock").value;
    const status = document.getElementById("sellerAddProductStatus").value;
    const description = document.getElementById("sellerAddProductDescription").value.trim();

    if (!categoryId || productName === "" || price === "") {
        alert("Category, product name and price are required.");
        return;
    }

    if (Number(price) <= 0) {
        alert("Price must be greater than 0.");
        return;
    }

    if (Number(stockQuantity) < 0) {
        alert("Stock quantity cannot be negative.");
        return;
    }

    try {
        const response = await fetch(`http://localhost:5000/api/seller/products/${sellerId}`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                categoryId,
                productName,
                description,
                imageUrl,
                price,
                stockQuantity,
                status
            })
        });

        const data = await response.json();

        if (!data.success) {
            alert(data.message || data.error || "Product add failed.");
            return;
        }

        alert("Product added successfully.");

        clearSellerAddProductForm();
        const image = document.getElementById("sellerAddProductImage");
        if (image) image.value = "";

        if (typeof loadSellerProductsFromDB === "function") {
            loadSellerProductsFromDB();
        }

    } catch (error) {
        console.error("Seller add product error:", error);
        alert("Backend server error. Please check backend server.");
    }
}

function clearSellerAddProductForm() {
    const category = document.getElementById("sellerAddProductCategory");
    const name = document.getElementById("sellerAddProductName");
    const price = document.getElementById("sellerAddProductPrice");
    const stock = document.getElementById("sellerAddProductStock");
    const status = document.getElementById("sellerAddProductStatus");
    const description = document.getElementById("sellerAddProductDescription");

    if (category) category.value = "";
    if (name) name.value = "";
    if (price) price.value = "";
    if (stock) stock.value = "";
    if (status) status.value = "ACTIVE";
    if (description) description.value = "";
}

document.addEventListener("DOMContentLoaded", loadSellerAddProductCategories);
/* =====================================================
   SELLER UPDATE PRODUCT UI + FUNCTION
===================================================== */

function renderSellerProducts(products) {
    const tableBody = document.getElementById("sellerProductsTableBody");

    if (!tableBody) {
        return;
    }

    tableBody.innerHTML = "";

    if (!products || products.length === 0) {
        tableBody.innerHTML = `
            <tr>
                <td colspan="9">No products found for this seller.</td>
            </tr>
        `;
        return;
    }

    products.forEach(product => {
        tableBody.innerHTML += `
            <tr>
                <td>PRD${product.PRODUCT_ID}</td>
                <td>${product.PRODUCT_NAME}</td>
                <td>
    ${
        product.IMAGE_URL
            ? `<img src="${product.IMAGE_URL}" class="table-product-img" alt="Product Image">`
            : "No Image"
    }
</td>
                <td>${product.CATEGORY_NAME}</td>
                <td>${product.DESCRIPTION || "N/A"}</td>
                <td>Rs. ${Number(product.PRICE).toLocaleString()}</td>
                <td>${product.STOCK_QUANTITY}</td>
                <td>
                    <span class="status ${getSellerProductStatusClass(product.STATUS, product.STOCK_QUANTITY)}">
                        ${getSellerProductStatusText(product.STATUS, product.STOCK_QUANTITY)}
                    </span>
                </td>
                <td>${formatSellerDate(product.CREATED_DATE)}</td>
                <td>
    <button class="table-btn edit-btn" onclick="startSellerProductEdit(${product.PRODUCT_ID})">
        Edit
    </button>

    <button class="table-btn delete-btn" onclick="disableSellerProduct(${product.PRODUCT_ID})">
        Disable
    </button>
</td>
            </tr>
        `;
    });
}

function startSellerProductEdit(productId) {
    const product = sellerProductsData.find(item => Number(item.PRODUCT_ID) === Number(productId));

    if (!product) {
        alert("Product not found.");
        return;
    }

    document.getElementById("sellerEditProductId").value = product.PRODUCT_ID;
    document.getElementById("sellerAddProductCategory").value = product.CATEGORY_ID;
    document.getElementById("sellerAddProductName").value = product.PRODUCT_NAME || "";
    document.getElementById("sellerAddProductPrice").value = product.PRICE || "";
    document.getElementById("sellerAddProductStock").value = product.STOCK_QUANTITY || "";
    document.getElementById("sellerAddProductStatus").value = product.STATUS || "ACTIVE";
    document.getElementById("sellerAddProductDescription").value = product.DESCRIPTION || "";
    document.getElementById("sellerAddProductImage").value = product.IMAGE_URL || "";

    const addBtn = document.getElementById("sellerAddProductBtn");
    const updateBtn = document.getElementById("sellerUpdateProductBtn");

    if (addBtn) addBtn.style.display = "none";
    if (updateBtn) updateBtn.style.display = "inline-block";

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
}

async function updateSellerProduct() {
    const sellerId = localStorage.getItem("sellerId");
    const productId = document.getElementById("sellerEditProductId").value;

    if (!sellerId) {
        alert("Please login as a seller first.");
        window.location.href = "../public/login.html";
        return;
    }

    if (!productId) {
        alert("Please select a product to update.");
        return;
    }

    const categoryId = document.getElementById("sellerAddProductCategory").value;
    const productName = document.getElementById("sellerAddProductName").value.trim();
    const price = document.getElementById("sellerAddProductPrice").value;
    const stockQuantity = document.getElementById("sellerAddProductStock").value;
    const status = document.getElementById("sellerAddProductStatus").value;
    const description = document.getElementById("sellerAddProductDescription").value.trim();
    const imageUrl = document.getElementById("sellerAddProductImage").value.trim();
    if (!categoryId || productName === "" || price === "") {
        alert("Category, product name and price are required.");
        return;
    }

    if (Number(price) <= 0) {
        alert("Price must be greater than 0.");
        return;
    }

    if (Number(stockQuantity) < 0) {
        alert("Stock quantity cannot be negative.");
        return;
    }

    try {
        const response = await fetch(`http://localhost:5000/api/seller/products/${sellerId}/${productId}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                categoryId,
                productName,
                description,
                imageUrl,
                price,
                stockQuantity,
                status
            })
        });

        const data = await response.json();

        if (!data.success) {
            alert(data.message || data.error || "Product update failed.");
            return;
        }

        alert("Product updated successfully.");

        cancelSellerProductEdit();

        if (typeof loadSellerProductsFromDB === "function") {
            loadSellerProductsFromDB();
        }

    } catch (error) {
        console.error("Seller update product error:", error);
        alert("Backend server error. Please check backend server.");
    }
}

function cancelSellerProductEdit() {
    clearSellerAddProductForm();

    const editProductId = document.getElementById("sellerEditProductId");
    const addBtn = document.getElementById("sellerAddProductBtn");
    const updateBtn = document.getElementById("sellerUpdateProductBtn");

    if (editProductId) editProductId.value = "";
    if (addBtn) addBtn.style.display = "inline-block";
    if (updateBtn) updateBtn.style.display = "none";
}

async function disableSellerProduct(productId) {
    const sellerId = localStorage.getItem("sellerId");

    if (!sellerId) {
        alert("Please login as a seller first.");
        window.location.href = "../public/login.html";
        return;
    }

    const confirmDisable = confirm("Are you sure you want to disable this product?");

    if (!confirmDisable) {
        return;
    }

    try {
        const response = await fetch(`http://localhost:5000/api/seller/products/${sellerId}/${productId}/disable`, {
            method: "PUT"
        });

        const data = await response.json();

        if (!data.success) {
            alert(data.message || data.error || "Product disable failed.");
            return;
        }

        alert("Product disabled successfully.");

        if (typeof loadSellerProductsFromDB === "function") {
            loadSellerProductsFromDB();
        }

    } catch (error) {
        console.error("Seller disable product error:", error);
        alert("Backend server error. Please check backend server.");
    }
}