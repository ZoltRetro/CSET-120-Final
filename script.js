/* -------------------- STORAGE HELPERS -------------------- */

function readArray(key) {
    try {
        const value = JSON.parse(localStorage.getItem(key));
        return Array.isArray(value) ? value : [];
    } catch {
        return [];
    }
}

function getCart() {
    return readArray("cart");
}

function saveCart(cart) {
    localStorage.setItem("cart", JSON.stringify(cart));
}

function money(value) {
    return `$${Number(value || 0).toFixed(2)}`;
}

function getCartSubtotal() {
    return getCart().reduce(
        (sum, item) => sum + Number(item.price) * Number(item.quantity),
        0
    );
}

function getCheckoutTotal() {
    return getCartSubtotal() * 1.06;
}


/* -------------------- ACCOUNT DATA -------------------- */

// Demo-only account storage. Do not use localStorage for real passwords.
let usernames = readArray("usernames");
let passwords = readArray("passwords");

const manager = {
    username: "BigBoy67",
    badge: "00000001",
    password: "cock"
};

/* -------------------- CUSTOMER SIGNUP / LOGIN -------------------- */

function setupAccountForms() {
    const signupForm = document.getElementById("signup-form");

    if (signupForm) {
        signupForm.addEventListener("submit", function (event) {
            event.preventDefault();

            const username = document.getElementById("signup-username").value.trim();
            const password = document.getElementById("signup-password").value;

            if (!username || !password) {
                alert("Please enter a username and password.");
                return;
            }

            usernames = readArray("usernames");
            passwords = readArray("passwords");

            if (usernames.includes(username)) {
                alert("Username already exists!");
                return;
            }

            usernames.push(username);
            passwords.push(password);

            localStorage.setItem("usernames", JSON.stringify(usernames));
            localStorage.setItem("passwords", JSON.stringify(passwords));

            alert("Account created successfully!");
            signupForm.reset();
        });
    }

    const customerLoginForm = document.getElementById("customer-login");

    if (customerLoginForm) {
        customerLoginForm.addEventListener("submit", function (event) {
            event.preventDefault();

            const username = document.getElementById("login-username").value;
            const password = document.getElementById("login-password").value;

            usernames = readArray("usernames");
            passwords = readArray("passwords");

            const userIndex = usernames.indexOf(username);

            if (userIndex !== -1 && passwords[userIndex] === password) {
                sessionStorage.setItem("customerLoggedIn", "true");
                sessionStorage.setItem("currentUsername", username);
                alert("Successfully logged in!");
                window.location.href = "index.html";
            } else {
                alert("Invalid username or password!");
            }
        });
    }

    const managerLoginForm = document.getElementById("manager-login");

    if (managerLoginForm) {
        managerLoginForm.addEventListener("submit", function (event) {
            event.preventDefault();

            const username = document.getElementById("manager-login-username").value;
            const password = document.getElementById("manager-login-password").value;
            const badge = document.getElementById("manager-login-badge").value;

            if (
                username === manager.username &&
                password === manager.password &&
                badge === manager.badge
            ) {
                sessionStorage.setItem("managerLoggedIn", "true");
                sessionStorage.setItem("currentUsername", username);
                alert("Successfully logged in!");
                window.location.href = "index.html";
                return;
            }

            if (username !== manager.username) {
                alert("Incorrect username!");
            } else if (password !== manager.password) {
                alert("Incorrect password!");
            } else {
                alert("Incorrect badge number!");
            }
        });
    }
}

function managerLogOut() {
    sessionStorage.removeItem("managerLoggedIn");
    sessionStorage.removeItem("customerLoggedIn");
    sessionStorage.removeItem("currentUsername");
    alert("Successfully logged out!");
    window.location.href = "index.html";
}

function loginDisplay(type) {
    const customerLogin = document.getElementById("customer-login");
    const managerLogin = document.getElementById("manager-login");

    if (!customerLogin || !managerLogin) return;

    customerLogin.style.display = type === "customer" ? "block" : "none";
    managerLogin.style.display = type === "manager" ? "block" : "none";
}

