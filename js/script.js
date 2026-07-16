// Register User
async function registerUser() {
    let fullName = document.getElementById("fullName").value.trim();
    let email = document.getElementById("email").value.trim();
    let username = document.getElementById("registerUsername").value.trim();
    let password = document.getElementById("registerPassword").value.trim();
    let confirmPassword = document.getElementById("confirmPassword").value.trim();
    let role = document.getElementById("registerRole").value;

    if (
        fullName === "" ||
        email === "" ||
        username === "" ||
        password === "" ||
        confirmPassword === "" ||
        role === ""
    ) {
        alert("Please fill all fields.");
        return;
    }

    if (password.length < 4) {
        alert("Password should have at least 4 characters.");
        return;
    }

    if (password !== confirmPassword) {
        alert("Password and confirm password do not match.");
        return;
    }

    if (role !== "CUSTOMER" && role !== "SELLER") {
        alert("Only Customer or Seller registration is allowed.");
        return;
    }

    try {
        const response = await fetch("http://localhost:5000/api/register", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                fullName: fullName,
                email: email,
                username: username,
                password: password,
                role: role
            })
        });

        const data = await response.json();

        if (!data.success) {
            alert(data.message || data.error || "Registration failed.");
            return;
        }

        alert(data.message);
        window.location.href = "login.html";

    } catch (error) {
        console.error("Register error:", error);
        alert("Backend server error. Please check if backend is running.");
    }
}
/* LOGIN FUNCTION */
async function login() {
    let username = document.getElementById("username").value.trim();
    let password = document.getElementById("password").value.trim();

    if (username === "" || password === "") {
        alert("Please enter username and password.");
        return;
    }

    try {
        const response = await fetch("http://localhost:5000/api/login", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                username: username,
                password: password
            })
        });

        const data = await response.json();

        if (!data.success) {
            alert(data.message || "Login failed.");
            return;
        }

        localStorage.setItem("loggedUser", data.user.username);
        localStorage.setItem("loggedRole", data.user.role);
        localStorage.setItem("userId", data.user.userId);

        if (data.user.customerId) {
            localStorage.setItem("customerId", data.user.customerId);
        }

        if (data.user.sellerId) {
            localStorage.setItem("sellerId", data.user.sellerId);
        }

        alert("Login successful.");
        window.location.href = data.redirectUrl;

    } catch (error) {
        console.error("Login error:", error);
        alert("Backend server error. Please check if backend is running.");
    }
}
// Forgot Password
function sendResetLink() {
    let email = document.getElementById("resetEmail").value;
    let role = document.getElementById("resetRole").value;

    if (email === "" || role === "") {
        alert("Please enter your email and select user role.");
        return;
    }

    alert("Password reset link has been sent to your email.");
    window.location.href = "login.html";
}



// Password Show / Hide
function togglePassword(inputId, button) {
    let passwordInput = document.getElementById(inputId);

    if (passwordInput.type === "password") {
        passwordInput.type = "text";
        button.textContent = "Hide";
    } else {
        passwordInput.type = "password";
        button.textContent = "Show";
    }
}

function addAdminProduct() {
    let name = document.getElementById("productName").value;
    let category = document.getElementById("productCategory").value;
    let seller = document.getElementById("productSeller").value;
    let price = document.getElementById("productPrice").value;
    let stock = document.getElementById("productStock").value;
    let status = document.getElementById("productStatus").value;

    if (name === "" || category === "" || seller === "" || price === "" || stock === "") {
        alert("Please fill all product details.");
        return;
    }

    let table = document.getElementById("adminProductTable");
    let rowCount = table.rows.length;

    let statusClass = "success-status";

    if (status === "Low Stock") {
        statusClass = "pending-status";
    } else if (status === "Out of Stock") {
        statusClass = "danger-status";
    }

    let newRow = table.insertRow(-1);

    newRow.innerHTML = `
        <td>${rowCount}</td>
        <td>${name}</td>
        <td>${category}</td>
        <td>${seller}</td>
        <td>Rs. ${Number(price).toLocaleString()}</td>
        <td>${stock}</td>
        <td><span class="status ${statusClass}">${status}</span></td>
        <td>
            <button class="table-btn edit-btn">Edit</button>
            <button class="table-btn delete-btn">Delete</button>
        </td>
    `;

    document.getElementById("productName").value = "";
    document.getElementById("productCategory").value = "";
    document.getElementById("productSeller").value = "";
    document.getElementById("productPrice").value = "";
    document.getElementById("productStock").value = "";
    document.getElementById("productStatus").value = "Available";

    alert("Product added successfully!");
}

function addAdminCustomer() {
    let name = document.getElementById("customerName").value;
    let email = document.getElementById("customerEmail").value;
    let phone = document.getElementById("customerPhone").value;
    let address = document.getElementById("customerAddress").value;
    let status = document.getElementById("customerStatus").value;
    let type = document.getElementById("customerType").value;

    if (name === "" || email === "" || phone === "" || address === "") {
        alert("Please fill all customer details.");
        return;
    }

    let table = document.getElementById("adminCustomerTable");
    let rowCount = table.rows.length;

    let statusClass = "success-status";

    if (status === "Inactive") {
        statusClass = "pending-status";
    }

    let newRow = table.insertRow(-1);

    newRow.innerHTML = `
        <td>${rowCount}</td>
        <td>${name}</td>
        <td>${email}</td>
        <td>${phone}</td>
        <td>${address}</td>
        <td>${type}</td>
        <td><span class="status ${statusClass}">${status}</span></td>
        <td>
            <button class="table-btn edit-btn">Edit</button>
            <button class="table-btn delete-btn">Delete</button>
        </td>
    `;

    document.getElementById("customerName").value = "";
    document.getElementById("customerEmail").value = "";
    document.getElementById("customerPhone").value = "";
    document.getElementById("customerAddress").value = "";
    document.getElementById("customerStatus").value = "Active";
    document.getElementById("customerType").value = "Regular";

    alert("Customer added successfully!");
}

function searchSeller() {
    let keyword = document.getElementById("sellerSearch").value;

    if (keyword === "") {
        alert("Please enter seller name, email, shop name or phone to search.");
        return;
    }

    alert("Searching seller: " + keyword);
}

function filterOrders() {
    let searchText = document.getElementById("orderSearch").value.toLowerCase();
    let selectedStatus = document.getElementById("orderStatusFilter").value;

    let table = document.getElementById("ordersTable");
    let rows = table.getElementsByTagName("tr");

    for (let i = 1; i < rows.length; i++) {
        let rowText = rows[i].textContent.toLowerCase();
        let rowStatus = rows[i].getAttribute("data-status");

        let matchesSearch = rowText.includes(searchText);
        let matchesStatus = selectedStatus === "ALL" || rowStatus === selectedStatus;

        if (matchesSearch && matchesStatus) {
            rows[i].style.display = "";
        } else {
            rows[i].style.display = "none";
        }
    }
}

function viewOrder(orderId) {
    alert("Viewing details for Order " + orderId);
}

function updateOrderStatus(orderId) {
    alert("Order status update option for " + orderId + " will be connected to backend later.");
}

function cancelOrder(orderId) {
    let confirmCancel = confirm("Are you sure you want to cancel Order " + orderId + "?");

    if (confirmCancel) {
        alert("Order " + orderId + " cancelled successfully.");
    }
}

function filterPayments() {
    let searchText = document.getElementById("paymentSearch").value.toLowerCase();
    let selectedStatus = document.getElementById("paymentStatusFilter").value;

    let table = document.getElementById("paymentsTable");
    let rows = table.getElementsByTagName("tr");

    for (let i = 1; i < rows.length; i++) {
        let rowText = rows[i].textContent.toLowerCase();
        let rowStatus = rows[i].getAttribute("data-status");

        let matchesSearch = rowText.includes(searchText);
        let matchesStatus = selectedStatus === "ALL" || rowStatus === selectedStatus;

        if (matchesSearch && matchesStatus) {
            rows[i].style.display = "";
        } else {
            rows[i].style.display = "none";
        }
    }
}

function viewPayment(paymentId) {
    alert("Viewing payment details for " + paymentId);
}

function verifyPayment(paymentId) {
    alert("Payment " + paymentId + " verified successfully.");
}

function downloadReceipt(paymentId) {
    alert("Receipt downloaded for " + paymentId);
}

