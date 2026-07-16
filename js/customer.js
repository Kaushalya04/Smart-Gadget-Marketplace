const API_BASE_URL = "http://localhost:5000";

let customerProducts = [];

/* MAIN PAGE LOADER */
document.addEventListener("DOMContentLoaded", function () {
    updateCartCount();

    // Customer Shop Page
    loadCustomerProducts();

    // Cart Page
    renderCartPage();

    // Checkout Page
    renderCheckoutPage();

    // Customer Orders Page
    renderCustomerOrders();
    updateCustomerOrderSummary();

    // Delivery Page
    loadCustomerDeliveryPage();

    // Profile Page
    loadCustomerProfilePage();

    // Dashboard Page
    loadCustomerDashboard();
});


//CUSTOMER SHOP - PRODUCTS FROM ORACLE

async function loadCustomerProducts() {
    const productGrid = document.getElementById("customerProductGrid");
    const productCountText = document.getElementById("productCountText");

    if (!productGrid) {
        return;
    }

    productGrid.innerHTML = `
        <div class="empty-product-message">
            <h3>Loading products...</h3>
            <p>Please wait while products are loading.</p>
        </div>
    `;

    try {
        const response = await fetch(`${API_BASE_URL}/api/products`);
        const data = await response.json();

        console.log("Products from Oracle:", data);

        if (!data.success || !Array.isArray(data.products)) {
            productGrid.innerHTML = `
                <div class="empty-product-message">
                    <h3>Products could not be loaded</h3>
                    <p>Please check backend server and Oracle connection.</p>
                </div>
            `;

            if (productCountText) {
                productCountText.textContent = "0 Products";
            }

            return;
        }

      customerProducts = data.products.map(product => {
    return {
        id: product.PRODUCT_ID,
        name: product.PRODUCT_NAME,
        description: product.DESCRIPTION || "No description available",
        category: product.CATEGORY_NAME,
        seller: product.SHOP_NAME,
        price: Number(product.PRICE),
        stockQuantity: Number(product.STOCK_QUANTITY),
        stock: getStockText(Number(product.STOCK_QUANTITY)),

        // Use seller uploaded image URL first, otherwise use default category image
        image: product.IMAGE_URL && product.IMAGE_URL.trim() !== ""
            ? product.IMAGE_URL
            : getProductImage(product.CATEGORY_NAME)
    };
});

        renderCustomerProducts(customerProducts);

    } catch (error) {
        console.error("Product loading error:", error);

        productGrid.innerHTML = `
            <div class="empty-product-message">
                <h3>Backend server error</h3>
                <p>Please check whether backend is running on port 5000.</p>
            </div>
        `;

        if (productCountText) {
            productCountText.textContent = "0 Products";
        }
    }
}

function renderCustomerProducts(products) {
    const productGrid = document.getElementById("customerProductGrid");
    const productCountText = document.getElementById("productCountText");

    if (!productGrid) {
        return;
    }

    productGrid.innerHTML = "";

    if (productCountText) {
        productCountText.textContent = products.length + " Products";
    }

    if (products.length === 0) {
        productGrid.innerHTML = `
            <div class="empty-product-message">
                <h3>No products found</h3>
                <p>Try another keyword, category or price range.</p>
            </div>
        `;
        return;
    }

    products.forEach(product => {
        let stockClass = getStockClass(product.stock);
        let disabledButton = product.stock === "Out of Stock" ? "disabled" : "";

        productGrid.innerHTML += `
            <div class="customer-product-card">

                <img 
                    src="${product.image}" 
                    alt="${product.name}" 
                    class="customer-product-image"
                    onerror="this.src='https://images.unsplash.com/photo-1550009158-9ebf69173e03?auto=format&fit=crop&w=800&q=80'">

                <div class="customer-product-body">
                    <span class="product-category">${product.category}</span>

                    <h4>${product.name}</h4>

                    <p class="product-description">${product.description}</p>

                    <p class="product-seller">Seller: ${product.seller}</p>

                    <p class="product-price">Rs. ${product.price.toLocaleString()}</p>

                    <span class="stock-status ${stockClass}">
                        ${product.stock} (${product.stockQuantity})
                    </span>

                    <div class="product-actions">
                        <button 
                            class="customer-btn add-cart-btn" 
                            onclick="addToCart(${product.id})"
                            ${disabledButton}>
                            Add to Cart
                        </button>

                        <button 
                            class="customer-btn view-btn" 
                            onclick="viewProduct(${product.id})">
                            View
                        </button>
                    </div>
                </div>
            </div>
        `;
    });
}

function getStockText(stockQuantity) {
    if (stockQuantity <= 0) {
        return "Out of Stock";
    }

    if (stockQuantity <= 5) {
        return "Low Stock";
    }

    return "In Stock";
}

function getStockClass(stock) {
    if (stock === "In Stock") {
        return "in-stock";
    }

    if (stock === "Low Stock") {
        return "low-stock";
    }

    return "out-stock";
}

function getProductImage(category) {
    if (category === "Smartphones") {
        return "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=800&q=80";
    }

    if (category === "Laptops") {
        return "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=800&q=80";
    }

    if (category === "Accessories") {
        return "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80";
    }

    if (category === "Wearables" || category === "Smart Devices") {
        return "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80";
    }

    return "https://images.unsplash.com/photo-1550009158-9ebf69173e03?auto=format&fit=crop&w=800&q=80";
}

function filterCustomerProducts() {
    const searchElement = document.getElementById("productSearch");
    const categoryElement = document.getElementById("categoryFilter");
    const priceElement = document.getElementById("priceFilter");

    const searchInput = searchElement ? searchElement.value.toLowerCase() : "";
    const categoryFilter = categoryElement ? categoryElement.value : "ALL";
    const priceFilter = priceElement ? priceElement.value : "ALL";

    let filteredProducts = customerProducts.filter(product => {
        let matchesSearch =
            product.name.toLowerCase().includes(searchInput) ||
            product.category.toLowerCase().includes(searchInput) ||
            product.seller.toLowerCase().includes(searchInput);

        let matchesCategory =
            categoryFilter === "ALL" ||
            product.category === categoryFilter ||
            (categoryFilter === "Smart Devices" && product.category === "Wearables");

        let matchesPrice = true;

        if (priceFilter === "LOW") {
            matchesPrice = product.price < 10000;
        } else if (priceFilter === "MID") {
            matchesPrice = product.price >= 10000 && product.price <= 100000;
        } else if (priceFilter === "HIGH") {
            matchesPrice = product.price > 100000;
        }

        return matchesSearch && matchesCategory && matchesPrice;
    });

  
    renderCustomerProducts(filteredProducts);
}

function addToCart(productId) {
    const selectedProduct = customerProducts.find(product => product.id === productId);

    if (!selectedProduct) {
        alert("Product not found.");
        return;
    }

    if (selectedProduct.stock === "Out of Stock") {
        alert("Sorry, this product is currently out of stock.");
        return;
    }

    let cart = JSON.parse(localStorage.getItem("cart")) || [];

    let existingItem = cart.find(item => item.id === productId);

    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({
            id: selectedProduct.id,
            name: selectedProduct.name,
            category: selectedProduct.category,
            seller: selectedProduct.seller,
            price: selectedProduct.price,
            image: selectedProduct.image,
            quantity: 1
        });
    }

    localStorage.setItem("cart", JSON.stringify(cart));
    updateCartCount();

    alert(selectedProduct.name + " added to cart successfully.");
}