function updateNavigation() {
    const account = document.querySelector(".account");
    const login = document.querySelector(".login");

    if (!account || !login) return;

    const managerLoggedIn = sessionStorage.getItem("managerLoggedIn") === "true";
    const customerLoggedIn = sessionStorage.getItem("customerLoggedIn") === "true";

    account.style.display = managerLoggedIn || customerLoggedIn ? "block" : "none";
    login.style.display = managerLoggedIn || customerLoggedIn ? "none" : "block";

    document.querySelectorAll(".add-menu-item, .remove-menu-item").forEach(button => {
        button.style.display = managerLoggedIn ? "block" : "none";
    });
}

/* -------------------- MENU QUANTITY / CART STORAGE -------------------- */

function addItem(button) {
    const menuItem = button.closest(".menu-item");
    if (menuItem) changeQuantity(menuItem, 1);
}

function increaseItem(button) {
    const menuItem = button.closest(".menu-item");
    if (!menuItem) return;

    const name = menuItem.querySelector("h3").textContent.trim();
    const existingItem = getCart().find(item => item.name === name);
    changeQuantity(menuItem, (existingItem.quantity || 0) + 1);
}

function subtractItem(button) {
    const menuItem = button.closest(".menu-item");
    if (!menuItem) return;

    const name = menuItem.querySelector("h3").textContent.trim();
    const existingItem = getCart().find(item => item.name === name);
    if (!existingItem) return;

    changeQuantity(menuItem, existingItem.quantity - 1);
}

function changeQuantity(menuItem, newQuantity) {
    const name = menuItem.querySelector("h3").textContent.trim();
    const priceText = menuItem.querySelector(".item-meta span").textContent || "0";
    const price = parseFloat(priceText.replace(/[^0-9.]/g, "")) || 0;
    const image = menuItem.querySelector("img").src || "";

    let cart = getCart();
    const existingItem = cart.find(item => item.name === name);

    if (newQuantity <= 0) {
        cart = cart.filter(item => item.name !== name);
    } else if (existingItem) {
        existingItem.quantity = newQuantity;
        existingItem.image = image;
    } else {
        cart.push({ name, price, quantity: newQuantity, image });
    }

    saveCart(cart);
    updateMenuQuantities();
}

function updateMenuQuantities() {
    const cart = getCart();

    document.querySelectorAll(".menu-item, .menu_items").forEach(menuItem => {
        const name = menuItem.querySelector("h3").textContent.trim();
        const item = cart.find(cartItem => cartItem.name === name);
        const container = menuItem.querySelector(".addQuantContainer");

        if (!container || !name) return;

        if (item && item.quantity > 0) {
            container.innerHTML = `
                <button class="subtractItem" onclick="subtractItem(this)">−</button>
                <div class="quantity">${item.quantity}</div>
                <button class="addItem" onclick="increaseItem(this)">+</button>
            `;
        } else {
            container.innerHTML = `
                <button class="addItem" onclick="addItem(this)">+</button>
            `;
        }
    });
}

function checkout() {
    const cart = getCart();

    if (sessionStorage.getItem("customerLoggedIn") !== "true") {
        alert("Please log in before checking out!");
        window.location.href = "login.html";
        return;
    }

    if (cart.length === 0) {
        const goToMenu = confirm("Your cart is empty. Would you like to add some items?");
        if (goToMenu) window.location.href = "index.html";
        return;
    }

    window.location.href = "checkout.html";
}

/* -------------------- CART PAGE -------------------- */

function increaseCartItem(itemName) {
    const cart = getCart();
    const item = cart.find(cartItem => cartItem.name === itemName);

    if (item) item.quantity++;

    saveCart(cart);
    cartBoi();
}

function decreaseCartItem(itemName) {
    let cart = getCart();
    const item = cart.find(cartItem => cartItem.name === itemName);

    if (item) {
        item.quantity--;
        if (item.quantity <= 0) {
            cart = cart.filter(cartItem => cartItem.name !== itemName);
        }
    }

    saveCart(cart);
    cartBoi();
}