function contactCustomer(paymentId) {
    alert("Customer contact option for failed payment " + paymentId);
}
function filterDeliveries() {
    let searchText = document.getElementById("deliverySearch").value.toLowerCase();
    let selectedStatus = document.getElementById("deliveryStatusFilter").value;

    let table = document.getElementById("deliveriesTable");
    let rows = table.getElementsByTagName("tr");

    for (let i = 1; i < rows.length; i++) {
        let rowText = rows[i].textContent.toLowerCase();
        let rowStatus = rows[i].getAttribute("data-status");

        let matchesSearch = rowText.includes(searchText);
        let matchesStatus = selectedStatus === "ALL" || rowStatus === selectedStatus;

        if (matchesSearch && matchesStatus) {
            rows[i].style.display = "";
        } else {
            rows[i].style.display = "none";
        }
    }
}

function viewDelivery(deliveryId) {
    alert("Viewing delivery details for " + deliveryId);
}

function updateDeliveryStatus(deliveryId) {
    alert("Delivery status update option for " + deliveryId + " will be connected to backend later.");
}

function downloadDeliveryNote(deliveryId) {
    alert("Delivery note downloaded for " + deliveryId);
}

function filterLogs() {
    let searchText = document.getElementById("logSearch").value.toLowerCase();
    let selectedEvent = document.getElementById("logTypeFilter").value;
    let selectedRole = document.getElementById("roleFilter").value;

    let table = document.getElementById("logsTable");
    let rows = table.getElementsByTagName("tr");

    for (let i = 1; i < rows.length; i++) {
        let rowText = rows[i].textContent.toLowerCase();
        let rowEvent = rows[i].getAttribute("data-event");
        let rowRole = rows[i].getAttribute("data-role");

        let matchesSearch = rowText.includes(searchText);
        let matchesEvent = selectedEvent === "ALL" || rowEvent === selectedEvent;
        let matchesRole = selectedRole === "ALL" || rowRole === selectedRole;

        if (matchesSearch && matchesEvent && matchesRole) {
            rows[i].style.display = "";
        } else {
            rows[i].style.display = "none";
        }
    }
}
function generateReport() {
    let reportType = document.getElementById("reportType").value;
    let reportPeriod = document.getElementById("reportPeriod").value;

    alert("Generating " + reportType + " report for " + reportPeriod + ".");
}

function exportReport() {
    alert("Report export option will be connected to backend later.");
}
/* ADMIN PROFILE FUNCTIONS */
document.addEventListener("DOMContentLoaded", function () {
    loadAdminProfilePage();
});

function getAdminProfileData() {
    let savedProfile = JSON.parse(localStorage.getItem("adminProfile"));

    if (savedProfile) {
        return savedProfile;
    }

    return {
        fullName: "Admin User",
        email: "admin@smartgadget.com",
        username: "admin",
        phone: "",
        department: "IT Administration",
        role: "System Administrator",
        notes: "",
        password: "admin123"
    };
}

function loadAdminProfilePage() {
    const adminFullName = document.getElementById("adminFullName");

    if (!adminFullName) return;

    let profile = getAdminProfileData();

    // Display card
    setAdminText("adminTopName", profile.fullName);
    setAdminText("adminDisplayName", profile.fullName);
    setAdminText("adminDisplayEmail", profile.email);
    setAdminText("adminDisplayUsername", profile.username);
    setAdminText("adminDisplayPhone", profile.phone || "Not added");
    setAdminText("adminDisplayDepartment", profile.department || "IT Administration");

    // Form values
    document.getElementById("adminFullName").value = profile.fullName || "";
    document.getElementById("adminEmail").value = profile.email || "";
    document.getElementById("adminUsername").value = profile.username || "";
    document.getElementById("adminPhone").value = profile.phone || "";
    document.getElementById("adminDepartment").value = profile.department || "IT Administration";
    document.getElementById("adminRole").value = profile.role || "System Administrator";
    document.getElementById("adminNotes").value = profile.notes || "";

    updateAdminProfileSummary();
}

function setAdminText(id, value) {
    const element = document.getElementById(id);

    if (element) {
        element.textContent = value;
    }
}

function saveAdminProfile() {
    let fullName = document.getElementById("adminFullName").value.trim();
    let email = document.getElementById("adminEmail").value.trim();
    let username = document.getElementById("adminUsername").value.trim();
    let phone = document.getElementById("adminPhone").value.trim();
    let department = document.getElementById("adminDepartment").value;
    let role = document.getElementById("adminRole").value;
    let notes = document.getElementById("adminNotes").value.trim();

    if (fullName === "" || email === "" || username === "") {
        alert("Please fill full name, email and username.");
        return;
    }

    let oldProfile = getAdminProfileData();

    let updatedProfile = {
        fullName: fullName,
        email: email,
        username: username,
        phone: phone,
        department: department,
        role: role,
        notes: notes,
        password: oldProfile.password || "admin123"
    };

    localStorage.setItem("adminProfile", JSON.stringify(updatedProfile));
    localStorage.setItem("loggedUser", username);

    alert("Admin profile updated successfully.");
    loadAdminProfilePage();
}

function changeAdminPassword() {
    let currentPassword = document.getElementById("adminCurrentPassword").value.trim();
    let newPassword = document.getElementById("adminNewPassword").value.trim();
    let confirmPassword = document.getElementById("adminConfirmPassword").value.trim();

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

    let profile = getAdminProfileData();

    if (currentPassword !== profile.password) {
        alert("Current password is incorrect.");
        return;
    }

    profile.password = newPassword;
    localStorage.setItem("adminProfile", JSON.stringify(profile));

    document.getElementById("adminCurrentPassword").value = "";
    document.getElementById("adminNewPassword").value = "";
    document.getElementById("adminConfirmPassword").value = "";

    alert("Admin password changed successfully.");
}

function updateAdminProfileSummary() {
    let users = JSON.parse(localStorage.getItem("users")) || [];
    let customerOrders = JSON.parse(localStorage.getItem("customerOrders")) || [];

    let customers = users.filter(user => user.role === "CUSTOMER").length;
    let sellers = users.filter(user => user.role === "SELLER").length;

    if (customers === 0) customers = 24;
    if (sellers === 0) sellers = 8;

    setAdminText("adminProfileCustomers", customers);
    setAdminText("adminProfileSellers", sellers);
    setAdminText("adminProfileOrders", customerOrders.length || 18);
}
function logout(event) {
    if (event) {
        event.preventDefault();
    }

    localStorage.removeItem("loggedUser");
    localStorage.removeItem("loggedRole");

    window.location.href = "../public/login.html";
}
let adminOrdersData = [];

async function loadAdminOrders() {
    const tableBody = document.getElementById("adminOrdersTableBody");

    if (!tableBody) {
        return;
    }

    tableBody.innerHTML = `
        <tr>
            <td colspan="8">Loading orders...</td>
        </tr>
    `;

    try {
        const response = await fetch("http://localhost:5000/api/admin/orders");
        const data = await response.json();

        if (!data.success || !Array.isArray(data.orders)) {
            tableBody.innerHTML = `
                <tr>
                    <td colspan="8">Orders could not be loaded.</td>
                </tr>
            `;
            return;
        }

        adminOrdersData = data.orders;

        renderAdminOrders(adminOrdersData);
        updateAdminOrderCards(adminOrdersData);

    } catch (error) {
        console.error("Admin orders loading error:", error);

        tableBody.innerHTML = `
            <tr>
                <td colspan="8">Backend server error.</td>
            </tr>
        `;
    }
}

function renderAdminOrders(orders) {
    const tableBody = document.getElementById("adminOrdersTableBody");

    if (!tableBody) {
        return;
    }

    tableBody.innerHTML = "";

    if (orders.length === 0) {
        tableBody.innerHTML = `
            <tr>
                <td colspan="8">No orders found.</td>
            </tr>
        `;
        return;
    }

    orders.forEach(order => {
        tableBody.innerHTML += `
            <tr data-status="${order.ORDER_STATUS}">
                <td><strong>ORD${order.ORDER_ID}</strong></td>
                <td>${order.CUSTOMER_NAME}</td>
                <td>${order.EMAIL}</td>
                <td>Rs. ${Number(order.TOTAL_AMOUNT).toLocaleString()}</td>

                <td>
                    <span class="status ${getAdminStatusClass(order.PAYMENT_STATUS)}">
                        ${order.PAYMENT_STATUS || "N/A"}
                    </span>
                </td>

                <td>
                    <span class="status ${getAdminStatusClass(order.DELIVERY_STATUS)}">
                        ${order.DELIVERY_STATUS || "N/A"}
                    </span>
                </td>

                <td>
                    <span class="status ${getAdminStatusClass(order.ORDER_STATUS)}">
                        ${order.ORDER_STATUS}
                    </span>
                </td>

                <td>
                    <button class="table-btn edit-btn" onclick="viewAdminOrder(${order.ORDER_ID})">
                        View
                    </button>

                    <button class="table-btn edit-btn" onclick="updateAdminDeliveryStatus(${order.ORDER_ID})">
                        Update
                    </button>
                </td>
            </tr>
        `;
    });
}