function viewProduct(productId) {
    const product = customerProducts.find(item => item.id === productId);

    if (!product) {
        alert("Product not found.");
        return;
    }
    alert(
        "Product: " + product.name +
        "\nCategory: " + product.category +
        "\nSeller: " + product.seller +
        "\nPrice: Rs. " + product.price.toLocaleString() +
        "\nStock: " + product.stock + " (" + product.stockQuantity + ")"
    );
}

 //CART FUNCTIONS
function updateCartCount() {
    const cartCount = document.getElementById("cartCount");
    let cart = JSON.parse(localStorage.getItem("cart")) || [];

    let totalItems = cart.reduce((total, item) => total + item.quantity, 0);

    if (cartCount) {
        cartCount.textContent = totalItems;
    }
}

function renderCartPage() {
    const cartItemsContainer = document.getElementById("cartItemsContainer");

    if (!cartItemsContainer) {
        return;
    }

    let cart = JSON.parse(localStorage.getItem("cart")) || [];

    cartItemsContainer.innerHTML = "";

    if (cart.length === 0) {
        cartItemsContainer.innerHTML = `
            <div class="empty-cart-box">
                <h3>Your cart is empty</h3>
                <p>Browse products and add your favourite gadgets to cart.</p>
                <a href="customer-shop.html">Shop Now</a>
            </div>
        `;

        updateCartTotals();
        updateCartItemText();
        return;
    }

    cart.forEach(item => {
        cartItemsContainer.innerHTML += `
            <div class="cart-item">
                <img src="${item.image}" alt="${item.name}" class="cart-item-image">

                <div class="cart-item-details">
                    <h4>${item.name}</h4>
                    <p>Category: ${item.category}</p>
                    <p>Seller: ${item.seller}</p>
                    <p class="cart-item-price">Rs. ${item.price.toLocaleString()}</p>
                </div>

                <div class="cart-item-actions">
                    <div class="quantity-box">
                        <button onclick="decreaseCartQuantity(${item.id})">−</button>
                        <span>${item.quantity}</span>
                        <button onclick="increaseCartQuantity(${item.id})">+</button>
                    </div>

                    <button class="remove-cart-btn" onclick="removeCartItem(${item.id})">
                        Remove
                    </button>
                </div>
            </div>
        `;
    });

    updateCartTotals();
    updateCartItemText();
}

function increaseCartQuantity(productId) {
    let cart = JSON.parse(localStorage.getItem("cart")) || [];

    let item = cart.find(product => product.id === productId);

    if (item) {
        item.quantity += 1;
    }

    localStorage.setItem("cart", JSON.stringify(cart));
    renderCartPage();
    updateCartCount();
}

function decreaseCartQuantity(productId) {
    let cart = JSON.parse(localStorage.getItem("cart")) || [];

    let item = cart.find(product => product.id === productId);

    if (item && item.quantity > 1) {
        item.quantity -= 1;
    } else {
        cart = cart.filter(product => product.id !== productId);
    }

    localStorage.setItem("cart", JSON.stringify(cart));
    renderCartPage();
    updateCartCount();
}

function removeCartItem(productId) {
    let confirmRemove = confirm("Are you sure you want to remove this product from cart?");

    if (!confirmRemove) {
        return;
    }

    let cart = JSON.parse(localStorage.getItem("cart")) || [];

    cart = cart.filter(product => product.id !== productId);

    localStorage.setItem("cart", JSON.stringify(cart));
    renderCartPage();
    updateCartCount();
}

function updateCartTotals() {
    let cart = JSON.parse(localStorage.getItem("cart")) || [];

    let subtotal = cart.reduce((total, item) => {
        return total + item.price * item.quantity;
    }, 0);

    let deliveryFee = subtotal > 0 ? 500 : 0;
    let discount = subtotal >= 100000 ? 2000 : 0;
    let total = subtotal + deliveryFee - discount;

    const subtotalElement = document.getElementById("cartSubtotal");
    const deliveryElement = document.getElementById("deliveryFee");
    const discountElement = document.getElementById("cartDiscount");
    const totalElement = document.getElementById("cartTotal");

    if (subtotalElement) subtotalElement.textContent = "Rs. " + subtotal.toLocaleString();
    if (deliveryElement) deliveryElement.textContent = "Rs. " + deliveryFee.toLocaleString();
    if (discountElement) discountElement.textContent = "Rs. " + discount.toLocaleString();
    if (totalElement) totalElement.textContent = "Rs. " + total.toLocaleString();
}

function updateCartItemText() {
    const cartItemText = document.getElementById("cartItemText");
    let cart = JSON.parse(localStorage.getItem("cart")) || [];

    let totalItems = cart.reduce((total, item) => total + item.quantity, 0);

    if (cartItemText) {
        cartItemText.textContent = totalItems + " Items";
    }
}

function goToCheckout() {
    let cart = JSON.parse(localStorage.getItem("cart")) || [];

    if (cart.length === 0) {
        alert("Your cart is empty. Please add products before checkout.");
        return;
    }

    window.location.href = "checkout.html";
}
 // CHECKOUT FUNCTIONS
function renderCheckoutPage() {
    const checkoutItemsContainer = document.getElementById("checkoutItemsContainer");

    if (!checkoutItemsContainer) {
        return;
    }

    let cart = JSON.parse(localStorage.getItem("cart")) || [];

    checkoutItemsContainer.innerHTML = "";

    if (cart.length === 0) {
        checkoutItemsContainer.innerHTML = `
            <div class="empty-cart-box">
                <h3>No items for checkout</h3>
                <p>Your cart is empty. Please add products before checkout.</p>
                <a href="customer-shop.html">Shop Now</a>
            </div>
        `;

        updateCheckoutTotals();
        return;
    }

    cart.forEach(item => {
        checkoutItemsContainer.innerHTML += `
            <div class="checkout-item">
                <img src="${item.image}" alt="${item.name}">

                <div>
                    <h4>${item.name}</h4>
                    <p>Seller: ${item.seller}</p>
                    <p>Qty: ${item.quantity}</p>
                    <strong>Rs. ${(item.price * item.quantity).toLocaleString()}</strong>
                </div>
            </div>
        `;
    });

    updateCheckoutTotals();
}