function removeCartItem(itemName) {
    const cart = getCart().filter(item => item.name !== itemName);
    saveCart(cart);
    cartBoi();
}

function cartBoi() {
    const itemContainer = document.querySelector(".cartContainer");
    const subtotalDisplay = document.querySelector(".subtotal");

    if (!itemContainer || !subtotalDisplay) return;

    const cart = getCart();
    itemContainer.innerHTML = "";

    let subtotal = 0;

    cart.forEach(item => {
        const row = document.createElement("div");
        row.className = "cart-item";

        const imageContainer = document.createElement("div");
        imageContainer.className = "cart-image";

        if (item.image) {
            const image = document.createElement("img");
            image.src = item.image;
            image.alt = item.name;
            imageContainer.appendChild(image);
        } else {
            imageContainer.textContent = "No Image";
        }

        const info = document.createElement("div");
        info.className = "cart-item-info";

        const name = document.createElement("h3");
        name.textContent = item.name;

        const price = document.createElement("p");
        const itemTotal = Number(item.price) * Number(item.quantity);
        price.textContent = money(itemTotal);

        info.append(name, price);

        const controls = document.createElement("div");
        controls.className = "cart-controls";

        const minus = document.createElement("button");
        minus.textContent = "−";
        minus.className = "cart-quantity-button";
        minus.onclick = () => decreaseCartItem(item.name);

        const quantity = document.createElement("span");
        quantity.textContent = item.quantity;
        quantity.className = "cart-quantity";

        const plus = document.createElement("button");
        plus.textContent = "+";
        plus.className = "cart-quantity-button";
        plus.onclick = () => increaseCartItem(item.name);

        const remove = document.createElement("button");
        remove.textContent = "Remove";
        remove.className = "cart-remove-button";
        remove.onclick = () => removeCartItem(item.name);

        controls.append(minus, quantity, plus);
        row.append(imageContainer, info, controls, remove);
        itemContainer.appendChild(row);

        subtotal += itemTotal;
    });

    subtotalDisplay.textContent = money(subtotal);
}

function clearCart() {
    if (!confirm("Are you sure you want to clear your cart?")) return;
    localStorage.removeItem("cart");
    cartBoi();
}


/* MANAGER MENU CONTROLS */

let selectedFoodGrid = null;

function getMenuItems() {
    return readArray("menuItems");
}

function saveMenuItems(menu) {
    localStorage.setItem("menuItems", JSON.stringify(menu));
}

function managerRemove() {
    document.querySelectorAll(".removeThis").forEach(button => {
        button.style.display =
            button.style.display === "block" ? "none" : "block";
    });
}

function removeThis(button) {
    const item = button.closest(".menu-item");

    if (!item || !confirm("Are you sure you want to remove this item?")) {
        return;
    }

    const itemId = item.dataset.menuItemId;

    if (itemId) {
        const menu = getMenuItems().filter(food =>
            String(food.id) !== String(itemId)
        );

        saveMenuItems(menu);

    } else {
        const name = item.querySelector("h3").textContent.trim();
        const deleted = readArray("deletedOriginalMenuItems");

        if (!deleted.includes(name)) {
            deleted.push(name);
            localStorage.setItem(
                "deletedOriginalMenuItems",
                JSON.stringify(deleted)
            );
        }
    }

    item.remove();
}
function loadDeletedOriginalMenuItems() {
    const deleted = readArray("deletedOriginalMenuItems");

    document.querySelectorAll(".food-grid .menu-item").forEach(item => {
        if (item.dataset.menuItemId) return;

        const name = item.querySelector("h3")?.textContent.trim();

        if (deleted.includes(name)) {
            item.remove();
        }
    });
}

function managerAdd(button) {
    selectedFoodGrid = button.closest(".food-grid");

    const form = document.getElementById("add-item-form");

    if (form) form.style.display = "flex";
}

function closeAddForm() {
    const form = document.getElementById("add-item-form");

    if (form) form.style.display = "none";

    selectedFoodGrid = null;
}