function updateAdminOrderCards(orders) {
    const totalOrders = orders.length;

    const completedOrders = orders.filter(order =>
        order.DELIVERY_STATUS === "DELIVERED" ||
        order.ORDER_STATUS === "COMPLETED"
    ).length;

    const pendingOrders = orders.filter(order =>
        order.PAYMENT_STATUS === "PENDING" ||
        order.ORDER_STATUS === "PENDING"
    ).length;

    const inDeliveryOrders = orders.filter(order =>
        order.DELIVERY_STATUS === "PROCESSING" ||
        order.DELIVERY_STATUS === "SHIPPED" ||
        order.DELIVERY_STATUS === "OUT FOR DELIVERY"
    ).length;

    setAdminText("adminTotalOrders", totalOrders);
    setAdminText("adminCompletedOrders", completedOrders);
    setAdminText("adminPendingOrders", pendingOrders);
    setAdminText("adminDeliveryOrders", inDeliveryOrders);
}

function getAdminStatusClass(status) {
    if (!status) {
        return "pending-status";
    }

    status = status.toUpperCase();

    if (
        status === "SUCCESS" ||
        status === "CONFIRMED" ||
        status === "DELIVERED" ||
        status === "COMPLETED"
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
        status === "CANCELLED"
    ) {
        return "danger-status";
    }

    return "pending-status";
}

function filterOrders() {
    const searchInput = document.getElementById("orderSearch").value.toLowerCase();
    const statusFilter = document.getElementById("orderStatusFilter").value.toUpperCase();

    let filteredOrders = adminOrdersData.filter(order => {
        let matchesSearch =
            String(order.ORDER_ID).includes(searchInput) ||
            order.CUSTOMER_NAME.toLowerCase().includes(searchInput) ||
            order.EMAIL.toLowerCase().includes(searchInput) ||
            order.ORDER_STATUS.toLowerCase().includes(searchInput) ||
            String(order.TOTAL_AMOUNT).includes(searchInput);

        let matchesStatus =
            statusFilter === "ALL" ||
            order.ORDER_STATUS === statusFilter ||
            order.PAYMENT_STATUS === statusFilter ||
            order.DELIVERY_STATUS === statusFilter;

        return matchesSearch && matchesStatus;
    });

    renderAdminOrders(filteredOrders);
}

function viewAdminOrder(orderId) {
    const order = adminOrdersData.find(item => item.ORDER_ID === orderId);

    if (!order) {
        alert("Order not found.");
        return;
    }

    alert(
        "Order ID: ORD" + order.ORDER_ID +
        "\nCustomer: " + order.CUSTOMER_NAME +
        "\nEmail: " + order.EMAIL +
        "\nAmount: Rs. " + Number(order.TOTAL_AMOUNT).toLocaleString() +
        "\nPayment: " + order.PAYMENT_STATUS +
        "\nDelivery: " + order.DELIVERY_STATUS +
        "\nOrder Status: " + order.ORDER_STATUS
    );
}

async function updateAdminDeliveryStatus(orderId) {
    let newStatus = prompt(
        "Enter new delivery status:\n\nPROCESSING\nSHIPPED\nOUT FOR DELIVERY\nDELIVERED\nCANCELLED"
    );

    if (!newStatus) {
        return;
    }

    newStatus = newStatus.trim().toUpperCase();

    const allowedStatuses = [
        "PROCESSING",
        "SHIPPED",
        "OUT FOR DELIVERY",
        "DELIVERED",
        "CANCELLED"
    ];

    if (!allowedStatuses.includes(newStatus)) {
        alert("Invalid status. Please enter a valid delivery status.");
        return;
    }

    try {
        const response = await fetch("http://localhost:5000/api/admin/delivery/update", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                orderId: orderId,
                newStatus: newStatus
            })
        });

        const data = await response.json();

        if (!data.success) {
            alert(data.message || data.error || "Delivery status update failed.");
            return;
        }

        alert("Delivery status updated successfully.");

        loadAdminOrders();

    } catch (error) {
        console.error("Delivery update error:", error);
        alert("Backend server error. Please check backend.");
    }
}

document.addEventListener("DOMContentLoaded", loadAdminOrders);

let adminProductsData = [];

async function loadAdminProducts() {
    const tableBody = document.getElementById("adminProductsTableBody");

    if (!tableBody) {
        return;
    }

    tableBody.innerHTML = `
        <tr>
            <td colspan="7">Loading products...</td>
        </tr>
    `;

    try {
        const response = await fetch("http://localhost:5000/api/admin/products");
        const data = await response.json();

        if (!data.success || !Array.isArray(data.products)) {
            tableBody.innerHTML = `
                <tr>
                    <td colspan="7">Products could not be loaded.</td>
                </tr>
            `;
            return;
        }

        adminProductsData = data.products;
        renderAdminProducts(adminProductsData);
        updateAdminProductCards(adminProductsData);

    } catch (error) {
        console.error("Admin products loading error:", error);

        tableBody.innerHTML = `
            <tr>
                <td colspan="7">Backend server error.</td>
            </tr>
        `;
    }
}

function renderAdminProducts(products) {
    const tableBody = document.getElementById("adminProductsTableBody");

    if (!tableBody) {
        return;
    }

    tableBody.innerHTML = "";

    if (products.length === 0) {
        tableBody.innerHTML = `
            <tr>
                <td colspan="7">No products found.</td>
            </tr>
        `;
        return;
    }

    products.forEach(product => {
        let stockStatus = getProductStockStatus(product.STOCK_QUANTITY);
        let statusClass = getAdminStatusClass(product.STATUS);

        if (stockStatus === "LOW STOCK") {
            statusClass = "pending-status";
        }

        if (stockStatus === "OUT OF STOCK") {
            statusClass = "danger-status";
        }

        tableBody.innerHTML += `
            <tr>
                <td>${product.PRODUCT_ID}</td>
                <td>
                    <strong>${product.PRODUCT_NAME}</strong>
                    <td>
    ${
        product.IMAGE_URL
            ? `<img src="${product.IMAGE_URL}" class="table-product-img" alt="Product Image">`
            : "No Image"
    }
</td>
                    <br>
                    <small>${product.DESCRIPTION || "No description"}</small>
                </td>
                <td>${product.CATEGORY_NAME}</td>
                <td>${product.SHOP_NAME}</td>
                <td>Rs. ${Number(product.PRICE).toLocaleString()}</td>
                <td>${product.STOCK_QUANTITY}</td>
                <td>
                    <span class="status ${statusClass}">
                        ${product.STATUS} / ${stockStatus}
                    </span>
                </td>
            </tr>
        `;
    });
}

function getProductStockStatus(stockQuantity) {
    stockQuantity = Number(stockQuantity);

    if (stockQuantity <= 0) {
        return "OUT OF STOCK";
    }

    if (stockQuantity <= 5) {
        return "LOW STOCK";
    }

    return "IN STOCK";
}

function updateAdminProductCards(products) {
    const totalProducts = products.length;

    const activeProducts = products.filter(product =>
        product.STATUS === "ACTIVE"
    ).length;

    const lowStockProducts = products.filter(product =>
        Number(product.STOCK_QUANTITY) > 0 &&
        Number(product.STOCK_QUANTITY) <= 5
    ).length;

    const outOfStockProducts = products.filter(product =>
        Number(product.STOCK_QUANTITY) <= 0
    ).length;

    setAdminText("adminTotalProducts", totalProducts);
    setAdminText("adminActiveProducts", activeProducts);
    setAdminText("adminLowStockProducts", lowStockProducts);
    setAdminText("adminOutOfStockProducts", outOfStockProducts);
}