function updateCheckoutTotals() {
    let cart = JSON.parse(localStorage.getItem("cart")) || [];

    let subtotal = cart.reduce((total, item) => {
        return total + item.price * item.quantity;
    }, 0);

    let deliveryFee = subtotal > 0 ? 500 : 0;
    let discount = subtotal >= 100000 ? 2000 : 0;
    let total = subtotal + deliveryFee - discount;

    const subtotalElement = document.getElementById("checkoutSubtotal");
    const deliveryElement = document.getElementById("checkoutDelivery");
    const discountElement = document.getElementById("checkoutDiscount");
    const totalElement = document.getElementById("checkoutTotal");

    if (subtotalElement) subtotalElement.textContent = "Rs. " + subtotal.toLocaleString();
    if (deliveryElement) deliveryElement.textContent = "Rs. " + deliveryFee.toLocaleString();
    if (discountElement) discountElement.textContent = "Rs. " + discount.toLocaleString();
    if (totalElement) totalElement.textContent = "Rs. " + total.toLocaleString();
}
 async function placeOrder() {
    let cart = JSON.parse(localStorage.getItem("cart")) || [];

    if (cart.length === 0) {
        alert("Your cart is empty. Please add products before placing order.");
        return;
    }

    let customerId = localStorage.getItem("customerId");

    if (!customerId) {
        alert("Please login as a customer before placing an order.");
        window.location.href = "../public/login.html";
        return;
    }

    let name = document.getElementById("checkoutName").value.trim();
    let phone = document.getElementById("checkoutPhone").value.trim();
    let address = document.getElementById("checkoutAddress").value.trim();
    let city = document.getElementById("checkoutCity").value.trim();
    let postal = document.getElementById("checkoutPostal").value.trim();

    if (name === "" || phone === "" || address === "" || city === "" || postal === "") {
        alert("Please fill all delivery details.");
        return;
    }

    let paymentInput = document.querySelector('input[name="paymentMethod"]:checked');

    if (!paymentInput) {
        alert("Please select payment method.");
        return;
    }

    let paymentMethod = paymentInput.value;

    let deliveryInfo = {
        name: name,
        phone: phone,
        address: address,
        city: city,
        postal: postal
    };

    try {
        const response = await fetch("http://localhost:5000/api/orders/place", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                customerId: Number(customerId),
                cart: cart,
                deliveryInfo: deliveryInfo,
                paymentMethod: paymentMethod
            })
        });

        const data = await response.json();

        if (!data.success) {
            alert(data.message || data.error || "Order placing failed.");
            return;
        }

        let orders = JSON.parse(localStorage.getItem("customerOrders")) || [];

        let displayOrder = {
            orderId: "ORD" + data.orderId,
            customerName: name,
            phone: phone,
            address: address,
            city: city,
            postal: postal,
            paymentMethod: paymentMethod,
            paymentStatus: data.paymentStatus === "SUCCESS" ? "Success" : "Pending",
            orderStatus: "Confirmed",
            deliveryStatus: "Processing",
            orderDate: new Date().toLocaleDateString(),
            items: cart,
            subtotal: data.totalAmount,
            deliveryFee: 0,
            discount: 0,
            total: data.totalAmount
        };

        orders.push(displayOrder);

        localStorage.setItem("customerOrders", JSON.stringify(orders));
        localStorage.removeItem("cart");

        updateCartCount();

        alert("Order placed successfully! Your Order ID is ORD" + data.orderId);

        window.location.href = "customer-orders.html";

    } catch (error) {
        console.error("Order placing error:", error);
        alert("Backend server error. Please check backend server.");
    }
}

// CUSTOMER ORDERS FUNCTIONS
function renderCustomerOrders(orderList = null) {
    const ordersContainer = document.getElementById("customerOrdersContainer");

    if (!ordersContainer) {
        return;
    }

    let orders = orderList || JSON.parse(localStorage.getItem("customerOrders")) || [];

    ordersContainer.innerHTML = "";

    if (orders.length === 0) {
        ordersContainer.innerHTML = `
            <div class="no-orders-box">
                <h3>No orders yet</h3>
                <p>You have not placed any orders. Start shopping to place your first order.</p>
                <a href="customer-shop.html">Shop Products</a>
            </div>
        `;

        updateCustomerOrderCountText(0);
        return;
    }

    orders.slice().reverse().forEach(order => {
        let orderStatusClass = getCustomerStatusClass(order.orderStatus);
        let paymentStatusClass = getCustomerStatusClass(order.paymentStatus);
        let deliveryStatusClass = getCustomerStatusClass(order.deliveryStatus);

        let productHTML = "";

        order.items.forEach(item => {
            productHTML += `
                <div class="customer-order-product">
                    <img src="${item.image}" alt="${item.name}">

                    <div>
                        <h5>${item.name}</h5>
                        <p>Seller: ${item.seller}</p>
                        <p>Qty: ${item.quantity}</p>
                    </div>

                    <strong>Rs. ${(item.price * item.quantity).toLocaleString()}</strong>
                </div>
            `;
        });

        ordersContainer.innerHTML += `
            <div class="customer-order-card">
                <div class="customer-order-header">
                    <div>
                        <h4>${order.orderId}</h4>
                        <p>Placed on ${order.orderDate}</p>
                        <p>Deliver to: ${order.city}</p>
                    </div>

                    <div class="customer-order-badges">
                        <span class="customer-status ${orderStatusClass}">${order.orderStatus}</span>
                        <span class="customer-status ${paymentStatusClass}">${order.paymentStatus}</span>
                        <span class="customer-status ${deliveryStatusClass}">${order.deliveryStatus}</span>
                    </div>
                </div>

                <div class="customer-order-products">
                    ${productHTML}
                </div>

                <div class="customer-order-footer">
                    <div class="customer-order-total">
                        <span>Total Amount</span>
                        <h3>Rs. ${order.total.toLocaleString()}</h3>
                    </div>

                    <div class="customer-order-actions">
                        <button class="customer-order-btn order-view-btn" onclick="viewCustomerOrder('${order.orderId}')">
                            View
                        </button>

                        <button class="customer-order-btn order-track-btn" onclick="trackCustomerOrder('${order.orderId}')">
                            Track
                        </button>

                        <button class="customer-order-btn order-cancel-btn" onclick="cancelCustomerOrder('${order.orderId}')">
                            Cancel
                        </button>
                    </div>
                </div>
            </div>
        `;
    });

    updateCustomerOrderCountText(orders.length);
}

function getCustomerStatusClass(status) {
    if (status === "Success" || status === "Confirmed" || status === "Delivered") {
        return "customer-success";
    }

    if (status === "Pending" || status === "Processing" || status === "Refund Pending") {
        return "customer-pending";
    }

    if (status === "Shipped" || status === "Out for Delivery") {
        return "customer-info";
    }

    if (status === "Cancelled" || status === "Failed") {
        return "customer-danger";
    }

    return "customer-info";
}

function updateCustomerOrderCountText(count) {
    const countText = document.getElementById("customerOrderCountText");

    if (countText) {
        countText.textContent = count + " Orders";
    }
}

function updateCustomerOrderSummary() {
    const totalOrdersCount = document.getElementById("totalOrdersCount");

    if (!totalOrdersCount) {
        return;
    }

    const confirmedOrdersCount = document.getElementById("confirmedOrdersCount");
    const deliveryOrdersCount = document.getElementById("deliveryOrdersCount");
    const paidOrdersCount = document.getElementById("paidOrdersCount");

    let orders = JSON.parse(localStorage.getItem("customerOrders")) || [];

    let confirmed = orders.filter(order => order.orderStatus === "Confirmed").length;

    let inDelivery = orders.filter(order =>
        order.deliveryStatus === "Processing" ||
        order.deliveryStatus === "Shipped" ||
        order.deliveryStatus === "Out for Delivery"
    ).length;

    let paid = orders.filter(order => order.paymentStatus === "Success").length;

    if (totalOrdersCount) totalOrdersCount.textContent = orders.length;
    if (confirmedOrdersCount) confirmedOrdersCount.textContent = confirmed;
    if (deliveryOrdersCount) deliveryOrdersCount.textContent = inDelivery;
    if (paidOrdersCount) paidOrdersCount.textContent = paid;
}