function submitMenuItem() {
    if (!selectedFoodGrid) {
        return alert("Please select a food category!");
    }

    const name = document.getElementById("item-name").value.trim();
    const description = document.getElementById("item-description").value.trim();
    const price = Number(document.getElementById("item-price").value);
    const calories = document.getElementById("item-calories").value;
    const imageFile = document.getElementById("item-image").files[0];

    if (!name || !description || !price || price <= 0 || !calories || !imageFile) {
        return alert("Please fill out all fields!");
    }

    if (!imageFile.type.startsWith("image/")) {
        return alert("Please select a valid image!");
    }

    const reader = new FileReader();

    reader.onload = event => {
        const foodGrids = [...document.querySelectorAll(".food-grid")];
        const category = foodGrids.indexOf(selectedFoodGrid);

        if (category === -1) {
            return alert("Could not identify the food category.");
        }

        const newItem = {
            id: Date.now(),
            name,
            description,
            price,
            calories,
            image: event.target.result,
            category
        };

        const menu = getMenuItems();
        menu.push(newItem);
        saveMenuItems(menu);

        displaySingleMenuItem(newItem, selectedFoodGrid);

        document.querySelectorAll("#add-item-form input, #add-item-form textarea").forEach(field => {
            if (field.type === "file") {
                field.value = "";
            } else {
                field.value = "";
            }
        });

        closeAddForm();

        console.log("Saved menu:", getMenuItems());
    };

    reader.readAsDataURL(imageFile);
}

function displaySingleMenuItem(item, foodGrid) {
    const article = document.createElement("article");
    article.className = "menu-item menu_items";
    article.dataset.menuItemId = item.id;

    const remove = document.createElement("button");
    remove.className = "removeThis";
    remove.textContent = "X";
    remove.onclick = function () {
        removeThis(this);
    };

    const image = document.createElement("img");
    image.src = item.image;
    image.alt = item.name;

    const info = document.createElement("div");
    info.className = "item-info";

    const heading = document.createElement("h3");
    heading.textContent = item.name;

    const description = document.createElement("p");
    description.textContent = item.description;

    const meta = document.createElement("div");
    meta.className = "item-meta";

    const price = document.createElement("span");
    price.textContent = money(item.price);

    const calories = document.createElement("span");
    calories.textContent = `${item.calories} calories`;

    const quantity = document.createElement("div");
    quantity.className = "addQuantContainer";

    const add = document.createElement("button");
    add.className = "addItem";
    add.textContent = "+";
    add.onclick = function () {
        addItem(this);
    };

    quantity.appendChild(add);
    meta.append(price, calories);
    info.append(heading, description, meta, quantity);
    article.append(remove, image, info);

    const addPosition = foodGrid.querySelector(".add-menu-item");
    foodGrid.insertBefore(article, addPosition);

    updateMenuQuantities();
}

function loadSavedMenuItems() {
    const menu = getMenuItems();
    const foodGrids = document.querySelectorAll(".food-grid");

    menu.forEach(item => {
        const foodGrid = foodGrids[item.category];

        if (foodGrid) {
            displaySingleMenuItem(item, foodGrid);
        }
    });
}


/* -------------------- PROFILE PICTURE -------------------- */

function setupProfilePicture() {
    const savedPicture = localStorage.getItem("profilePicture");
    const profile = document.getElementById("profile-picture");
    const navProfile = document.getElementById("nav-profile-picture");

    if (savedPicture) {
        if (profile) profile.src = savedPicture;
        if (navProfile) navProfile.src = savedPicture;
    }

    const upload = document.getElementById("profile-upload");

    if (upload) {
        upload.addEventListener("change", function () {
            const file = this.files[0];
            if (!file) return;

            if (!file.type.startsWith("image/")) {
                alert("Please choose an image file.");
                return;
            }

            const reader = new FileReader();

            reader.onload = function (event) {
                localStorage.setItem("profilePicture", event.target.result);
                if (profile) profile.src = event.target.result;
                if (navProfile) navProfile.src = event.target.result;
            };

            reader.readAsDataURL(file);
        });
    }
}

/* -------------------- CHECKOUT DISPLAY -------------------- */