function filterAdminProducts() {
    const searchInput = document.getElementById("productSearch")
        ? document.getElementById("productSearch").value.toLowerCase()
        : "";

    const statusFilter = document.getElementById("productStatusFilter")
        ? document.getElementById("productStatusFilter").value.toUpperCase()
        : "ALL";

    let filteredProducts = adminProductsData.filter(product => {
        let stockStatus = getProductStockStatus(product.STOCK_QUANTITY);

        let matchesSearch =
            String(product.PRODUCT_ID).includes(searchInput) ||
            product.PRODUCT_NAME.toLowerCase().includes(searchInput) ||
            product.CATEGORY_NAME.toLowerCase().includes(searchInput) ||
            product.SHOP_NAME.toLowerCase().includes(searchInput);

        let matchesStatus =
            statusFilter === "ALL" ||
            product.STATUS === statusFilter ||
            stockStatus === statusFilter;

        return matchesSearch && matchesStatus;
    });

    renderAdminProducts(filteredProducts);
}

document.addEventListener("DOMContentLoaded", loadAdminProducts);

let adminCustomersData = [];

async function loadAdminCustomers() {
    const tableBody = document.getElementById("adminCustomersTableBody");

    if (!tableBody) {
        return;
    }

    tableBody.innerHTML = `
        <tr>
            <td colspan="7">Loading customers...</td>
        </tr>
    `;

    try {
        const response = await fetch("http://localhost:5000/api/admin/customers");
        const data = await response.json();

        if (!data.success || !Array.isArray(data.customers)) {
            tableBody.innerHTML = `
                <tr>
                    <td colspan="7">Customers could not be loaded.</td>
                </tr>
            `;
            return;
        }

        adminCustomersData = data.customers;

        renderAdminCustomers(adminCustomersData);
        updateAdminCustomerCards(adminCustomersData);

    } catch (error) {
        console.error("Admin customers loading error:", error);

        tableBody.innerHTML = `
            <tr>
                <td colspan="7">Backend server error.</td>
            </tr>
        `;
    }
}

function renderAdminCustomers(customers) {
    const tableBody = document.getElementById("adminCustomersTableBody");

    if (!tableBody) {
        return;
    }

    tableBody.innerHTML = "";

    if (customers.length === 0) {
        tableBody.innerHTML = `
            <tr>
                <td colspan="7">No customers found.</td>
            </tr>
        `;
        return;
    }

    customers.forEach(customer => {
        tableBody.innerHTML += `
            <tr>
                <td>${customer.CUSTOMER_ID}</td>
                <td>
                    <strong>${customer.FULL_NAME}</strong>
                    <br>
                    <small>${customer.ADDRESS || "No address"}</small>
                </td>
                <td>${customer.EMAIL}</td>
                <td>${customer.PHONE || "N/A"}</td>
                <td>${customer.CITY || "N/A"}</td>
                <td>
                    <span class="status ${getAdminStatusClass(customer.STATUS)}">
                        ${customer.STATUS}
                    </span>
                </td>
                <td>${formatAdminDate(customer.CREATED_DATE)}</td>
            </tr>
        `;
    });
}

function updateAdminCustomerCards(customers) {
    const totalCustomers = customers.length;

    const activeCustomers = customers.filter(customer =>
        customer.STATUS === "ACTIVE"
    ).length;

    const inactiveCustomers = customers.filter(customer =>
        customer.STATUS !== "ACTIVE"
    ).length;

    setAdminText("adminTotalCustomers", totalCustomers);
    setAdminText("adminActiveCustomers", activeCustomers);
    setAdminText("adminInactiveCustomers", inactiveCustomers);
}

function formatAdminDate(dateValue) {
    if (!dateValue) {
        return "N/A";
    }

    return new Date(dateValue).toLocaleDateString();
}

function filterAdminCustomers() {
    const searchInput = document.getElementById("customerSearch")
        ? document.getElementById("customerSearch").value.toLowerCase()
        : "";

    const statusFilter = document.getElementById("customerStatusFilter")
        ? document.getElementById("customerStatusFilter").value.toUpperCase()
        : "ALL";

    let filteredCustomers = adminCustomersData.filter(customer => {
        let matchesSearch =
            String(customer.CUSTOMER_ID).includes(searchInput) ||
            customer.FULL_NAME.toLowerCase().includes(searchInput) ||
            customer.EMAIL.toLowerCase().includes(searchInput) ||
            String(customer.PHONE || "").toLowerCase().includes(searchInput) ||
            String(customer.CITY || "").toLowerCase().includes(searchInput);

        let matchesStatus =
            statusFilter === "ALL" ||
            customer.STATUS === statusFilter;

        return matchesSearch && matchesStatus;
    });

    renderAdminCustomers(filteredCustomers);
}

document.addEventListener("DOMContentLoaded", loadAdminCustomers);

let adminSellersData = [];

async function loadAdminSellers() {
    const tableBody = document.getElementById("adminSellersTableBody");

    if (!tableBody) {
        return;
    }

    tableBody.innerHTML = `
        <tr>
            <td colspan="8">Loading sellers...</td>
        </tr>
    `;

    try {
        const response = await fetch("http://localhost:5000/api/admin/sellers");
        const data = await response.json();

        if (!data.success || !Array.isArray(data.sellers)) {
            tableBody.innerHTML = `
                <tr>
                    <td colspan="8">Sellers could not be loaded.</td>
                </tr>
            `;
            return;
        }

        adminSellersData = data.sellers;

        renderAdminSellers(adminSellersData);
        updateAdminSellerCards(adminSellersData);

    } catch (error) {
        console.error("Admin sellers loading error:", error);

        tableBody.innerHTML = `
            <tr>
                <td colspan="8">Backend server error.</td>
            </tr>
        `;
    }
}

function renderAdminSellers(sellers) {
    const tableBody = document.getElementById("adminSellersTableBody");

    if (!tableBody) {
        return;
    }

    tableBody.innerHTML = "";

    if (sellers.length === 0) {
        tableBody.innerHTML = `
            <tr>
                <td colspan="8">No sellers found.</td>
            </tr>
        `;
        return;
    }

    sellers.forEach(seller => {
        tableBody.innerHTML += `
            <tr>
                <td>${seller.SELLER_ID}</td>
                <td>
                    <strong>${seller.SHOP_NAME}</strong>
                    <br>
                    <small>${seller.ADDRESS || "No address"}</small>
                </td>
                <td>${seller.OWNER_NAME}</td>
                <td>${seller.EMAIL}</td>
                <td>${seller.PHONE || "N/A"}</td>
                <td>${seller.CITY || "N/A"}</td>
                <td>
                    <span class="status ${getAdminStatusClass(seller.STATUS)}">
                        ${seller.STATUS}
                    </span>
                </td>
                <td>${formatAdminDate(seller.CREATED_DATE)}</td>
            </tr>
        `;
    });
}

function updateAdminSellerCards(sellers) {
    const totalSellers = sellers.length;

    const approvedSellers = sellers.filter(seller =>
        seller.STATUS === "APPROVED"
    ).length;

    const pendingSellers = sellers.filter(seller =>
        seller.STATUS === "PENDING"
    ).length;

    const inactiveSellers = sellers.filter(seller =>
        seller.STATUS !== "APPROVED" && seller.STATUS !== "PENDING"
    ).length;

    setAdminText("adminTotalSellers", totalSellers);
    setAdminText("adminApprovedSellers", approvedSellers);
    setAdminText("adminPendingSellers", pendingSellers);
    setAdminText("adminInactiveSellers", inactiveSellers);
}

function filterAdminSellers() {
    const searchInput = document.getElementById("sellerSearch")
        ? document.getElementById("sellerSearch").value.toLowerCase()
        : "";

    const statusFilter = document.getElementById("sellerStatusFilter")
        ? document.getElementById("sellerStatusFilter").value.toUpperCase()
        : "ALL";

    let filteredSellers = adminSellersData.filter(seller => {
        let matchesSearch =
            String(seller.SELLER_ID).includes(searchInput) ||
            seller.SHOP_NAME.toLowerCase().includes(searchInput) ||
            seller.OWNER_NAME.toLowerCase().includes(searchInput) ||
            seller.EMAIL.toLowerCase().includes(searchInput) ||
            String(seller.CITY || "").toLowerCase().includes(searchInput);

        let matchesStatus =
            statusFilter === "ALL" ||
            seller.STATUS === statusFilter;

        return matchesSearch && matchesStatus;
    });

    renderAdminSellers(filteredSellers);
}