function filterCustomerOrders() {
    const searchElement = document.getElementById("customerOrderSearch");
    const statusElement = document.getElementById("customerOrderStatusFilter");

    const searchInput = searchElement ? searchElement.value.toLowerCase() : "";
    const statusFilter = statusElement ? statusElement.value : "ALL";

    let orders = JSON.parse(localStorage.getItem("customerOrders")) || [];

    let filteredOrders = orders.filter(order => {
        let productNames = order.items.map(item => item.name).join(" ").toLowerCase();

        let matchesSearch =
            order.orderId.toLowerCase().includes(searchInput) ||
            productNames.includes(searchInput) ||
            order.orderStatus.toLowerCase().includes(searchInput);

        let matchesStatus =
            statusFilter === "ALL" ||
            order.orderStatus === statusFilter ||
            order.deliveryStatus === statusFilter;

        return matchesSearch && matchesStatus;
    });

    renderCustomerOrders(filteredOrders);
}

function viewCustomerOrder(orderId) {
    let orders = JSON.parse(localStorage.getItem("customerOrders")) || [];
    let order = orders.find(item => item.orderId === orderId);

    if (!order) {
        alert("Order not found.");
        return;
    }

    alert(
        "Order ID: " + order.orderId +
        "\nCustomer: " + order.customerName +
        "\nPhone: " + order.phone +
        "\nAddress: " + order.address +
        "\nPayment Method: " + order.paymentMethod +
        "\nPayment Status: " + order.paymentStatus +
        "\nOrder Status: " + order.orderStatus +
        "\nDelivery Status: " + order.deliveryStatus +
        "\nTotal: Rs. " + order.total.toLocaleString()
    );
}

function trackCustomerOrder(orderId) {
    localStorage.setItem("trackingOrderId", orderId);
    window.location.href = "customer-delivery.html";
}

function cancelCustomerOrder(orderId) {
    let confirmCancel = confirm("Are you sure you want to cancel this order?");

    if (!confirmCancel) {
        return;
    }

    let orders = JSON.parse(localStorage.getItem("customerOrders")) || [];
    let order = orders.find(item => item.orderId === orderId);

    if (!order) {
        alert("Order not found.");
        return;
    }

    if (order.deliveryStatus === "Delivered") {
        alert("Delivered orders cannot be cancelled.");
        return;
    }

    order.orderStatus = "Cancelled";
    order.deliveryStatus = "Cancelled";

    if (order.paymentStatus === "Success") {
        order.paymentStatus = "Refund Pending";
    }

    localStorage.setItem("customerOrders", JSON.stringify(orders));

    alert("Order cancelled successfully.");

    renderCustomerOrders();
    updateCustomerOrderSummary();
}
 // DELIVERY TRACKING FUNCTIONS
function loadCustomerDeliveryPage() {
    const trackingOrderSelect = document.getElementById("trackingOrderSelect");

    if (!trackingOrderSelect) {
        return;
    }

    let orders = JSON.parse(localStorage.getItem("customerOrders")) || [];

    trackingOrderSelect.innerHTML = `<option value="">Select your order</option>`;

    if (orders.length === 0) {
        showNoDeliveryOrders();
        return;
    }

    orders.slice().reverse().forEach(order => {
        trackingOrderSelect.innerHTML += `
            <option value="${order.orderId}">
                ${order.orderId} - ${order.deliveryStatus}
            </option>
        `;
    });

    let selectedOrderId = localStorage.getItem("trackingOrderId");

    if (!selectedOrderId && orders.length > 0) {
        selectedOrderId = orders[orders.length - 1].orderId;
    }

    trackingOrderSelect.value = selectedOrderId;
    renderCustomerDelivery(selectedOrderId);
}

function changeTrackingOrder() {
    const trackingOrderSelect = document.getElementById("trackingOrderSelect");

    if (!trackingOrderSelect) {
        return;
    }

    let selectedOrderId = trackingOrderSelect.value;

    localStorage.setItem("trackingOrderId", selectedOrderId);
    renderCustomerDelivery(selectedOrderId);
}

function renderCustomerDelivery(orderId) {
    let orders = JSON.parse(localStorage.getItem("customerOrders")) || [];
    let order = orders.find(item => item.orderId === orderId);

    if (!order) {
        showNoDeliveryOrders();
        return;
    }

    updateDeliverySummaryCards(order);
    renderDeliveryTimeline(order);
    renderDeliveryInfo(order);
}

function updateDeliverySummaryCards(order) {
    setText("trackingOrderId", order.orderId);
    setText("trackingDeliveryStatus", order.deliveryStatus);
    setText("trackingPaymentStatus", order.paymentStatus);
    setText("trackingCity", order.city);
    setText("trackingStatusBadge", order.deliveryStatus);
}

function renderDeliveryTimeline(order) {
    const timelineContainer = document.getElementById("customerDeliveryTimeline");

    if (!timelineContainer) {
        return;
    }

    if (order.deliveryStatus === "Cancelled") {
        timelineContainer.innerHTML = `
            <div class="customer-delivery-step cancelled">
                <div class="customer-delivery-dot">!</div>
                <div>
                    <h4>Order Cancelled</h4>
                    <p>This order has been cancelled.</p>
                </div>
            </div>
        `;
        return;
    }

    const steps = [
        {
            key: "Confirmed",
            title: "Order Confirmed",
            text: "Your order has been successfully confirmed.",
            icon: "✓"
        },
        {
            key: "Processing",
            title: "Package Processing",
            text: "Seller is preparing your product for delivery.",
            icon: "📦"
        },
        {
            key: "Shipped",
            title: "Order Shipped",
            text: "Your package has been handed over to courier service.",
            icon: "🚚"
        },
        {
            key: "Out for Delivery",
            title: "Out for Delivery",
            text: "Courier is delivering your package to your address.",
            icon: "📍"
        },
        {
            key: "Delivered",
            title: "Delivered",
            text: "Your order has been delivered successfully.",
            icon: "✅"
        }
    ];

    let currentIndex = getDeliveryStepIndex(order.deliveryStatus);

    timelineContainer.innerHTML = "";

    steps.forEach((step, index) => {
        let stepClass = "";

        if (index < currentIndex) {
            stepClass = "done";
        } else if (index === currentIndex) {
            stepClass = "current";
        }

        timelineContainer.innerHTML += `
            <div class="customer-delivery-step ${stepClass}">
                <div class="customer-delivery-dot">${step.icon}</div>
                <div>
                    <h4>${step.title}</h4>
                    <p>${step.text}</p>
                </div>
            </div>
        `;
    });
}

function getDeliveryStepIndex(status) {
    if (status === "Processing") return 1;
    if (status === "Shipped") return 2;
    if (status === "Out for Delivery") return 3;
    if (status === "Delivered") return 4;

    return 0;
}

function renderDeliveryInfo(order) {
    const infoBox = document.getElementById("customerDeliveryInfo");

    if (!infoBox) {
        return;
    }

    let itemCount = order.items.reduce((total, item) => total + item.quantity, 0);

    infoBox.innerHTML = `
        <div class="delivery-info-row">
            <span>Order ID</span>
            <strong>${order.orderId}</strong>
        </div>

        <div class="delivery-info-row">
            <span>Customer</span>
            <strong>${order.customerName}</strong>
        </div>

        <div class="delivery-info-row">
            <span>Phone</span>
            <strong>${order.phone}</strong>
        </div>

        <div class="delivery-info-row">
            <span>Address</span>
            <strong>${order.address}</strong>
        </div>

        <div class="delivery-info-row">
            <span>City</span>
            <strong>${order.city}</strong>
        </div>

        <div class="delivery-info-row">
            <span>Items</span>
            <strong>${itemCount} Item(s)</strong>
        </div>

        <div class="delivery-info-row">
            <span>Total</span>
            <strong>Rs. ${order.total.toLocaleString()}</strong>
        </div>

        <div class="delivery-info-row">
            <span>Payment</span>
            <strong>${order.paymentMethod}</strong>
        </div>
    `;
}