function checkoutBoi() {
    const itemContainer = document.querySelector(".checkoutItems");
    const subtotalDisplay = document.querySelector(".checkoutSubtotal");
    document.querySelector(".checkoutTip").textContent = money(tipAmount);
    const taxDisplay = document.querySelector(".checkoutTax");

    if (!itemContainer || !subtotalDisplay || !tipDisplay || !taxDisplay) return;

    const cart = getCart();
    itemContainer.innerHTML = "";

    let subtotal = 0;

    if (cart.length === 0) {
        itemContainer.textContent = "Your cart is empty!";
    } else {
        cart.forEach(item => {
            const price = Number(item.price);
            const quantity = Number(item.quantity);
            const itemTotal = price * quantity;
            subtotal += itemTotal;

            const card = document.createElement("div");
            card.className = "checkout-item";

            if (item.image) {
                const image = document.createElement("img");
                image.src = item.image;
                image.alt = item.name;
                card.appendChild(image);
            }

            const info = document.createElement("div");
            info.className = "checkout-item-info";

            const name = document.createElement("h3");
            name.textContent = item.name;

            const unitPrice = document.createElement("p");
            unitPrice.textContent = `Price: ${money(price)}`;

            const quantityText = document.createElement("p");
            quantityText.textContent = `Quantity: ${quantity}`;

            const totalText = document.createElement("p");
            totalText.textContent = `Total: ${money(itemTotal)}`;

            info.append(name, unitPrice, quantityText, totalText);
            card.appendChild(info);
            itemContainer.appendChild(card);
        });
    }

    const tax = subtotal * 0.06;

    const selectedTip = document.querySelector('input[name="tip"]:checked');
    const tipPercent = selectedTip ? Number(selectedTip.value) : 0;

    const tip = subtotal * (tipPercent / 100);
    const total = subtotal + tax + tipAmount;

    subtotalDisplay.textContent = money(subtotal);
    taxDisplay.textContent = money(tax);
    tipDisplay.textContent = money(tip);

    document.querySelectorAll(".checkoutTotal").forEach(element => {
        element.textContent = money(total);
    });
}

// Update total whenever tip selection changes
document.querySelectorAll('input[name="tip"]').forEach(input => {
    input.addEventListener("change", checkoutBoi);
});


/* -------------------- DELIVERY INFORMATION -------------------- */

function updateDeliveryOption() {
    const option = document.getElementById("delivery-option");
    const waitTime = document.getElementById("wait-time");
    const deliveryFields = document.getElementById("delivery-fields");

    if (!option || !waitTime || !deliveryFields) return;

    if (option.value === "pickup") {
        waitTime.textContent = "Estimated Pickup Time: 30-45 minutes";
        deliveryFields.style.display = "none";
    } else {
        waitTime.textContent = "Estimated Delivery Time: 45-60 minutes";
        deliveryFields.style.display = "block";
    }
}

function validateDeliveryInfo() {
    const option = document.getElementById("delivery-option");
    if (!option || option.value === "pickup") return true;

    const name = document.getElementById("delivery-name").value.trim();
    const phone = document.getElementById("delivery-phone").value.trim();
    const address = document.getElementById("delivery-address").value.trim();
    const city = document.getElementById("delivery-city").value.trim();
    const zip = document.getElementById("delivery-zip").value.trim();

    if (!name || !phone || !address || !city || !zip) {
        alert("Please complete all required delivery information!");
        return false;
    }

    const phoneDigits = phone.replace(/\D/g, "");
    if (phoneDigits.length !== 10) {
        alert("Please enter a valid 10-digit phone number!");
        return false;
    }

    if (!/^\d{5}(-\d{4})?$/.test(zip)) {
        alert("Please enter a valid ZIP code!");
        return false;
    }

    return true;
}

/* -------------------- PAYMENT METHOD DISPLAY -------------------- */

function showPaymentFields() {
    const selected = document.querySelector(
        'input[name="payment-method"]:checked'
    );

    if (!selected) return;

    const cashFields = document.getElementById("cash-fields");
    const cardFields = document.getElementById("card-fields");
    const appleFields = document.getElementById("apple-fields");

    if (cashFields) cashFields.style.display = selected.value === "cash" ? "block" : "none";
    if (cardFields) cardFields.style.display = selected.value === "card" ? "block" : "none";
    if (appleFields) appleFields.style.display = selected.value === "apple" ? "block" : "none";
}