document.addEventListener("DOMContentLoaded", loadAdminSellers);
let adminPaymentsData = [];

async function loadAdminPayments() {
    const tableBody = document.getElementById("adminPaymentsTableBody");

    if (!tableBody) {
        return;
    }

    tableBody.innerHTML = `
        <tr>
            <td colspan="8">Loading payments...</td>
        </tr>
    `;

    try {
        const response = await fetch("http://localhost:5000/api/admin/payments");
        const data = await response.json();

        if (!data.success || !Array.isArray(data.payments)) {
            tableBody.innerHTML = `
                <tr>
                    <td colspan="8">Payments could not be loaded.</td>
                </tr>
            `;
            return;
        }

        adminPaymentsData = data.payments;

        renderAdminPayments(adminPaymentsData);
        updateAdminPaymentCards(adminPaymentsData);

    } catch (error) {
        console.error("Admin payments loading error:", error);

        tableBody.innerHTML = `
            <tr>
                <td colspan="8">Backend server error.</td>
            </tr>
        `;
    }
}

function renderAdminPayments(payments) {
    const tableBody = document.getElementById("adminPaymentsTableBody");

    if (!tableBody) {
        return;
    }

    tableBody.innerHTML = "";

    if (payments.length === 0) {
        tableBody.innerHTML = `
            <tr>
                <td colspan="8">No payments found.</td>
            </tr>
        `;
        return;
    }

    payments.forEach(payment => {
        tableBody.innerHTML += `
            <tr>
                <td>PAY${payment.PAYMENT_ID}</td>
                <td>ORD${payment.ORDER_ID}</td>
                <td>${payment.CUSTOMER_NAME}</td>
                <td>${payment.PAYMENT_METHOD}</td>
                <td>
                    <span class="status ${getAdminStatusClass(payment.PAYMENT_STATUS)}">
                        ${payment.PAYMENT_STATUS}
                    </span>
                </td>
                <td>Rs. ${Number(payment.AMOUNT).toLocaleString()}</td>
                <td>${formatAdminDate(payment.PAYMENT_DATE)}</td>
                <td>
                    <span class="status ${getAdminStatusClass(payment.ORDER_STATUS)}">
                        ${payment.ORDER_STATUS}
                    </span>
                </td>
            </tr>
        `;
    });
}

function updateAdminPaymentCards(payments) {
    const totalPayments = payments.length;

    const successPayments = payments.filter(payment =>
        payment.PAYMENT_STATUS === "SUCCESS"
    ).length;

    const pendingPayments = payments.filter(payment =>
        payment.PAYMENT_STATUS === "PENDING"
    ).length;

    const totalRevenue = payments
        .filter(payment => payment.PAYMENT_STATUS === "SUCCESS")
        .reduce((total, payment) => total + Number(payment.AMOUNT), 0);

    setAdminText("adminTotalPayments", totalPayments);
    setAdminText("adminSuccessPayments", successPayments);
    setAdminText("adminPendingPayments", pendingPayments);
    setAdminText("adminTotalRevenue", "Rs. " + totalRevenue.toLocaleString());
}

function filterAdminPayments() {
    const searchInput = document.getElementById("paymentSearch")
        ? document.getElementById("paymentSearch").value.toLowerCase()
        : "";

    const statusFilter = document.getElementById("paymentStatusFilter")
        ? document.getElementById("paymentStatusFilter").value.toUpperCase()
        : "ALL";

    let filteredPayments = adminPaymentsData.filter(payment => {
        let matchesSearch =
            String(payment.PAYMENT_ID).includes(searchInput) ||
            String(payment.ORDER_ID).includes(searchInput) ||
            payment.CUSTOMER_NAME.toLowerCase().includes(searchInput) ||
            payment.PAYMENT_METHOD.toLowerCase().includes(searchInput) ||
            String(payment.AMOUNT).includes(searchInput);

        let matchesStatus =
            statusFilter === "ALL" ||
            payment.PAYMENT_STATUS === statusFilter ||
            payment.ORDER_STATUS === statusFilter;

        return matchesSearch && matchesStatus;
    });

    renderAdminPayments(filteredPayments);
}

document.addEventListener("DOMContentLoaded", loadAdminPayments);
let adminDeliveriesData = [];

async function loadAdminDeliveries() {
    const tableBody = document.getElementById("adminDeliveriesTableBody");

    if (!tableBody) {
        return;
    }

    tableBody.innerHTML = `
        <tr>
            <td colspan="8">Loading deliveries...</td>
        </tr>
    `;

    try {
        const response = await fetch("http://localhost:5000/api/admin/deliveries");
        const data = await response.json();

        if (!data.success || !Array.isArray(data.deliveries)) {
            tableBody.innerHTML = `
                <tr>
                    <td colspan="8">Deliveries could not be loaded.</td>
                </tr>
            `;
            return;
        }

        adminDeliveriesData = data.deliveries;

        renderAdminDeliveries(adminDeliveriesData);
        updateAdminDeliveryCards(adminDeliveriesData);

    } catch (error) {
        console.error("Admin deliveries loading error:", error);

        tableBody.innerHTML = `
            <tr>
                <td colspan="8">Backend server error.</td>
            </tr>
        `;
    }
}

function renderAdminDeliveries(deliveries) {
    const tableBody = document.getElementById("adminDeliveriesTableBody");

    if (!tableBody) {
        return;
    }

    tableBody.innerHTML = "";

    if (deliveries.length === 0) {
        tableBody.innerHTML = `
            <tr>
                <td colspan="8">No deliveries found.</td>
            </tr>
        `;
        return;
    }

    deliveries.forEach(delivery => {
        tableBody.innerHTML += `
            <tr>
                <td>DLV${delivery.DELIVERY_ID}</td>
                <td>ORD${delivery.ORDER_ID}</td>
                <td>${delivery.CUSTOMER_NAME}</td>
                <td>${delivery.DELIVERY_ADDRESS}</td>
                <td>${delivery.DELIVERY_CITY || "N/A"}</td>
                <td>
                    <span class="status ${getAdminStatusClass(delivery.DELIVERY_STATUS)}">
                        ${delivery.DELIVERY_STATUS}
                    </span>
                </td>
                <td>${formatAdminDate(delivery.ESTIMATED_DATE)}</td>
                <td>
                    <span class="status ${getAdminStatusClass(delivery.ORDER_STATUS)}">
                        ${delivery.ORDER_STATUS}
                    </span>
                </td>
            </tr>
        `;
    });
}

function updateAdminDeliveryCards(deliveries) {
    const totalDeliveries = deliveries.length;

    const processingDeliveries = deliveries.filter(delivery =>
        delivery.DELIVERY_STATUS === "PROCESSING"
    ).length;

    const shippedDeliveries = deliveries.filter(delivery =>
        delivery.DELIVERY_STATUS === "SHIPPED" ||
        delivery.DELIVERY_STATUS === "OUT FOR DELIVERY"
    ).length;

    const deliveredDeliveries = deliveries.filter(delivery =>
        delivery.DELIVERY_STATUS === "DELIVERED"
    ).length;

    setAdminText("adminTotalDeliveries", totalDeliveries);
    setAdminText("adminProcessingDeliveries", processingDeliveries);
    setAdminText("adminShippedDeliveries", shippedDeliveries);
    setAdminText("adminDeliveredDeliveries", deliveredDeliveries);
}

function filterAdminDeliveries() {
    const searchInput = document.getElementById("deliverySearch")
        ? document.getElementById("deliverySearch").value.toLowerCase()
        : "";

    const statusFilter = document.getElementById("deliveryStatusFilter")
        ? document.getElementById("deliveryStatusFilter").value.toUpperCase()
        : "ALL";

    let filteredDeliveries = adminDeliveriesData.filter(delivery => {
        let matchesSearch =
            String(delivery.DELIVERY_ID).includes(searchInput) ||
            String(delivery.ORDER_ID).includes(searchInput) ||
            delivery.CUSTOMER_NAME.toLowerCase().includes(searchInput) ||
            String(delivery.DELIVERY_CITY || "").toLowerCase().includes(searchInput) ||
            String(delivery.DELIVERY_ADDRESS || "").toLowerCase().includes(searchInput);

        let matchesStatus =
            statusFilter === "ALL" ||
            delivery.DELIVERY_STATUS === statusFilter ||
            delivery.ORDER_STATUS === statusFilter;

        return matchesSearch && matchesStatus;
    });

    renderAdminDeliveries(filteredDeliveries);
}