function showNoDeliveryOrders() {
    const timelineContainer = document.getElementById("customerDeliveryTimeline");
    const infoBox = document.getElementById("customerDeliveryInfo");

    if (timelineContainer) {
        timelineContainer.innerHTML = `
            <div class="no-delivery-box">
                <h3>No delivery records</h3>
                <p>You have not placed any orders yet.</p>
                <a href="customer-shop.html">Shop Products</a>
            </div>
        `;
    }

    if (infoBox) {
        infoBox.innerHTML = `
            <div class="no-delivery-box">
                <h3>No order selected</h3>
                <p>Select an order to view delivery details.</p>
            </div>
        `;
    }

    const ids = [
        "trackingOrderId",
        "trackingDeliveryStatus",
        "trackingPaymentStatus",
        "trackingCity",
        "trackingStatusBadge"
    ];

    ids.forEach(id => {
        const element = document.getElementById(id);

        if (element) {
            element.textContent = "-";
        }
    });
}

function contactDeliverySupport() {
    alert("Customer support option will be connected to backend later.");
}
// CUSTOMER PROFILE FUNCTIONS
function getCustomerProfileData() {
    let savedProfile = JSON.parse(localStorage.getItem("customerProfile"));

    if (savedProfile) {
        return savedProfile;
    }

    let loggedUsername = localStorage.getItem("loggedUser") || "customer";

    return {
        fullName: "Customer Name",
        email: "customer@email.com",
        username: loggedUsername,
        phone: "",
        city: "",
        postal: "",
        address: "",
        password: ""
    };
}

function loadCustomerProfilePage() {
    const profileFullName = document.getElementById("profileFullName");

    if (!profileFullName) {
        return;
    }

    let profile = getCustomerProfileData();

    setText("profileDisplayName", profile.fullName);
    setText("profileDisplayEmail", profile.email);
    setText("miniProfileName", profile.fullName);
    setText("profileUsernameText", profile.username);
    setText("profilePhoneText", profile.phone || "Not added");
    setText("profileCityText", profile.city || "Not added");
    setText("profileAddressText", profile.address || "Not added");

    document.getElementById("profileFullName").value = profile.fullName || "";
    document.getElementById("profileEmail").value = profile.email || "";
    document.getElementById("profileUsername").value = profile.username || "";
    document.getElementById("profilePhone").value = profile.phone || "";
    document.getElementById("profileCity").value = profile.city || "";
    document.getElementById("profilePostal").value = profile.postal || "";
    document.getElementById("profileAddress").value = profile.address || "";

    updateCustomerProfileSummary();
}

function setText(id, value) {
    const element = document.getElementById(id);

    if (element) {
        element.textContent = value;
    }
}

function saveCustomerProfile() {
    let fullName = document.getElementById("profileFullName").value.trim();
    let email = document.getElementById("profileEmail").value.trim();
    let username = document.getElementById("profileUsername").value.trim();
    let phone = document.getElementById("profilePhone").value.trim();
    let city = document.getElementById("profileCity").value.trim();
    let postal = document.getElementById("profilePostal").value.trim();
    let address = document.getElementById("profileAddress").value.trim();

    if (fullName === "" || email === "" || username === "") {
        alert("Please fill full name, email and username.");
        return;
    }

    let oldProfile = getCustomerProfileData();

    let updatedProfile = {
        fullName: fullName,
        email: email,
        username: username,
        phone: phone,
        city: city,
        postal: postal,
        address: address,
        password: oldProfile.password || ""
    };

    localStorage.setItem("customerProfile", JSON.stringify(updatedProfile));
    localStorage.setItem("loggedUser", username);

    alert("Profile updated successfully.");
    loadCustomerProfilePage();
}

function changeCustomerPassword() {
    let currentPassword = document.getElementById("currentPassword").value.trim();
    let newPassword = document.getElementById("newPassword").value.trim();
    let confirmNewPassword = document.getElementById("confirmNewPassword").value.trim();

    if (currentPassword === "" || newPassword === "" || confirmNewPassword === "") {
        alert("Please fill all password fields.");
        return;
    }

    if (newPassword.length < 4) {
        alert("New password should have at least 4 characters.");
        return;
    }

    if (newPassword !== confirmNewPassword) {
        alert("New password and confirm password do not match.");
        return;
    }

    let profile = getCustomerProfileData();

    profile.password = newPassword;
    localStorage.setItem("customerProfile", JSON.stringify(profile));

    document.getElementById("currentPassword").value = "";
    document.getElementById("newPassword").value = "";
    document.getElementById("confirmNewPassword").value = "";

    alert("Password changed successfully.");
}

function updateCustomerProfileSummary() {
    let orders = JSON.parse(localStorage.getItem("customerOrders")) || [];
    let cart = JSON.parse(localStorage.getItem("cart")) || [];

    let paidOrders = orders.filter(order => order.paymentStatus === "Success").length;

    let activeDeliveries = orders.filter(order =>
        order.deliveryStatus === "Processing" ||
        order.deliveryStatus === "Shipped" ||
        order.deliveryStatus === "Out for Delivery"
    ).length;

    let cartItems = cart.reduce((total, item) => total + item.quantity, 0);

    setText("profileTotalOrders", orders.length);
    setText("profilePaidOrders", paidOrders);
    setText("profileActiveDeliveries", activeDeliveries);
    setText("profileCartItems", cartItems);
}



   //CUSTOMER DASHBOARD FUNCTIONS
function loadCustomerDashboard() {
    const dashboardTotalOrders = document.getElementById("dashboardTotalOrders");

    if (!dashboardTotalOrders) {
        return;
    }

    let orders = JSON.parse(localStorage.getItem("customerOrders")) || [];
    let cart = JSON.parse(localStorage.getItem("cart")) || [];
    let profile = JSON.parse(localStorage.getItem("customerProfile")) || null;

    let cartItems = cart.reduce((total, item) => total + item.quantity, 0);

    let activeDeliveries = orders.filter(order =>
        order.deliveryStatus === "Processing" ||
        order.deliveryStatus === "Shipped" ||
        order.deliveryStatus === "Out for Delivery"
    ).length;

    let paidOrders = orders.filter(order => order.paymentStatus === "Success").length;

    setText("dashboardTotalOrders", orders.length);
    setText("dashboardCartItems", cartItems);
    setText("dashboardActiveDeliveries", activeDeliveries);
    setText("dashboardPaidOrders", paidOrders);

    if (profile && profile.fullName) {
        setText("dashboardCustomerName", profile.fullName);
    }

    renderDashboardRecentOrders(orders);
}