/* -------------------- CASH CALCULATOR -------------------- */

function getOrderTotal() {
    const totalElement = document.querySelector(".price-breakdown .checkoutTotal");
    if (!totalElement) return getCheckoutTotal();

    return Number(totalElement.textContent.replace("$", "").trim()) || 0;
}

function setCashAmount(amount) {
    const cashInput = document.getElementById("cash-amount");
    if (!cashInput) return;

    cashInput.value = amount;
    calculateChange();
}

function setCashExact() {
    const cashInput = document.getElementById("cash-amount");
    if (!cashInput) return;

    cashInput.value = getOrderTotal().toFixed(2);
    calculateChange();
}

function calculateChange() {
    const cashInput = document.getElementById("cash-amount");
    const changeDisplay = document.getElementById("cash-change");
    const errorDisplay = document.getElementById("cash-error");

    if (!cashInput || !changeDisplay || !errorDisplay) return;

    const total = getOrderTotal();
    const cash = Number(cashInput.value);

    if (cashInput.value.trim() === "") {
        changeDisplay.textContent = "$0.00";
        errorDisplay.textContent = "";
        return;
    }

    if (!Number.isFinite(cash) || cash < total) {
        changeDisplay.textContent = "$0.00";
        errorDisplay.textContent = `You need ${money(total - (Number.isFinite(cash) ? cash : 0))} more.`;
        return;
    }

    changeDisplay.textContent = money(cash - total);
    errorDisplay.textContent = "";
}

/* -------------------- ORDER CREATION / PAYMENT DEMO -------------------- */

function submitDemoOrder(paymentMethod) {
    const cart = getCart();

    if (cart.length === 0) {
        alert("Your cart is empty!");
        return;
    }

    if (!validateDeliveryInfo()) return;

    const orderType = document.getElementById("delivery-option").value || "pickup";
    const subtotal = cart.reduce(
        (sum, item) => sum + Number(item.price) * Number(item.quantity),
        0
    );
    const tax = subtotal * 0.06;
    const total = subtotal + tax + tipAmount;


    if (paymentMethod.toLowerCase() === "cash") {
        const cashInput = document.getElementById("cash-amount");
        const cash = Number(cashInput.value);

        if (!cashInput || cashInput.value.trim() === "" || !Number.isFinite(cash) || cash < total) {
            alert("Please enter enough cash to cover your order.");
            return;
        }

        if (!confirm(
            `Cash payment\n\nOrder total: ${money(total)}\nCash given: ${money(cash)}\nChange due: ${money(cash - total)}\n\nSubmit your demonstration order?`
        )) return;
    }

    if (paymentMethod.toLowerCase() === "card") {
        const cardName = document.getElementById("card-name").value.trim();
        const cardNumber = document.getElementById("card-number").value.trim();
        const expiry = document.getElementById("card-expiry").value.trim();
        const cvv = document.getElementById("card-cvv").value.trim();

        if (!cardName || !cardNumber || !expiry || !cvv) {
            alert("Please complete the demonstration card fields.");
            return;
        }

        if (!confirm(`Demonstration card order\n\nOrder total: ${money(total)}\n\nSubmit this order?`)) {
            return;
        }
    }

    const now = Date.now();

    const activeOrder = {
        orderNumber: "ORD-" + now.toString().slice(-8),
        startTime: now,
        duration: (orderType === "delivery" ? 55 : 40) * 60 * 1000,
        paymentMethod: paymentMethod,
        orderType: orderType,
        items: cart,
        subtotal: subtotal,
        tax: tax,
        tip: tipAmount,
        total: total
    };

    localStorage.setItem("activeOrder", JSON.stringify(activeOrder));
    localStorage.removeItem("cart");

    window.location.href = "receipt.html";
}