document.addEventListener("DOMContentLoaded", loadAdminDeliveries);

async function loadAdminDashboard() {
    const totalCustomers = document.getElementById("dashboardTotalCustomers");

    if (!totalCustomers) {
        return;
    }

    try {
        const response = await fetch("http://localhost:5000/api/admin/dashboard");
        const data = await response.json();

        if (!data.success || !data.dashboard) {
            console.error("Dashboard data could not be loaded.");
            return;
        }

        const dashboard = data.dashboard;

        setAdminText("dashboardTotalCustomers", dashboard.TOTAL_CUSTOMERS);
        setAdminText("dashboardTotalSellers", dashboard.TOTAL_SELLERS);
        setAdminText("dashboardTotalProducts", dashboard.TOTAL_PRODUCTS);
        setAdminText("dashboardTotalOrders", dashboard.TOTAL_ORDERS);
        setAdminText("dashboardSuccessfulPayments", dashboard.SUCCESSFUL_PAYMENTS);
        setAdminText("dashboardProcessingDeliveries", dashboard.PROCESSING_DELIVERIES);
        setAdminText("dashboardLowStockProducts", dashboard.LOW_STOCK_PRODUCTS);

        setAdminText(
            "dashboardTotalRevenue",
            "Rs. " + Number(dashboard.TOTAL_REVENUE).toLocaleString()
        );

    } catch (error) {
        console.error("Admin dashboard loading error:", error);
    }
}

document.addEventListener("DOMContentLoaded", loadAdminDashboard);

async function loadAdminReports() {
    const reportMarker = document.getElementById("reportTotalRevenue");

    if (!reportMarker) {
        return;
    }

    try {
        const response = await fetch("http://localhost:5000/api/admin/reports");
        const data = await response.json();

        if (!data.success) {
            console.error("Reports data could not be loaded.");
            return;
        }

        updateReportSummary(data.summary);
        renderOrderStatusReport(data.orderStatus);
        renderPaymentStatusReport(data.paymentStatus);
        renderDeliveryStatusReport(data.deliveryStatus);
        renderTopProductsReport(data.topProducts);

    } catch (error) {
        console.error("Admin reports loading error:", error);
    }
}

function updateReportSummary(summary) {
    if (!summary) {
        return;
    }

    setAdminText("reportTotalOrders", summary.TOTAL_ORDERS);
    setAdminText("reportTotalCustomers", summary.TOTAL_CUSTOMERS);
    setAdminText("reportTotalSellers", summary.TOTAL_SELLERS);
    setAdminText("reportTotalProducts", summary.TOTAL_PRODUCTS);
    setAdminText("reportSuccessfulPayments", summary.SUCCESSFUL_PAYMENTS);
    setAdminText("reportDeliveredOrders", summary.DELIVERED_ORDERS);
    setAdminText("reportLowStockProducts", summary.LOW_STOCK_PRODUCTS);

    setAdminText(
        "reportTotalRevenue",
        "Rs. " + Number(summary.TOTAL_REVENUE).toLocaleString()
    );
}

function renderOrderStatusReport(orderStatus) {
    const tableBody = document.getElementById("reportOrderStatusTableBody");

    if (!tableBody) {
        return;
    }

    tableBody.innerHTML = "";

    if (!orderStatus || orderStatus.length === 0) {
        tableBody.innerHTML = `
            <tr>
                <td colspan="2">No order report data found.</td>
            </tr>
        `;
        return;
    }

    orderStatus.forEach(item => {
        tableBody.innerHTML += `
            <tr>
                <td>
                    <span class="status ${getReportStatusClass(item.ORDER_STATUS)}">
                        ${item.ORDER_STATUS}
                    </span>
                </td>
                <td>${item.TOTAL}</td>
            </tr>
        `;
    });
}

function renderPaymentStatusReport(paymentStatus) {
    const tableBody = document.getElementById("reportPaymentStatusTableBody");

    if (!tableBody) {
        return;
    }

    tableBody.innerHTML = "";

    if (!paymentStatus || paymentStatus.length === 0) {
        tableBody.innerHTML = `
            <tr>
                <td colspan="3">No payment report data found.</td>
            </tr>
        `;
        return;
    }

    paymentStatus.forEach(item => {
        tableBody.innerHTML += `
            <tr>
                <td>
                    <span class="status ${getReportStatusClass(item.PAYMENT_STATUS)}">
                        ${item.PAYMENT_STATUS}
                    </span>
                </td>
                <td>${item.TOTAL}</td>
                <td>Rs. ${Number(item.AMOUNT).toLocaleString()}</td>
            </tr>
        `;
    });
}

function renderDeliveryStatusReport(deliveryStatus) {
    const tableBody = document.getElementById("reportDeliveryStatusTableBody");

    if (!tableBody) {
        return;
    }

    tableBody.innerHTML = "";

    if (!deliveryStatus || deliveryStatus.length === 0) {
        tableBody.innerHTML = `
            <tr>
                <td colspan="2">No delivery report data found.</td>
            </tr>
        `;
        return;
    }

    deliveryStatus.forEach(item => {
        tableBody.innerHTML += `
            <tr>
                <td>
                    <span class="status ${getReportStatusClass(item.DELIVERY_STATUS)}">
                        ${item.DELIVERY_STATUS}
                    </span>
                </td>
                <td>${item.TOTAL}</td>
            </tr>
        `;
    });
}

function renderTopProductsReport(topProducts) {
    const tableBody = document.getElementById("reportTopProductsTableBody");

    if (!tableBody) {
        return;
    }

    tableBody.innerHTML = "";

    if (!topProducts || topProducts.length === 0) {
        tableBody.innerHTML = `
            <tr>
                <td colspan="3">No top product data found.</td>
            </tr>
        `;
        return;
    }

    topProducts.forEach(product => {
        tableBody.innerHTML += `
            <tr>
                <td>${product.PRODUCT_NAME}</td>
                <td>${product.UNITS_SOLD}</td>
                <td>Rs. ${Number(product.SALES_AMOUNT).toLocaleString()}</td>
            </tr>
        `;
    });
}