function renderDashboardRecentOrders(orders) {
    const recentOrdersBox = document.getElementById("dashboardRecentOrders");

    if (!recentOrdersBox) {
        return;
    }

    recentOrdersBox.innerHTML = "";

    if (orders.length === 0) {
        recentOrdersBox.innerHTML = `
            <div class="dashboard-empty-box">
                <h3>No recent orders</h3>
                <p>You have not placed any orders yet.</p>
                <a href="customer-shop.html">Start Shopping</a>
            </div>
        `;

        return;
    }

    let latestOrders = orders.slice().reverse().slice(0, 3);

    latestOrders.forEach(order => {
        recentOrdersBox.innerHTML += `
            <div class="dashboard-order-box">
                <div class="dashboard-order-top">
                    <div>
                        <h4>${order.orderId}</h4>
                        <p>${order.items.length} product type(s) • ${order.orderDate}</p>
                    </div>

                    <span class="customer-status ${getCustomerStatusClass(order.deliveryStatus)}">
                        ${order.deliveryStatus}
                    </span>
                </div>

                <div class="dashboard-order-bottom">
                    <strong>Rs. ${order.total.toLocaleString()}</strong>
                    <a href="customer-orders.html">View Order</a>
                </div>
            </div>
        `;
    });
}

//CUSTOMER ORDERS FROM ORACLE DATABASE
let customerOrdersFromDB = [];

async function loadCustomerOrdersFromDB() {
    const ordersContainer = document.getElementById("customerOrdersContainer");

    if (!ordersContainer) {
        return;
    }

    let customerId = localStorage.getItem("customerId");

    if (!customerId) {
        ordersContainer.innerHTML = `
            <div class="no-orders-box">
                <h3>Please login again</h3>
                <p>Customer ID not found. Please login as a customer.</p>
                <a href="../public/login.html">Login</a>
            </div>
        `;
        return;
    }

    ordersContainer.innerHTML = `
        <div class="no-orders-box">
            <h3>Loading orders...</h3>
            <p>Please wait while your orders are loading.</p>
        </div>
    `;

    try {
        const response = await fetch(`http://localhost:5000/api/customer/orders/${customerId}`);
        const data = await response.json();

        if (!data.success || !Array.isArray(data.orders)) {
            ordersContainer.innerHTML = `
                <div class="no-orders-box">
                    <h3>Orders could not be loaded</h3>
                    <p>Please check backend server.</p>
                </div>
            `;
            return;
        }

        customerOrdersFromDB = data.orders;

        renderCustomerOrdersFromDB(customerOrdersFromDB);
        updateCustomerOrderSummaryFromDB(customerOrdersFromDB);

    } catch (error) {
        console.error("Customer orders loading error:", error);

        ordersContainer.innerHTML = `
            <div class="no-orders-box">
                <h3>Backend server error</h3>
                <p>Please check backend server.</p>
            </div>
        `;
    }
}

function renderCustomerOrdersFromDB(orders) {
    const ordersContainer = document.getElementById("customerOrdersContainer");

    if (!ordersContainer) {
        return;
    }

    ordersContainer.innerHTML = "";

    if (orders.length === 0) {
        ordersContainer.innerHTML = `
            <div class="no-orders-box">
                <h3>No orders yet</h3>
                <p>You have not placed any orders. Start shopping to place your first order.</p>
                <a href="customer-shop.html">Shop Products</a>
            </div>
        `;

        updateCustomerOrderCountText(0);
        return;
    }

    orders.forEach(order => {
        let productHTML = "";

        order.items.forEach(item => {
            productHTML += `
                <div class="customer-order-product">
                    <img src="${item.image}" alt="${item.name}">

                    <div>
                        <h5>${item.name}</h5>
                        <p>Seller: ${item.seller || "N/A"}</p>
                        <p>Qty: ${item.quantity}</p>
                    </div>

                    <strong>Rs. ${Number(item.lineTotal || item.price).toLocaleString()}</strong>
                </div>
            `;
        });

        ordersContainer.innerHTML += `
            <div class="customer-order-card">

                <div class="customer-order-header">
                    <div>
                        <h4>${order.orderId}</h4>
                        <p>Placed on ${formatOrderDate(order.orderDate)}</p>
                        <p>Deliver to: ${order.city || "N/A"}</p>
                    </div>

                    <div class="customer-order-badges">
                        <span class="customer-status ${getDBStatusClass(order.orderStatus)}">
                            ${order.orderStatus}
                        </span>

                        <span class="customer-status ${getDBStatusClass(order.paymentStatus)}">
                            ${order.paymentStatus}
                        </span>

                        <span class="customer-status ${getDBStatusClass(order.deliveryStatus)}">
                            ${order.deliveryStatus}
                        </span>
                    </div>
                </div>

                <div class="customer-order-products">
                    ${productHTML}
                </div>

                <div class="customer-order-footer">
                    <div class="customer-order-total">
                        <span>Total Amount</span>
                        <h3>Rs. ${Number(order.total).toLocaleString()}</h3>
                    </div>

                    <div class="customer-order-actions">
                        <button class="customer-order-btn order-view-btn" onclick="viewCustomerDBOrder(${order.orderNumber})">
                            View
                        </button>

                        <button class="customer-order-btn order-track-btn" onclick="trackCustomerDBOrder(${order.orderNumber})">
                            Track
                        </button>
                    </div>
                </div>

            </div>
        `;
    });

    updateCustomerOrderCountText(orders.length);
}

function updateCustomerOrderSummaryFromDB(orders) {
    const totalOrdersCount = document.getElementById("totalOrdersCount");
    const confirmedOrdersCount = document.getElementById("confirmedOrdersCount");
    const deliveryOrdersCount = document.getElementById("deliveryOrdersCount");
    const paidOrdersCount = document.getElementById("paidOrdersCount");

    let confirmed = orders.filter(order =>
        order.orderStatus === "CONFIRMED" ||
        order.orderStatus === "COMPLETED"
    ).length;

    let inDelivery = orders.filter(order =>
        order.deliveryStatus === "PROCESSING" ||
        order.deliveryStatus === "SHIPPED" ||
        order.deliveryStatus === "OUT FOR DELIVERY"
    ).length;

    let paid = orders.filter(order =>
        order.paymentStatus === "SUCCESS"
    ).length;

    if (totalOrdersCount) totalOrdersCount.textContent = orders.length;
    if (confirmedOrdersCount) confirmedOrdersCount.textContent = confirmed;
    if (deliveryOrdersCount) deliveryOrdersCount.textContent = inDelivery;
    if (paidOrdersCount) paidOrdersCount.textContent = paid;
}

function getDBStatusClass(status) {
    if (!status) {
        return "customer-pending";
    }

    status = status.toUpperCase();

    if (
        status === "SUCCESS" ||
        status === "CONFIRMED" ||
        status === "COMPLETED" ||
        status === "DELIVERED"
    ) {
        return "customer-success";
    }

    if (
        status === "PENDING" ||
        status === "PROCESSING"
    ) {
        return "customer-pending";
    }

    if (
        status === "SHIPPED" ||
        status === "OUT FOR DELIVERY"
    ) {
        return "customer-info";
    }

    if (
        status === "CANCELLED" ||
        status === "FAILED"
    ) {
        return "customer-danger";
    }

    return "customer-info";
}

function formatOrderDate(dateValue) {
    if (!dateValue) {
        return "N/A";
    }

    return new Date(dateValue).toLocaleDateString();
}

function viewCustomerDBOrder(orderNumber) {
    const order = customerOrdersFromDB.find(item => item.orderNumber === orderNumber);

    if (!order) {
        alert("Order not found.");
        return;
    }

    alert(
        "Order ID: " + order.orderId +
        "\nAmount: Rs. " + Number(order.total).toLocaleString() +
        "\nPayment: " + order.paymentStatus +
        "\nDelivery: " + order.deliveryStatus +
        "\nOrder Status: " + order.orderStatus +
        "\nCity: " + order.city
    );
}