function applePayDemo() {
    const cart = getCart();

    if (cart.length === 0) {
        alert("Your cart is empty!");
        return;
    }

    if (!validateDeliveryInfo()) return;

    const total = getCheckoutTotal() + tipAmount;

    if (!confirm(
        `Apple Pay demonstration\n\nRestaurant order\nTotal: ${money(total)}\n\nConfirm this demonstration order?`
    )) return;

    submitDemoOrder("Apple Pay");
}

/* -------------------- RECEIPT DISPLAY -------------------- */

function displayReceipt() {
    const receipt = document.querySelector(".receipt");
    if (!receipt) return;

    let order;

    try {
        order = JSON.parse(localStorage.getItem("activeOrder"));
    } catch {
        order = null;
    }

    if (!order) {
        receipt.innerHTML = "<h2>No order found.</h2><p>Please return to the menu and place an order.</p>";
        return;
    }

    const setText = (id, value) => {
        const element = document.getElementById(id);
        if (element) element.textContent = value;
    };

    setText("receipt-order-number", order.orderNumber || "N/A");
    setText("receipt-date", new Date(order.startTime).toLocaleString());
    setText("receipt-type", (order.orderType || "pickup").toUpperCase());
    setText("receipt-payment", (order.paymentMethod || "N/A").toUpperCase());
    setText("receipt-subtotal", money(order.subtotal));
    setText("receipt-tax", money(order.tax));
    setText("receipt-total", money(order.total));

    const itemContainer = document.getElementById("receipt-items");
    if (!itemContainer) return;

    itemContainer.innerHTML = "";

    (order.items || []).forEach(item => {
        const row = document.createElement("div");
        row.className = "receipt-item";

        const name = document.createElement("span");
        name.textContent = `${item.name} x${item.quantity}`;

        const price = document.createElement("span");
        price.textContent = money(Number(item.price) * Number(item.quantity));

        row.append(name, price);
        itemContainer.appendChild(row);
    });
}

/* -------------------- ORDER PROGRESS TIMER -------------------- */

let orderTrackingInterval = null;

function startOrderTracking() {
    const progressBar = document.getElementById("order-progress");
    const stageDisplay = document.getElementById("order-stage");
    const percentDisplay = document.getElementById("progress-percent");
    const timeDisplay = document.getElementById("time-remaining");

    if (!progressBar || !stageDisplay || !percentDisplay || !timeDisplay) return;

    let order;

    try {
        order = JSON.parse(localStorage.getItem("activeOrder"));
    } catch {
        order = null;
    }

    if (!order || !order.startTime || !order.duration) {
        stageDisplay.textContent = "No active order found.";
        timeDisplay.textContent = "";
        return;
    }

    function updateProgress() {
        const elapsed = Date.now() - order.startTime;
        const progress = Math.min((elapsed / order.duration) * 100, 100);
        const remaining = Math.max(order.duration - elapsed, 0);

        const minutes = Math.floor(remaining / 60000);
        const seconds = Math.floor((remaining % 60000) / 1000);

        progressBar.style.width = `${progress}%`;
        percentDisplay.textContent = `${Math.floor(progress)}%`;

        if (progress < 25) {
            stageDisplay.textContent = "Order Received";
        } else if (progress < 75) {
            stageDisplay.textContent = "Preparing Your Food";
        } else if (progress < 100) {
            stageDisplay.textContent = "Almost Ready!";
        } else {
            stageDisplay.textContent = "Your Order Is Ready!";
        }

        timeDisplay.textContent = progress >= 100
            ? "Estimated time reached!"
            : `${minutes}m ${seconds}s remaining`;
    }

    if (orderTrackingInterval) clearInterval(orderTrackingInterval);

    updateProgress();
    orderTrackingInterval = setInterval(updateProgress, 1000);
}

/* -------------------- PAGE INITIALIZATION -------------------- */

document.addEventListener("DOMContentLoaded", function () {
    setupAccountForms();
    updateNavigation();
    setupProfilePicture();
    setupAccountInfo();

    cartBoi();
    checkoutBoi();
    updateMenuQuantities();

    updateDeliveryOption();
    showPaymentFields();

    if (document.querySelector(".receipt")) {
        displayReceipt();
        startOrderTracking();
    }
});