function getReportStatusClass(status) {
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

document.addEventListener("DOMContentLoaded", loadAdminReports);

let adminLogsData = [];

async function loadAdminLogs() {
    const tableBody = document.getElementById("adminLogsTableBody");

    if (!tableBody) {
        return;
    }

    tableBody.innerHTML = `
        <tr>
            <td colspan="7">Loading activity logs...</td>
        </tr>
    `;

    try {
        const response = await fetch("http://localhost:5000/api/admin/logs");
        const data = await response.json();

        if (!data.success || !Array.isArray(data.logs)) {
            tableBody.innerHTML = `
                <tr>
                    <td colspan="7">Activity logs could not be loaded.</td>
                </tr>
            `;
            return;
        }

        adminLogsData = data.logs;

        renderAdminLogs(adminLogsData);
        updateAdminLogCards(adminLogsData);

    } catch (error) {
        console.error("Admin logs loading error:", error);

        tableBody.innerHTML = `
            <tr>
                <td colspan="7">Backend server error.</td>
            </tr>
        `;
    }
}

function renderAdminLogs(logs) {
    const tableBody = document.getElementById("adminLogsTableBody");

    if (!tableBody) {
        return;
    }

    tableBody.innerHTML = "";

    if (!logs || logs.length === 0) {
        tableBody.innerHTML = `
            <tr>
                <td colspan="7">No activity logs found.</td>
            </tr>
        `;
        return;
    }

    logs.forEach(log => {
        tableBody.innerHTML += `
            <tr>
                <td>${log.type || "N/A"}</td>
                <td>${log.activity || "N/A"}</td>
                <td>${log.username || "N/A"}</td>
                <td>${log.role || "N/A"}</td>
                <td>${log.description || "N/A"}</td>
                <td>
                    <span class="status ${getLogStatusClass(log.status)}">
                        ${log.status || "N/A"}
                    </span>
                </td>
                <td>${formatLogDate(log.time)}</td>
            </tr>
        `;
    });
}

function updateAdminLogCards(logs) {
    const totalLogs = logs.length;

    const userLogs = logs.filter(log =>
        log.type === "USER"
    ).length;

    const orderPaymentLogs = logs.filter(log =>
        log.type === "ORDER / PAYMENT"
    ).length;

    const deliveryLogs = logs.filter(log =>
        log.type === "DELIVERY"
    ).length;

    setAdminText("adminTotalLogs", totalLogs);
    setAdminText("adminUserLogs", userLogs);
    setAdminText("adminOrderPaymentLogs", orderPaymentLogs);
    setAdminText("adminDeliveryLogs", deliveryLogs);
}

function filterAdminLogs() {
    const searchInput = document.getElementById("logSearch")
        ? document.getElementById("logSearch").value.toLowerCase()
        : "";

    const typeFilter = document.getElementById("logTypeFilter")
        ? document.getElementById("logTypeFilter").value
        : "ALL";

    let filteredLogs = adminLogsData.filter(log => {
        let searchableText = `
            ${log.type || ""}
            ${log.activity || ""}
            ${log.username || ""}
            ${log.role || ""}
            ${log.description || ""}
            ${log.status || ""}
        `.toLowerCase();

        let matchesSearch = searchableText.includes(searchInput);

        let matchesType =
            typeFilter === "ALL" ||
            log.type === typeFilter;

        return matchesSearch && matchesType;
    });

    renderAdminLogs(filteredLogs);
}

function getLogStatusClass(status) {
    if (!status) {
        return "pending-status";
    }

    status = status.toUpperCase();

    if (
        status === "SUCCESS" ||
        status === "COMPLETED" ||
        status === "ACTIVE" ||
        status === "DELIVERED"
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
        status === "FAILED" ||
        status === "ERROR" ||
        status === "CANCELLED" ||
        status === "BLOCKED"
    ) {
        return "danger-status";
    }

    return "info-status";
}

function formatLogDate(dateValue) {
    if (!dateValue) {
        return "N/A";
    }

    const date = new Date(dateValue);

    if (isNaN(date.getTime())) {
        return "N/A";
    }

    return date.toLocaleString();
}

document.addEventListener("DOMContentLoaded", loadAdminLogs);


//    UNIVERSAL ADMIN SEARCH FIX
//    This makes admin search boxes work with typing,
//    dropdown change and search button clicks.
function safeRunAdminFilter(functionName) {
    if (typeof window[functionName] === "function") {
        window[functionName]();
    } else {
        console.warn(functionName + " function not found.");
    }
}

function bindAdminSearch(inputId, selectId, functionName) {
    const input = document.getElementById(inputId);
    const select = document.getElementById(selectId);

    if (input) {
        input.addEventListener("input", function () {
            safeRunAdminFilter(functionName);
        });

        input.addEventListener("keyup", function (event) {
            if (event.key === "Enter") {
                safeRunAdminFilter(functionName);
            }
        });
    }

    if (select) {
        select.addEventListener("change", function () {
            safeRunAdminFilter(functionName);
        });
    }
}

document.addEventListener("DOMContentLoaded", function () {

    // Admin Products
    bindAdminSearch(
        "productSearch",
        "productStatusFilter",
        "filterAdminProducts"
    );

    // Admin Customers
    bindAdminSearch(
        "customerSearch",
        "customerStatusFilter",
        "filterAdminCustomers"
    );

    // Admin Sellers
    bindAdminSearch(
        "sellerSearch",
        "sellerStatusFilter",
        "filterAdminSellers"
    );

    // Admin Orders
    bindAdminSearch(
        "orderSearch",
        "orderStatusFilter",
        "filterOrders"
    );

    // Admin Payments
    bindAdminSearch(
        "paymentSearch",
        "paymentStatusFilter",
        "filterAdminPayments"
    );

    // Admin Deliveries
    bindAdminSearch(
        "deliverySearch",
        "deliveryStatusFilter",
        "filterAdminDeliveries"
    );

    // Admin Logs
    bindAdminSearch(
        "logSearch",
        "logTypeFilter",
        "filterAdminLogs"
    );
});


//    OLD FUNCTION NAME SUPPORT
//    Some old HTML pages may still call old function names.
//    These aliases prevent button errors.


function searchSeller() {
    safeRunAdminFilter("filterAdminSellers");
}

function filterPayments() {
    safeRunAdminFilter("filterAdminPayments");
}

function filterDeliveries() {
    safeRunAdminFilter("filterAdminDeliveries");
}

/* =====================================================
   ADMIN ADD PRODUCT
===================================================== */

async function loadAddProductFormData() {
    const sellerSelect = document.getElementById("addProductSeller");
    const categorySelect = document.getElementById("addProductCategory");

    if (!sellerSelect || !categorySelect) {
        return;
    }

    try {
        const sellerResponse = await fetch("http://localhost:5000/api/admin/sellers");
        const sellerData = await sellerResponse.json();

        sellerSelect.innerHTML = `<option value="">Select Seller</option>`;

        if (sellerData.success && Array.isArray(sellerData.sellers)) {
            sellerData.sellers.forEach(seller => {
                sellerSelect.innerHTML += `
                    <option value="${seller.SELLER_ID}">
                        ${seller.SHOP_NAME} - ${seller.OWNER_NAME}
                    </option>
                `;
            });
        }

        const categoryResponse = await fetch("http://localhost:5000/api/admin/categories");
        const categoryData = await categoryResponse.json();

        categorySelect.innerHTML = `<option value="">Select Category</option>`;

        if (categoryData.success && Array.isArray(categoryData.categories)) {
            categoryData.categories.forEach(category => {
                categorySelect.innerHTML += `
                    <option value="${category.CATEGORY_ID}">
                        ${category.CATEGORY_NAME}
                    </option>
                `;
            });
        }

    } catch (error) {
        console.error("Product form data loading error:", error);
    }
}

async function addAdminProduct() {
    const sellerId = document.getElementById("addProductSeller").value;
    const categoryId = document.getElementById("addProductCategory").value;
    const productName = document.getElementById("addProductName").value.trim();
    const price = document.getElementById("addProductPrice").value;
    const stockQuantity = document.getElementById("addProductStock").value;
    const status = document.getElementById("addProductStatus").value;
    const description = document.getElementById("addProductDescription").value.trim();

    if (!sellerId || !categoryId || productName === "" || price === "") {
        alert("Seller, category, product name and price are required.");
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
        const response = await fetch("http://localhost:5000/api/admin/products", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                sellerId,
                categoryId,
                productName,
                description,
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

        clearAddProductForm();

        if (typeof loadAdminProducts === "function") {
            loadAdminProducts();
        }

    } catch (error) {
        console.error("Add product error:", error);
        alert("Backend server error. Please check backend server.");
    }
}

function clearAddProductForm() {
    const sellerSelect = document.getElementById("addProductSeller");
    const categorySelect = document.getElementById("addProductCategory");
    const productName = document.getElementById("addProductName");
    const price = document.getElementById("addProductPrice");
    const stock = document.getElementById("addProductStock");
    const status = document.getElementById("addProductStatus");
    const description = document.getElementById("addProductDescription");

    if (sellerSelect) sellerSelect.value = "";
    if (categorySelect) categorySelect.value = "";
    if (productName) productName.value = "";
    if (price) price.value = "";
    if (stock) stock.value = "";
    if (status) status.value = "ACTIVE";
    if (description) description.value = "";
}

document.addEventListener("DOMContentLoaded", loadAddProductFormData);
/* =====================================================
   ADMIN PRODUCT STATUS CONTROL
===================================================== */

function renderAdminProducts(products) {
    const tableBody = document.getElementById("adminProductsTableBody");

    if (!tableBody) {
        return;
    }

    tableBody.innerHTML = "";

    if (!products || products.length === 0) {
        tableBody.innerHTML = `
            <tr>
                <td colspan="9">No products found.</td>
            </tr>
        `;
        return;
    }

    products.forEach(product => {
        const nextStatus = product.STATUS === "ACTIVE" ? "INACTIVE" : "ACTIVE";
        const buttonText = product.STATUS === "ACTIVE" ? "Disable" : "Activate";
        const buttonClass = product.STATUS === "ACTIVE" ? "delete-btn" : "edit-btn";

        tableBody.innerHTML += `
            <tr>
                <td>PRD${product.PRODUCT_ID}</td>
                <td>${product.PRODUCT_NAME}</td>
                <td>${product.SELLER_NAME || product.SHOP_NAME || "N/A"}</td>
                <td>${product.CATEGORY_NAME || "N/A"}</td>
                <td>Rs. ${Number(product.PRICE).toLocaleString()}</td>
                <td>${product.STOCK_QUANTITY}</td>
                <td>
                    <span class="status ${getAdminStatusClass(product.STATUS)}">
                        ${product.STATUS}
                    </span>
                </td>
                <td>${formatAdminDate(product.CREATED_DATE)}</td>
                <td>
                    <button class="table-btn ${buttonClass}" onclick="updateAdminProductStatus(${product.PRODUCT_ID}, '${nextStatus}')">
                        ${buttonText}
                    </button>
                </td>
            </tr>
        `;
    });
}

async function updateAdminProductStatus(productId, status) {
    const confirmUpdate = confirm(`Are you sure you want to change this product status to ${status}?`);

    if (!confirmUpdate) {
        return;
    }

    try {
        const response = await fetch(`http://localhost:5000/api/admin/products/${productId}/status`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ status })
        });

        const data = await response.json();

        if (!data.success) {
            alert(data.message || data.error || "Product status update failed.");
            return;
        }

        alert("Product status updated successfully.");

        if (typeof loadAdminProducts === "function") {
            loadAdminProducts();
        }

    } catch (error) {
        console.error("Admin product status update error:", error);
        alert("Backend server error. Please check backend server.");
    }
}