function trackCustomerDBOrder(orderNumber) {
    localStorage.setItem("trackingOrderNumber", orderNumber);
    window.location.href = "customer-delivery.html";
}

document.addEventListener("DOMContentLoaded", loadCustomerOrdersFromDB);

//CUSTOMER DELIVERY TRACKING FROM ORACLE DATABASE
let customerDeliveryOrdersFromDB = [];

async function loadCustomerDeliveryFromDB() {
    const trackingOrderSelect = document.getElementById("trackingOrderSelect");

    if (!trackingOrderSelect) {
        return;
    }

    let customerId = localStorage.getItem("customerId");

    if (!customerId) {
        showNoDeliveryOrdersFromDB("Please login again to view delivery tracking.");
        return;
    }

    trackingOrderSelect.innerHTML = `<option value="">Loading orders...</option>`;

    try {
        const response = await fetch(`http://localhost:5000/api/customer/orders/${customerId}`);
        const data = await response.json();

        if (!data.success || !Array.isArray(data.orders)) {
            showNoDeliveryOrdersFromDB("Delivery details could not be loaded.");
            return;
        }

        customerDeliveryOrdersFromDB = data.orders;

        if (customerDeliveryOrdersFromDB.length === 0) {
            showNoDeliveryOrdersFromDB("You have no orders to track.");
            return;
        }

        trackingOrderSelect.innerHTML = `<option value="">Select your order</option>`;

        customerDeliveryOrdersFromDB.forEach(order => {
            trackingOrderSelect.innerHTML += `
                <option value="${order.orderNumber}">
                    ${order.orderId} - ${order.deliveryStatus}
                </option>
            `;
        });

        let selectedOrderNumber = localStorage.getItem("trackingOrderNumber");

        if (!selectedOrderNumber) {
            selectedOrderNumber = customerDeliveryOrdersFromDB[0].orderNumber;
        }

        trackingOrderSelect.value = selectedOrderNumber;

        renderCustomerDeliveryFromDB(Number(selectedOrderNumber));

    } catch (error) {
        console.error("Delivery loading error:", error);
        showNoDeliveryOrdersFromDB("Backend server error. Please check backend.");
    }
}

function changeTrackingOrder() {
    const trackingOrderSelect = document.getElementById("trackingOrderSelect");

    if (!trackingOrderSelect) {
        return;
    }

    let selectedOrderNumber = trackingOrderSelect.value;

    localStorage.setItem("trackingOrderNumber", selectedOrderNumber);

    renderCustomerDeliveryFromDB(Number(selectedOrderNumber));
}

function renderCustomerDeliveryFromDB(orderNumber) {
    const order = customerDeliveryOrdersFromDB.find(item => item.orderNumber === orderNumber);

    if (!order) {
        showNoDeliveryOrdersFromDB("Selected order not found.");
        return;
    }

    setDeliveryText("trackingOrderId", order.orderId);
    setDeliveryText("trackingDeliveryStatus", order.deliveryStatus || "N/A");
    setDeliveryText("trackingPaymentStatus", order.paymentStatus || "N/A");
    setDeliveryText("trackingCity", order.city || "N/A");
    setDeliveryText("trackingStatusBadge", order.deliveryStatus || "N/A");

    renderDeliveryTimelineFromDB(order);
    renderDeliveryInfoFromDB(order);
}

function renderDeliveryTimelineFromDB(order) {
    const timelineContainer = document.getElementById("customerDeliveryTimeline");

    if (!timelineContainer) {
        return;
    }

    const steps = [
        {
            key: "CONFIRMED",
            title: "Order Confirmed",
            text: "Your order has been confirmed successfully.",
            icon: "✓"
        },
        {
            key: "PROCESSING",
            title: "Package Processing",
            text: "Seller is preparing your package.",
            icon: "📦"
        },
        {
            key: "SHIPPED",
            title: "Order Shipped",
            text: "Your package has been shipped.",
            icon: "🚚"
        },
        {
            key: "OUT FOR DELIVERY",
            title: "Out for Delivery",
            text: "Courier is delivering your package.",
            icon: "📍"
        },
        {
            key: "DELIVERED",
            title: "Delivered",
            text: "Your order has been delivered successfully.",
            icon: "✅"
        }
    ];

    let currentIndex = getDeliveryStepIndexFromDB(order.deliveryStatus);

    if (order.deliveryStatus === "CANCELLED") {
        timelineContainer.innerHTML = `
            <div class="customer-delivery-step cancelled">
                <div class="customer-delivery-dot">!</div>
                <div>
                    <h4>Order Cancelled</h4>
                    <p>This order has been cancelled.</p>
                </div>
            </div>
        `;
        return;
    }

    timelineContainer.innerHTML = "";

    steps.forEach((step, index) => {
        let stepClass = "";

        if (index < currentIndex) {
            stepClass = "done";
        } else if (index === currentIndex) {
            stepClass = "current";
        }

        timelineContainer.innerHTML += `
            <div class="customer-delivery-step ${stepClass}">
                <div class="customer-delivery-dot">${step.icon}</div>
                <div>
                    <h4>${step.title}</h4>
                    <p>${step.text}</p>
                </div>
            </div>
        `;
    });
}

function getDeliveryStepIndexFromDB(status) {
    if (!status) return 0;

    status = status.toUpperCase();

    if (status === "PROCESSING") return 1;
    if (status === "SHIPPED") return 2;
    if (status === "OUT FOR DELIVERY") return 3;
    if (status === "DELIVERED") return 4;

    return 0;
}

function renderDeliveryInfoFromDB(order) {
    const infoBox = document.getElementById("customerDeliveryInfo");

    if (!infoBox) {
        return;
    }

    let itemCount = order.items.reduce((total, item) => total + Number(item.quantity), 0);

    infoBox.innerHTML = `
        <div class="delivery-info-row">
            <span>Order ID</span>
            <strong>${order.orderId}</strong>
        </div>

        <div class="delivery-info-row">
            <span>Delivery Status</span>
            <strong>${order.deliveryStatus || "N/A"}</strong>
        </div>

        <div class="delivery-info-row">
            <span>Payment Status</span>
            <strong>${order.paymentStatus || "N/A"}</strong>
        </div>

        <div class="delivery-info-row">
            <span>Address</span>
            <strong>${order.address || "N/A"}</strong>
        </div>

        <div class="delivery-info-row">
            <span>City</span>
            <strong>${order.city || "N/A"}</strong>
        </div>

        <div class="delivery-info-row">
            <span>Items</span>
            <strong>${itemCount} Item(s)</strong>
        </div>

        <div class="delivery-info-row">
            <span>Total</span>
            <strong>Rs. ${Number(order.total).toLocaleString()}</strong>
        </div>

        <div class="delivery-info-row">
            <span>Payment Method</span>
            <strong>${order.paymentMethod || "N/A"}</strong>
        </div>
    `;
}