/* -------------------- INLINE HTML HANDLER EXPORTS -------------------- */
/* These make functions available to onclick/onchange attributes. */

window.addItem = addItem;
window.increaseItem = increaseItem;
window.subtractItem = subtractItem;
window.checkout = checkout;
window.cartBoi = cartBoi;
window.increaseCartItem = increaseCartItem;
window.decreaseCartItem = decreaseCartItem;
window.removeCartItem = removeCartItem;
window.clearCart = clearCart;
window.managerLogOut = managerLogOut;
window.loginDisplay = loginDisplay;
window.managerRemove = managerRemove;
window.removeThis = removeThis;
window.managerAdd = managerAdd;
window.closeAddForm = closeAddForm;
window.submitMenuItem = submitMenuItem;
window.updateDeliveryOption = updateDeliveryOption;
window.showPaymentFields = showPaymentFields;
window.setCashAmount = setCashAmount;
window.setCashExact = setCashExact;
window.calculateChange = calculateChange;
window.submitDemoOrder = submitDemoOrder;
window.applePayDemo = applePayDemo;


/* -------------------- ACCOUNT INFORMATION -------------------- */

function setupAccountInfo() {
    const usernameDisplay = document.getElementById("profile-username");
    const roleDisplay = document.getElementById("profile-role");

    if (!usernameDisplay || !roleDisplay) return;

    const username = sessionStorage.getItem("currentUsername");

    const managerLoggedIn =
        sessionStorage.getItem("managerLoggedIn") === "true";

    const customerLoggedIn =
        sessionStorage.getItem("customerLoggedIn") === "true";

    usernameDisplay.textContent = username || "Unknown User";

    if (managerLoggedIn) {
        roleDisplay.textContent = "Manager";
    } else if (customerLoggedIn) {
        roleDisplay.textContent = "Customer";
    } else {
        roleDisplay.textContent = "Not Logged In";
    }
}


let selectedTip = 0;
let tipAmount = 0;

function addTip(percentage, button) {
    selectedTip = percentage;

    const subtotal = getSubtotal();
    tipAmount = subtotal * percentage;

    document.querySelectorAll("#tip button").forEach(btn => {
        btn.classList.remove("active");
    });

    if (button) {
        button.classList.add("active");
    }

    document.getElementById("custom-tip").value = "";

    updateCheckoutTotal();
}

function customTip() {
    const customValue = Number(
        document.getElementById("custom-tip").value
    );

    tipAmount = Math.max(0, customValue || 0);
    selectedTip = 0;

    document.querySelectorAll("#tip button").forEach(button => {
        button.classList.remove("active");
    });

    updateCheckoutTotal();
}

function getSubtotal() {
    return getCartSubtotal();
}

function updateCheckoutTotal() {
    const subtotal = getSubtotal();
    const tax = subtotal * 0.06;
    const total = subtotal + tax + tipAmount;

    document.querySelector(".checkoutSubtotal").textContent = money(subtotal);
    document.querySelector(".checkoutTax").textContent = money(tax);
    document.querySelector(".checkoutTip").textContent = money(tipAmount);

    document.querySelectorAll(".checkoutTotal").forEach(element => {
        element.textContent = money(total);
    });

    if (document.getElementById("cash-amount")) {
        calculateChange();
    }
}



// Get subtotal from checkout display
function getSubtotal() {
    const subtotalText = document.querySelector(".checkoutSubtotal").textContent;

    return parseFloat(subtotalText.replace("$", "")) || 0;
}


// Update all displayed totals
function updateCheckoutTotal() {
    const subtotal = getSubtotal();

    const taxText = document.querySelector(".checkoutTax").textContent;
    const tax = parseFloat(taxText.replace("$", "")) || 0;

    const total = subtotal + tax + tipAmount;

    document.querySelectorAll(".checkoutTotal").forEach(element => {
        element.textContent = "$" + total.toFixed(2);
    });

    // Update cash change if the cash field exists
    if (document.getElementById("cash-amount")) {
        calculateChange();
    }
}