/* =====================================================
   ADMIN SELLER STATUS CONTROL
===================================================== */

function renderAdminSellers(sellers) {
    const tableBody = document.getElementById("adminSellersTableBody");

    if (!tableBody) {
        return;
    }

    tableBody.innerHTML = "";

    if (!sellers || sellers.length === 0) {
        tableBody.innerHTML = `
            <tr>
                <td colspan="9">No sellers found.</td>
            </tr>
        `;
        return;
    }

    sellers.forEach(seller => {
        let actionButtons = "";

        if (seller.STATUS === "PENDING") {
            actionButtons = `
                <button class="table-btn edit-btn" onclick="updateAdminSellerStatus(${seller.SELLER_ID}, 'APPROVED')">
                    Approve
                </button>

                <button class="table-btn delete-btn" onclick="updateAdminSellerStatus(${seller.SELLER_ID}, 'BLOCKED')">
                    Block
                </button>
            `;
        } else if (seller.STATUS === "APPROVED") {
            actionButtons = `
                <button class="table-btn delete-btn" onclick="updateAdminSellerStatus(${seller.SELLER_ID}, 'BLOCKED')">
                    Block
                </button>
            `;
        } else if (seller.STATUS === "BLOCKED" || seller.STATUS === "INACTIVE") {
            actionButtons = `
                <button class="table-btn edit-btn" onclick="updateAdminSellerStatus(${seller.SELLER_ID}, 'APPROVED')">
                    Activate
                </button>
            `;
        } else {
            actionButtons = `
                <button class="table-btn edit-btn" onclick="updateAdminSellerStatus(${seller.SELLER_ID}, 'APPROVED')">
                    Approve
                </button>
            `;
        }

        tableBody.innerHTML += `
            <tr>
                <td>SEL${seller.SELLER_ID}</td>
                <td>${seller.SHOP_NAME || "N/A"}</td>
                <td>${seller.OWNER_NAME || "N/A"}</td>
                <td>${seller.EMAIL || "N/A"}</td>
                <td>${seller.PHONE || "N/A"}</td>
                <td>${seller.CITY || "N/A"}</td>
                <td>
                    <span class="status ${getAdminStatusClass(seller.STATUS)}">
                        ${seller.STATUS || "N/A"}
                    </span>
                </td>
                <td>${formatAdminDate(seller.CREATED_DATE)}</td>
                <td>${actionButtons}</td>
            </tr>
        `;
    });
}

async function updateAdminSellerStatus(sellerId, status) {
    const confirmUpdate = confirm(`Are you sure you want to change this seller status to ${status}?`);

    if (!confirmUpdate) {
        return;
    }

    try {
        const response = await fetch(`http://localhost:5000/api/admin/sellers/${sellerId}/status`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ status })
        });

        const data = await response.json();

        if (!data.success) {
            alert(data.message || data.error || "Seller status update failed.");
            return;
        }

        alert("Seller status updated successfully.");

        if (typeof loadAdminSellers === "function") {
            loadAdminSellers();
        }

    } catch (error) {
        console.error("Admin seller status update error:", error);
        alert("Backend server error. Please check backend server.");
    }
}
/* =====================================================
   ADMIN CUSTOMER STATUS CONTROL
===================================================== */

function renderAdminCustomers(customers) {
    const tableBody = document.getElementById("adminCustomersTableBody");

    if (!tableBody) {
        return;
    }

    tableBody.innerHTML = "";

    if (!customers || customers.length === 0) {
        tableBody.innerHTML = `
            <tr>
                <td colspan="8">No customers found.</td>
            </tr>
        `;
        return;
    }

    customers.forEach(customer => {
        let actionButtons = "";

        if (customer.STATUS === "ACTIVE") {
            actionButtons = `
                <button class="table-btn delete-btn" onclick="updateAdminCustomerStatus(${customer.CUSTOMER_ID}, 'BLOCKED')">
                    Block
                </button>

                <button class="table-btn edit-btn" onclick="updateAdminCustomerStatus(${customer.CUSTOMER_ID}, 'INACTIVE')">
                    Inactive
                </button>
            `;
        } else {
            actionButtons = `
                <button class="table-btn edit-btn" onclick="updateAdminCustomerStatus(${customer.CUSTOMER_ID}, 'ACTIVE')">
                    Activate
                </button>
            `;
        }

        tableBody.innerHTML += `
            <tr>
                <td>CUS${customer.CUSTOMER_ID}</td>
                <td>${customer.FULL_NAME || "N/A"}</td>
                <td>${customer.EMAIL || "N/A"}</td>
                <td>${customer.PHONE || "N/A"}</td>
                <td>${customer.CITY || "N/A"}</td>
                <td>
                    <span class="status ${getAdminStatusClass(customer.STATUS)}">
                        ${customer.STATUS || "N/A"}
                    </span>
                </td>
                <td>${formatAdminDate(customer.CREATED_DATE)}</td>
                <td>${actionButtons}</td>
            </tr>
        `;
    });
}

async function updateAdminCustomerStatus(customerId, status) {
    const confirmUpdate = confirm(`Are you sure you want to change this customer status to ${status}?`);

    if (!confirmUpdate) {
        return;
    }

    try {
        const response = await fetch(`http://localhost:5000/api/admin/customers/${customerId}/status`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ status })
        });

        const data = await response.json();

        if (!data.success) {
            alert(data.message || data.error || "Customer status update failed.");
            return;
        }

        alert("Customer status updated successfully.");

        if (typeof loadAdminCustomers === "function") {
            loadAdminCustomers();
        }

    } catch (error) {
        console.error("Admin customer status update error:", error);
        alert("Backend server error. Please check backend server.");
    }
}

/* =====================================================
   ROLE BASED PAGE PROTECTION + LOGOUT
===================================================== */

function protectPageByRole() {
    const currentPath = window.location.pathname;

    const loggedRole = localStorage.getItem("loggedRole");
    const loggedUser = localStorage.getItem("loggedUser");

    const isPublicPage =
        currentPath.includes("/public/") ||
        currentPath.includes("index.html") ||
        currentPath.includes("login.html") ||
        currentPath.includes("register.html") ||
        currentPath.includes("forgot-password.html");

    if (isPublicPage) {
        return;
    }

    if (!loggedUser || !loggedRole) {
        alert("Please login first.");
        window.location.href = "../public/login.html";
        return;
    }

    if (currentPath.includes("/Admin/") && loggedRole !== "ADMIN") {
        alert("Access denied. Admin only page.");
        window.location.href = "../public/login.html";
        return;
    }

    if (currentPath.includes("/Seller/") && loggedRole !== "SELLER") {
        alert("Access denied. Seller only page.");
        window.location.href = "../public/login.html";
        return;
    }

    if (currentPath.includes("/Customer/") && loggedRole !== "CUSTOMER") {
        alert("Access denied. Customer only page.");
        window.location.href = "../public/login.html";
        return;
    }
}

function logout(event) {
    if (event) {
        event.preventDefault();
    }

    localStorage.removeItem("loggedUser");
    localStorage.removeItem("loggedRole");
    localStorage.removeItem("userId");
    localStorage.removeItem("customerId");
    localStorage.removeItem("sellerId");

    alert("Logged out successfully.");
    window.location.href = "../public/login.html";
}

document.addEventListener("DOMContentLoaded", protectPageByRole);