function showNoDeliveryOrdersFromDB(message) {
    const trackingOrderSelect = document.getElementById("trackingOrderSelect");
    const timelineContainer = document.getElementById("customerDeliveryTimeline");
    const infoBox = document.getElementById("customerDeliveryInfo");

    if (trackingOrderSelect) {
        trackingOrderSelect.innerHTML = `<option value="">No orders</option>`;
    }

    if (timelineContainer) {
        timelineContainer.innerHTML = `
            <div class="no-delivery-box">
                <h3>No delivery records</h3>
                <p>${message}</p>
                <a href="customer-shop.html">Shop Products</a>
            </div>
        `;
    }

    if (infoBox) {
        infoBox.innerHTML = `
            <div class="no-delivery-box">
                <h3>No order selected</h3>
                <p>Select an order to view delivery details.</p>
            </div>
        `;
    }

    setDeliveryText("trackingOrderId", "-");
    setDeliveryText("trackingDeliveryStatus", "-");
    setDeliveryText("trackingPaymentStatus", "-");
    setDeliveryText("trackingCity", "-");
    setDeliveryText("trackingStatusBadge", "-");
}

function setDeliveryText(id, value) {
    const element = document.getElementById(id);

    if (element) {
        element.textContent = value;
    }
}

document.addEventListener("DOMContentLoaded", loadCustomerDeliveryFromDB);


//    CUSTOMER PROFILE VIEW + UPDATE
async function loadCustomerProfileFromDB() {
    const marker = document.getElementById("customerProfileFullName");

    if (!marker) {
        return;
    }

    const customerId = localStorage.getItem("customerId");

    if (!customerId) {
        alert("Please login as a customer first.");
        window.location.href = "../public/login.html";
        return;
    }

    try {
        const response = await fetch(`http://localhost:5000/api/customer/profile/${customerId}`);
        const data = await response.json();

        if (!data.success || !data.customer) {
            alert("Customer profile could not be loaded.");
            return;
        }

        const customer = data.customer;

        setCustomerText("customerProfileTopName", customer.FULL_NAME || "Customer User");

        setCustomerText("customerProfileId", customer.CUSTOMER_ID);
        setCustomerText("customerProfileFullName", customer.FULL_NAME || "N/A");
        setCustomerText("customerProfileEmailCard", customer.EMAIL || "N/A");
        setCustomerText("customerProfileStatus", customer.STATUS || "N/A");

        setCustomerText("customerProfileFullNameText", customer.FULL_NAME || "N/A");
        setCustomerText("customerProfileEmailText", customer.EMAIL || "N/A");
        setCustomerText("customerProfilePhone", customer.PHONE || "N/A");
        setCustomerText("customerProfileAddress", customer.ADDRESS || "N/A");
        setCustomerText("customerProfileCity", customer.CITY || "N/A");
        setCustomerText("customerProfileCreatedDate", formatCustomerDate(customer.CREATED_DATE));

        setCustomerInputValue("editCustomerFullName", customer.FULL_NAME || "");
        setCustomerInputValue("editCustomerEmail", customer.EMAIL || "");
        setCustomerInputValue("editCustomerPhone", customer.PHONE || "");
        setCustomerInputValue("editCustomerAddress", customer.ADDRESS || "");
        setCustomerInputValue("editCustomerCity", customer.CITY || "");

        const statusBadge = document.getElementById("customerProfileStatusBadge");

        if (statusBadge) {
            statusBadge.textContent = customer.STATUS || "N/A";
            statusBadge.className = "status " + getCustomerStatusClass(customer.STATUS);
        }

    } catch (error) {
        console.error("Customer profile loading error:", error);
        alert("Backend server error. Please check backend server.");
    }
}

async function updateCustomerProfileFromDB() {
    const customerId = localStorage.getItem("customerId");

    if (!customerId) {
        alert("Please login as a customer first.");
        window.location.href = "../public/login.html";
        return;
    }

    const fullName = getCustomerInputValue("editCustomerFullName");
    const email = getCustomerInputValue("editCustomerEmail");
    const phone = getCustomerInputValue("editCustomerPhone");
    const address = getCustomerInputValue("editCustomerAddress");
    const city = getCustomerInputValue("editCustomerCity");

    if (fullName === "" || email === "") {
        alert("Full name and email are required.");
        return;
    }

    try {
        const response = await fetch(`http://localhost:5000/api/customer/profile/${customerId}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                fullName,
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

        alert("Customer profile updated successfully.");

        localStorage.setItem("loggedUser", fullName);

        loadCustomerProfileFromDB();

    } catch (error) {
        console.error("Customer profile update error:", error);
        alert("Backend server error. Please check backend server.");
    }
}

function setCustomerText(elementId, value) {
    const element = document.getElementById(elementId);

    if (element) {
        element.textContent = value;
    }
}

function setCustomerInputValue(elementId, value) {
    const element = document.getElementById(elementId);

    if (element) {
        element.value = value;
    }
}

function getCustomerInputValue(elementId) {
    const element = document.getElementById(elementId);

    if (!element) {
        return "";
    }

    return element.value.trim();
}

function formatCustomerDate(dateValue) {
    if (!dateValue) {
        return "N/A";
    }

    const date = new Date(dateValue);

    if (isNaN(date.getTime())) {
        return "N/A";
    }

    return date.toLocaleDateString();
}

function getCustomerStatusClass(status) {
    if (!status) {
        return "pending-status";
    }

    status = status.toUpperCase();

    if (status === "ACTIVE" || status === "APPROVED" || status === "SUCCESS") {
        return "success-status";
    }

    if (status === "PENDING" || status === "PROCESSING") {
        return "pending-status";
    }

    if (status === "INACTIVE" || status === "BLOCKED" || status === "REJECTED") {
        return "danger-status";
    }

    return "info-status";
}

document.addEventListener("DOMContentLoaded", loadCustomerProfileFromDB);

//    CUSTOMER DASHBOARD FROM ORACLE DATABASE
   async function loadCustomerDashboardFromDB() {
    const marker = document.getElementById("customerDashboardTotalOrders");

    if (!marker) {
        return;
    }

    const customerId = localStorage.getItem("customerId");

    if (!customerId) {
        alert("Please login as a customer first.");
        window.location.href = "../public/login.html";
        return;
    }

    const loggedUser = localStorage.getItem("loggedUser") || "Customer User";
    setCustomerText("customerDashboardName", loggedUser);

    try {
        const response = await fetch(`http://localhost:5000/api/customer/dashboard/${customerId}`);
        const data = await response.json();

        if (!data.success || !data.dashboard) {
            alert("Customer dashboard data could not be loaded.");
            return;
        }

        const dashboard = data.dashboard;

        setCustomerText("customerDashboardTotalOrders", dashboard.TOTAL_ORDERS);
        setCustomerText("customerDashboardConfirmedOrders", dashboard.CONFIRMED_ORDERS);
        setCustomerText("customerDashboardDeliveredOrders", dashboard.DELIVERED_ORDERS);
        setCustomerText("customerDashboardPendingDeliveries", dashboard.PENDING_DELIVERIES);

        setCustomerText(
            "customerDashboardTotalSpending",
            "Rs. " + Number(dashboard.TOTAL_SPENDING || 0).toLocaleString()
        );

        updateCartCount();

    } catch (error) {
        console.error("Customer dashboard loading error:", error);
        alert("Backend server error. Please check backend server.");
    }
}

document.addEventListener("DOMContentLoaded", loadCustomerDashboardFromDB);


async function logCustomerProductSearch(keyword, category, priceFilter) {
    try {
        await fetch(`${API_BASE_URL}/api/log/product-search`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                keyword: keyword,
                category: category,
                priceFilter: priceFilter,
                customerId: localStorage.getItem("customerId"),
                username: localStorage.getItem("loggedUser")
            })
        });
    } catch (error) {
        console.error("Product search log error:", error);
    }
}