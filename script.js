let usernames = JSON.parse(localStorage.getItem("usernames")) || [];
let passwords = JSON.parse(localStorage.getItem("passwords")) || [];

let manager = {
    username: "BigBoy67",
    badge: "00000001",
    password:"TheMan67!"
}

function startOrderTracking() {
    const progressBar = document.getElementById("order-progress");
    const stageDisplay = document.getElementById("order-stage");
    const percentDisplay = document.getElementById("progress-percent");
    const timeDisplay = document.getElementById("time-remaining");

    if (!progressBar || !stageDisplay || !percentDisplay || !timeDisplay) {
        return;
    }

    const order = JSON.parse(localStorage.getItem("activeOrder"));

    if (!order) {
        stageDisplay.textContent = "No active order found.";
        timeDisplay.textContent = "";
        return;
    }

    function updateProgress() {
        const elapsed = Date.now() - order.startTime;
        const duration = order.duration;

        let progress = Math.min((elapsed / duration) * 100, 100);

        let remaining = Math.max(duration - elapsed, 0);

        let minutes = Math.floor(remaining / 60000);
        let seconds = Math.floor((remaining % 60000) / 1000);

        progressBar.style.width = progress + "%";
        percentDisplay.textContent = Math.floor(progress) + "%";

        timeDisplay.textContent =
            `${minutes}m ${seconds}s remaining`;

        if (progress < 25) {
            stageDisplay.textContent = "Order Received";
        } 
        else if (progress < 75) {
            stageDisplay.textContent = "Preparing Your Food";
        } 
        else if (progress < 100) {
            stageDisplay.textContent = "Almost Ready!";
        } 
        else {
            stageDisplay.textContent = "Your Order Is Ready!";
            timeDisplay.textContent = "Ready for pickup!";
        }
    }

    updateProgress();

    setInterval(updateProgress, 1000);
}

let signupForm = document.getElementById("signup-form");

if (signupForm) {
    signupForm.addEventListener("submit", function(event) {
        event.preventDefault();

        let username = document.getElementById("signup-username").value;
        let password = document.getElementById("signup-password").value;

        for (let i = 0; i < usernames.length; i++) {
            if (usernames[i] === username) {
                alert("Username already exists!");
                return;
            }
        }

        usernames.push(username);
        passwords.push(password);

        localStorage.setItem("usernames", JSON.stringify(usernames));
        localStorage.setItem("passwords", JSON.stringify(passwords));

        alert("Account created successfully!");
        signupForm.reset();
    });
}

let loginForm = document.getElementById("customer-login");

if (loginForm) {
    loginForm.addEventListener("submit", function(event) {
        event.preventDefault();

        let username = document.getElementById("login-username").value;
        let password = document.getElementById("login-password").value;

        for (let i = 0; i < usernames.length; i++) {
            if (usernames[i] === username && passwords[i] === password) {
                alert("Successfully logged in!");
                sessionStorage.setItem("customerLoggedIn", "true");
                window.location.href = "index.html"
                return;
            }
        }

        alert("Invalid username or password!");
    });
}

let managerLoginForm = document.getElementById("manager-login");

if (managerLoginForm) {
    managerLoginForm.addEventListener("submit", function(event) {
        event.preventDefault();

        let username = document.getElementById("manager-login-username").value;
        let password = document.getElementById("manager-login-password").value;
        let badge = document.getElementById("manager-login-badge").value;

        
        if (username === manager.username && password === manager.password && badge === manager.badge) {
             alert("Successfully logged in!");
             sessionStorage.setItem("managerLoggedIn", "true");
             window.location.href = "index.html"
            return;
        }
        else if(username !== manager.username){
            alert("Incorrect Username!")
        }
        else if(password !== manager.password){
            alert("Incorrect password")
        }
        else if(badge !== manager.badge){
            alert("Incorrect Badge Number!")
        }
        

        
    });
}

function managerLogOut(){
    sessionStorage.removeItem("managerLoggedIn");
    sessionStorage.removeItem("customerLoggedIn");

    alert("Successfully logged out!");

    window.location.href = "index.html";
}
function loginDisplay(type) {
    let customerLogin = document.getElementById("customer-login");
    let managerLogin = document.getElementById("manager-login");

    if (!customerLogin || !managerLogin) {
        console.log("Login elements are missing on this page.");
        return;
    }

    customerLogin.style.display = type === "customer" ? "block" : "none";
    managerLogin.style.display = type === "manager" ? "block" : "none";
}

let addedItem = [

]


/* ADD ITEM */

function addItem(button) {
    let menuItem = button.closest(".menu-item");

    changeQuantity(menuItem, 1);
}


/* INCREASE QUANTITY */

function increaseItem(button) {
    let menuItem = button.closest(".menu-item");

    let name = menuItem.querySelector("h3").textContent.trim();

    let cart = JSON.parse(localStorage.getItem("cart")) || [];

    let existingItem = cart.find(item => item.name === name);

    let quantity = existingItem ? existingItem.quantity : 0;

    changeQuantity(menuItem, quantity + 1);
}


/* DECREASE QUANTITY */

function subtractItem(button) {
    let menuItem = button.closest(".menu-item");

    let name = menuItem.querySelector("h3").textContent.trim();

    let cart = JSON.parse(localStorage.getItem("cart")) || [];

    let existingItem = cart.find(item => item.name === name);

    if (!existingItem) return;

    changeQuantity(menuItem, existingItem.quantity - 1);
}


/* UPDATE CART STORAGE */

function changeQuantity(menuItem, newQuantity) {
    let name = menuItem.querySelector("h3").textContent.trim();

    let price = parseFloat(
        menuItem.querySelector(".item-meta span").textContent.replace("$", "")
    );

    let image = menuItem.querySelector("img")?.src || "";

    let cart = JSON.parse(localStorage.getItem("cart")) || [];
    let existingItem = cart.find(item => item.name === name);

    if (newQuantity <= 0) {
        cart = cart.filter(item => item.name !== name);
    }
    else if (existingItem) {
        existingItem.quantity = newQuantity;
        existingItem.image = image;
    }
    else {
        cart.push({
            name: name,
            price: price,
            quantity: newQuantity,
            image: image
        });
    }

    localStorage.setItem("cart", JSON.stringify(cart));
    updateMenuQuantities();
}
function checkout() {

    let cart = JSON.parse(localStorage.getItem("cart")) || [];

    if (sessionStorage.getItem("customerLoggedIn") !== "true") {

        alert("Please log in before checking out!");
        window.location.href = "login.html";
        return;

    }

    if (cart.length === 0) {

        let uhOh = confirm("Uh Oh! There's nothing in your cart. Would you like to add some items?");

        if (uhOh) {
            window.location.href = "index.html";
        }

        return;
    }

    window.location.href = "checkout.html";
}

/* UPDATE MENU BUTTONS */

function updateMenuQuantities() {
    let cart = JSON.parse(localStorage.getItem("cart")) || [];

    document.querySelectorAll(".menu_items").forEach(menuItem => {

        let name = menuItem.querySelector("h3").textContent.trim();

        let item = cart.find(item => item.name === name);

        let container = menuItem.querySelector(".addQuantContainer");

        if (!container) return;

        if (item && item.quantity > 0) {

            container.innerHTML = `
                <button class="subtractItem"
                    onclick="subtractItem(this)">−</button>

                <div class="quantity">${item.quantity}</div>

                <button class="addItem"
                    onclick="increaseItem(this)">+</button>
            `;

        } else {

            container.innerHTML = `
                <button class="addItem"
                    onclick="addItem(this)">+</button>
            `;

        }

    });
}
function managerRemove(){
    console.log("Ive Been touched ")
    let buttons = document.querySelectorAll(".removeThis");
    buttons.forEach(button => {
        console.log("happening")
        if (button.style.display === "none" || button.style.display === "") {

            button.style.display = "block";
            console.log("Displaying");

        } else {

            button.style.display = "none";
            console.log("No Display");

        }

    });
}

function removeThis(button){
    let menuItem = button.closest(".menu-item");
    let answer = confirm("Are you sure you want to remove this Item?");
    if(answer){
        menuItem.remove();
    }
}
/* REMOVE ITEM FROM CART PAGE */


/* CART PAGE QUANTITY CONTROLS */

function increaseCartItem(itemName) {
    let cart = JSON.parse(localStorage.getItem("cart")) || [];
    let item = cart.find(item => item.name === itemName);

    if (item) {
        item.quantity++;
    }

    localStorage.setItem("cart", JSON.stringify(cart));
    cartBoi();
}

function decreaseCartItem(itemName) {
    let cart = JSON.parse(localStorage.getItem("cart")) || [];
    let item = cart.find(item => item.name === itemName);

    if (item) {
        item.quantity--;

        if (item.quantity <= 0) {
            cart = cart.filter(cartItem => cartItem.name !== itemName);
        }
    }

    localStorage.setItem("cart", JSON.stringify(cart));
    cartBoi();
}

/* REMOVE ITEM COMPLETELY */

function removeCartItem(itemName) {
    let cart = JSON.parse(localStorage.getItem("cart")) || [];

    cart = cart.filter(item => item.name !== itemName);

    localStorage.setItem("cart", JSON.stringify(cart));
    cartBoi();
}

/* DISPLAY CART */

function cartBoi() {
    let cart = JSON.parse(localStorage.getItem("cart")) || [];

    let itemCont = document.querySelector(".cartContainer");
    let subTotal = document.querySelector(".subtotal");

    if (!itemCont || !subTotal) return;

    itemCont.innerHTML = "";

    let total = 0;

    cart.forEach(item => {
        let newItemAdded = document.createElement("div");
        newItemAdded.classList.add("cart-item");

        let imageContainer = document.createElement("div");
        imageContainer.classList.add("cart-image");

        if (item.image) {
            let image = document.createElement("img");
            image.src = item.image;
            image.alt = item.name;
            imageContainer.appendChild(image);
        } else {
            imageContainer.textContent = "No Image";
        }

        let itemInfo = document.createElement("div");
        itemInfo.classList.add("cart-item-info");

        let itemName = document.createElement("h3");
        itemName.textContent = item.name;

        let itemPrice = document.createElement("p");
        let itemTotal = item.price * item.quantity;
        itemPrice.textContent = `$${itemTotal.toFixed(2)}`;

        itemInfo.appendChild(itemName);
        itemInfo.appendChild(itemPrice);

        let controls = document.createElement("div");
        controls.classList.add("cart-controls");

        let subtractButton = document.createElement("button");
        subtractButton.textContent = "−";
        subtractButton.classList.add("cart-quantity-button");
        subtractButton.onclick = () => decreaseCartItem(item.name);

        let quantity = document.createElement("span");
        quantity.textContent = item.quantity;
        quantity.classList.add("cart-quantity");

        let addButton = document.createElement("button");
        addButton.textContent = "+";
        addButton.classList.add("cart-quantity-button");
        addButton.onclick = () => increaseCartItem(item.name);

        let removeButton = document.createElement("button");
        removeButton.textContent = "Remove";
        removeButton.classList.add("cart-remove-button");
        removeButton.onclick = () => removeCartItem(item.name);

        controls.appendChild(subtractButton);
        controls.appendChild(quantity);
        controls.appendChild(addButton);

        newItemAdded.appendChild(imageContainer);
        newItemAdded.appendChild(itemInfo);
        newItemAdded.appendChild(controls);
        newItemAdded.appendChild(removeButton);

        itemCont.appendChild(newItemAdded);

        total += item.price * item.quantity;
    });

    subTotal.textContent = `$${total.toFixed(2)}`;
}


function clearCart() {

    let answer = confirm("Are you sure you want to clear your cart?");

    if (answer) {

        console.log("Cart cleared");

        localStorage.removeItem("cart");

        cartBoi();

    } 
    else {

        console.log("Cart Not Cleared");

    }

}
let johnson = document.getElementsByClassName("active")
document.addEventListener("DOMContentLoaded", function() {
    
    cartBoi();

});

let selectedFoodGrid = null;

function managerAdd(button) {

    selectedFoodGrid = button.closest(".food-grid");

    document.getElementById("add-item-form").style.display = "flex";
}

function closeAddForm() {
    document.getElementById("add-item-form").style.display = "none";
    selectedFoodGrid = null;
}

function submitMenuItem() {

    if (!selectedFoodGrid) {
        alert("Please select a food category!");
        return;
    }

    let name = document.getElementById("item-name").value.trim();
    let description = document.getElementById("item-description").value.trim();
    let price = document.getElementById("item-price").value;
    let calories = document.getElementById("item-calories").value;
    let imageFile = document.getElementById("item-image").files[0];

    if (!name || !description || !price || !calories || !imageFile) {
        alert("Please fill out all fields!");
        return;
    }

    let reader = new FileReader();

    reader.onload = function(e) {

        let newItem = document.createElement("article");
        newItem.className = "menu-item menu_items";

        let removeButton = document.createElement("button");
        removeButton.className = "removeThis";
        removeButton.textContent = "X";
        removeButton.onclick = function() {
            removeThis(this);
        };

        let image = document.createElement("img");
        image.src = e.target.result;
        image.alt = name;

        let info = document.createElement("div");
        info.className = "item-info";

        let heading = document.createElement("h3");
        heading.textContent = name;

        let descriptionText = document.createElement("p");
        descriptionText.textContent = description;

        let meta = document.createElement("div");
        meta.className = "item-meta";

        let priceText = document.createElement("span");
        priceText.textContent = `$${Number(price).toFixed(2)}`;

        let caloriesText = document.createElement("span");
        caloriesText.textContent = `${calories} calories`;

        let quantity = document.createElement("div");
        quantity.className = "addQuantContainer";

        let addButton = document.createElement("button");
        addButton.className = "addItem";
        addButton.textContent = "+";
        addButton.onclick = function() {
            addItem(this);
        };

        quantity.appendChild(addButton);

        meta.append(priceText, caloriesText);
        info.append(heading, descriptionText, meta, quantity);
        newItem.append(removeButton, image, info);

        let addButtonPosition = selectedFoodGrid.querySelector(".add-menu-item");

        selectedFoodGrid.insertBefore(newItem, addButtonPosition);

        document.getElementById("add-item-form").querySelectorAll("input, textarea").forEach(field => {
            field.value = "";
        });

        closeAddForm();
    };

    reader.readAsDataURL(imageFile);
}

document.addEventListener("DOMContentLoaded", function() {

    // Load saved picture into both locations
    let savedPicture = localStorage.getItem("profilePicture");

    if (savedPicture) {
        let profile = document.getElementById("profile-picture");
        let navProfile = document.getElementById("nav-profile-picture");

        if (profile) profile.src = savedPicture;
        if (navProfile) navProfile.src = savedPicture;
    }

    // Handle profile picture upload
    let upload = document.getElementById("profile-upload");

    if (upload) {
        upload.addEventListener("change", function() {
            let file = this.files[0];

            if (!file) return;

            let reader = new FileReader();

            reader.onload = function(e) {
                localStorage.setItem("profilePicture", e.target.result);

                let profile = document.getElementById("profile-picture");
                let navProfile = document.getElementById("nav-profile-picture");

                if (profile) profile.src = e.target.result;
                if (navProfile) navProfile.src = e.target.result;
            };

            reader.readAsDataURL(file);
        });
    }
});


/* ==================================
   CHECKOUT DISPLAY
================================== */

function checkoutBoi() {

    let cart = JSON.parse(localStorage.getItem("cart")) || [];

    console.log("Checkout cart:", cart);

    let itemContainer = document.querySelector(".checkoutItems");
    let subtotalDisplay = document.querySelector(".checkoutSubtotal");
    let taxDisplay = document.querySelector(".checkoutTax");

    if (!itemContainer || !subtotalDisplay || !taxDisplay) {
        console.error("Checkout HTML elements are missing!");
        return;
    }

    itemContainer.innerHTML = "";

    let subtotal = 0;

    // EMPTY CART
    if (cart.length === 0) {

        itemContainer.innerHTML = "<p>Your cart is empty!</p>";

        subtotalDisplay.textContent = "$0.00";
        taxDisplay.textContent = "$0.00";

        document.querySelectorAll(".checkoutTotal").forEach(element => {
            element.textContent = "$0.00";
        });

        return;
    }

    // DISPLAY CART ITEMS
    cart.forEach(item => {

        let price = Number(item.price);
        let quantity = Number(item.quantity);
        let itemTotal = price * quantity;

        subtotal += itemTotal;

        let card = document.createElement("div");
        card.className = "checkout-item";

        if (item.image) {

            let image = document.createElement("img");

            image.src = item.image;
            image.alt = item.name;

            card.appendChild(image);
        }

        let info = document.createElement("div");
        info.className = "checkout-item-info";

        let name = document.createElement("h3");
        name.textContent = item.name;

        let priceText = document.createElement("p");
        priceText.textContent = `Price: $${price.toFixed(2)}`;

        let quantityText = document.createElement("p");
        quantityText.textContent = `Quantity: ${quantity}`;

        let totalText = document.createElement("p");
        totalText.textContent = `Total: $${itemTotal.toFixed(2)}`;

        info.append(name, priceText, quantityText, totalText);

        card.appendChild(info);
        itemContainer.appendChild(card);

    });

    // CALCULATE TAX AND TOTAL

    let tax = subtotal * 0.06;
    let finalTotal = subtotal + tax;
    localStorage.setItem("checkoutBoi", finalTotal);

    // UPDATE PRICE BREAKDOWN

    subtotalDisplay.textContent = `$${subtotal.toFixed(2)}`;
    taxDisplay.textContent = `$${tax.toFixed(2)}`;

    // UPDATE BOTH TOTAL DISPLAYS

    document.querySelectorAll(".checkoutTotal").forEach(element => {
        element.textContent = `$${finalTotal.toFixed(2)}`;
    });

}


function updateDeliveryOption() {

    const option = document.getElementById("delivery-option");
    const waitTime = document.getElementById("wait-time");
    const deliveryFields = document.getElementById("delivery-fields");

    if (!option || !waitTime || !deliveryFields) {
        console.error("Delivery elements could not be found!");
        return;
    }

    if (option.value === "pickup") {

        waitTime.textContent = "Estimated Pickup Time: 30-45 minutes";

        deliveryFields.style.display = "none";

    } else if (option.value === "delivery") {

        waitTime.textContent = "Estimated Delivery Time: 45-60 minutes";

        deliveryFields.style.display = "block";

    }

}
function validateDeliveryInfo() {

    let option = document.getElementById("delivery-option");

    // No delivery information needed for pickup
    if (option.value === "pickup") {
        return true;
    }

    let name = document.getElementById("delivery-name").value.trim();
    let phone = document.getElementById("delivery-phone").value.trim();
    let address = document.getElementById("delivery-address").value.trim();
    let city = document.getElementById("delivery-city").value.trim();
    let zip = document.getElementById("delivery-zip").value.trim();

    if (!name || !phone || !address || !city || !zip) {

        alert("Please complete all required delivery information!");

        return false;
    }

    // Basic phone validation
    let phoneDigits = phone.replace(/\D/g, "");

    if (phoneDigits.length !== 10) {
        alert("Please enter a valid 10-digit phone number!");
        return false;
    }

    // Basic US ZIP validation
    if (!/^\d{5}(-\d{4})?$/.test(zip)) {
        alert("Please enter a valid ZIP code!");
        return false;
    }

    return true;
}


/* ==================================
   PAYMENT METHOD SELECTION
================================== */

function showPaymentFields() {
    const selected = document.querySelector(
        'input[name="payment-method"]:checked'
    );

    if (!selected) return;

    document.getElementById("cash-fields").style.display =
        selected.value === "cash" ? "block" : "none";

    document.getElementById("card-fields").style.display =
        selected.value === "card" ? "block" : "none";

    document.getElementById("apple-fields").style.display =
        selected.value === "apple" ? "block" : "none";
}
/* ==================================
   CASH PAYMENT
================================== */

// Set a preset cash amount

function getOrderTotal() {
    const totalElement = document.querySelector(
        ".price-breakdown .checkoutTotal"
    );

    if (!totalElement) return 0;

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

    const cash = Number(cashInput.value);
    const total = getOrderTotal();

    if (cashInput.value.trim() === "") {
        changeDisplay.textContent = "$0.00";
        errorDisplay.textContent = "";
        return;
    }

    if (cash < total) {
        changeDisplay.textContent = "$0.00";
        errorDisplay.textContent =
            `You need $${(total - cash).toFixed(2)} more.`;
        return;
    }

    changeDisplay.textContent = `$${(cash - total).toFixed(2)}`;
    errorDisplay.textContent = "";
}


// Calculate customer change



/* ==================================
   CASH PAYMENT FUNCTIONS
================================== */

// Set preset cash amount
function setCashAmount(amount) {

    let cashInput = document.getElementById("cash-amount");

    if (!cashInput) return;

    cashInput.value = amount;

    calculateChange();
}


// Set exact cash amount
function setCashExact() {

    let totalElement = document.querySelector(".checkoutTotal");

    if (!totalElement) return;

    let total = Number(
        totalElement.textContent.replace("$", "")
    );

    document.getElementById("cash-amount").value = total.toFixed(2);

    calculateChange();
}






/* ==================================
   PAYMENT PROCESSING
================================== */

function processPayment() {

    let cart = JSON.parse(localStorage.getItem("cart")) || [];

    if (cart.length === 0) {
        alert("Your cart is empty!");
        return;
    }
    if (!validateDeliveryInfo()) {
        return;
    }

    let selected = document.querySelector(
        'input[name="payment-method"]:checked'
    );

    if (!selected) {
        alert("Please select a payment method!");
        return;
    }

    let paymentMethod = selected.value;

    let total = Number(
        document.querySelector(".checkoutTotal")
            .textContent.replace("$", "")
    );

    // CASH PAYMENT

    if (paymentMethod === "cash") {

        let cashInput = document.getElementById("cash-amount");

        if (!cashInput || cashInput.value === "") {
            alert("Please enter your cash amount!");
            return;
        }

        let cash = Number(cashInput.value);

        if (!Number.isFinite(cash) || cash < total) {
            alert("You haven't entered enough cash!");
            return;
        }

        let change = cash - total;

        let confirmation = confirm(
            `CASH PAYMENT\n\n` +
            `Order Total: $${total.toFixed(2)}\n` +
            `Cash Given: $${cash.toFixed(2)}\n` +
            `Change Due: $${change.toFixed(2)}\n\n` +
            `Submit your order?`
        );

        if (!confirmation) return;

        submitDemoOrder("Cash");

        return;
    }


    // CREDIT / DEBIT PAYMENT

    if (paymentMethod === "card") {

        let cardName = document.getElementById("card-name").value.trim();
        let cardNumber = document.getElementById("card-number").value.trim();
        let expiry = document.getElementById("card-expiry").value.trim();
        let cvv = document.getElementById("card-cvv").value.trim();

        if (!cardName || !cardNumber || !expiry || !cvv) {
            alert("Please complete the demonstration card fields!");
            return;
        }

        let confirmation = confirm(
            `CARD PAYMENT\n\n` +
            `Order Total: $${total.toFixed(2)}\n\n` +
            `Submit your demonstration order?`
        );

        if (!confirmation) return;

        submitDemoOrder("Credit/Debit");

        return;
    }


    // APPLE PAY

    if (paymentMethod === "apple") {

        applePayDemo();

        return;
    }

}


/* ==================================
   APPLE PAY DEMONSTRATION
================================== */

function applePayDemo() {

    let cart = JSON.parse(localStorage.getItem("cart")) || [];

    if (cart.length === 0) {
        alert("Your cart is empty!");
        return;
    }
    if (!validateDeliveryInfo()) {
        return;
    }

    let total = document.querySelector(".checkoutTotal").textContent;

    let confirmation = confirm(
        `APPLE PAY\n\n` +
        `Restaurant Order\n` +
        `Total: ${total}\n\n` +
        `Confirm this demonstration payment?`
    );

    if (!confirmation) return;

    submitDemoOrder("Apple Pay");

}


/* ==================================
   SUBMIT ORDER
================================== */


function submitDemoOrder(paymentMethod) {
    const deliveryOption = document.getElementById("delivery-option");
    const orderType = deliveryOption ? deliveryOption.value : "pickup";

    const cart = JSON.parse(localStorage.getItem("cart")) || [];

    if (cart.length === 0) {
        alert("Your cart is empty!");
        return;
    }

    const subtotal = cart.reduce(
        (sum, item) => sum + Number(item.price) * Number(item.quantity),
        0
    );

    const tax = subtotal * 0.06;

    const activeOrder = {
        orderNumber: "ORD-" + Date.now().toString().slice(-8),
        startTime: Date.now(),
        duration: (orderType === "delivery" ? 55 : 40) * 60 * 1000,
        paymentMethod: paymentMethod,
        orderType: orderType,
        items: cart,
        subtotal: subtotal,
        tax: tax,
        total: subtotal + tax
    };

    localStorage.setItem("activeOrder", JSON.stringify(activeOrder));
    localStorage.removeItem("cart");

    window.location.href = "receipt.html";
}

function displayReceipt() {
    const order = JSON.parse(localStorage.getItem("activeOrder"));

    if (!order) {
        document.querySelector(".receipt").innerHTML =
            "<h2>No order found.</h2>";
        return;
    }

    document.getElementById("receipt-order-number").textContent =
        order.orderNumber;

    document.getElementById("receipt-date").textContent =
        new Date(order.startTime).toLocaleString();

    document.getElementById("receipt-type").textContent =
        order.orderType.toUpperCase();

    document.getElementById("receipt-payment").textContent =
        order.paymentMethod.toUpperCase();

    document.getElementById("receipt-subtotal").textContent =
        "$" + order.subtotal.toFixed(2);

    document.getElementById("receipt-tax").textContent =
        "$" + order.tax.toFixed(2);

    document.getElementById("receipt-total").textContent =
        "$" + order.total.toFixed(2);

    const itemContainer = document.getElementById("receipt-items");

    itemContainer.innerHTML = "";

    order.items.forEach(item => {
        const itemRow = document.createElement("div");
        itemRow.className = "receipt-item";

        const name = document.createElement("span");
        name.textContent = `${item.name} x${item.quantity}`;

        const price = document.createElement("span");
        price.textContent =
            "$" + (Number(item.price) * Number(item.quantity)).toFixed(2);

        itemRow.append(name, price);
        itemContainer.appendChild(itemRow);
    });
}

function startOrderTracking() {
    const progressBar = document.getElementById("order-progress");
    const stageDisplay = document.getElementById("order-stage");
    const percentDisplay = document.getElementById("progress-percent");
    const timeDisplay = document.getElementById("time-remaining");

    if (!progressBar || !stageDisplay || !percentDisplay || !timeDisplay) {
        return;
    }

    const order = JSON.parse(localStorage.getItem("activeOrder"));

    if (!order) {
        stageDisplay.textContent = "No active order found.";
        timeDisplay.textContent = "";
        return;
    }

    function updateProgress() {
        const elapsed = Date.now() - order.startTime;
        const progress = Math.min(
            (elapsed / order.duration) * 100, 100
        );

        const remaining = Math.max(order.duration - elapsed, 0);

        const minutes = Math.floor(remaining / 60000);
        const seconds = Math.floor((remaining % 60000) / 1000);

        progressBar.style.width = progress + "%";
        percentDisplay.textContent = Math.floor(progress) + "%";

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
            ? "Ready for pickup!"
            : `${minutes}m ${seconds}s remaining`;
    }

        
    updateProgress();

    
    setInterval(updateProgress, 1000);
}
/* DEMONSTRATION ORDER SUBMISSION */

document.addEventListener("DOMContentLoaded", function() {

    let paymentForm = document.getElementById("payment-form");

    if (!paymentForm) return;

    paymentForm.addEventListener("submit", function(event) {

        event.preventDefault();

        let cart = JSON.parse(localStorage.getItem("cart")) || [];

        if (cart.length === 0) {
            alert("Your cart is empty!");
            return;
        }

        let deliveryOption = document.getElementById("delivery-option").value;

        let total = document.querySelector(".checkoutTotal").textContent;

        let confirmation = confirm(
            `Order Type: ${deliveryOption.toUpperCase()}\n` +
            `Total: ${total}\n\n` +
            `Submit your demonstration order?`
        );

        if (!confirmation) return;

        alert("Your demonstration order was submitted!");

        localStorage.removeItem("cart");

        window.location.href = "index.html";

    });

});

document.addEventListener("DOMContentLoaded", function() {

    checkoutBoi();

    updateDeliveryOption();
    

});

document.addEventListener("DOMContentLoaded", function () {

    // Only run these functions on the receipt page
    if (document.querySelector(".receipt")) {
        displayReceipt();
        startOrderTracking();
    }

});

let name = document.getElementById("profile-role")
document.addEventListener("DOMContentLoaded", function() {



    let managerLoggedIn = sessionStorage.getItem("managerLoggedIn");
    let customerLoggedIn = sessionStorage.getItem("customerLoggedIn");
    
    let account = document.querySelector(".account");
    let login = document.querySelector(".login");

    if (!account || !login) {
        console.log("Account navigation elements are missing.");
        return;
    }
    if (managerLoggedIn === "true") {
        
        account.style.display = "block";
        login.style.display = "none";

        document.querySelectorAll(".add-menu-item").forEach(button => {
            button.style.display = "block";
        });
        document.querySelectorAll(".remove-menu-item").forEach(button => {
            button.style.display = "block";
        });

    }

    else if (customerLoggedIn === "true") {
        
        account.style.display = "block";
        login.style.display = "none";

    }

    else {

        account.style.display = "none";
        login.style.display = "block";

    }

    loginDisplay("customer");
    checkoutBoi();
});

document.addEventListener("DOMContentLoaded", function () {
    startOrderTracking();
});

window.calculateChange = function () {

    const cashInput = document.getElementById("cash-amount");
    const changeDisplay = document.getElementById("cash-change");
    const errorDisplay = document.getElementById("cash-error");
    const totalElement = document.querySelector(
        ".price-breakdown .checkoutTotal"
    );

    if (!cashInput || !changeDisplay || !errorDisplay || !totalElement) {
        console.error("Missing checkout elements!");
        return;
    }

    const cash = Number(cashInput.value);
    const total = Number(
        totalElement.textContent.replace("$", "").trim()
    );

    console.log("Cash entered:", cash);
    console.log("Order total:", total);

    if (cashInput.value === "") {
        changeDisplay.textContent = "$0.00";
        errorDisplay.textContent = "";
        return;
    }

    if (cash < total) {
        changeDisplay.textContent = "$0.00";
        errorDisplay.textContent =
            `You need $${(total - cash).toFixed(2)} more.`;
        return;
    }

    errorDisplay.textContent = "";
    changeDisplay.textContent = `$${(cash - total).toFixed(2)}`;

};

function updateTotalWithTip() {
    let total = Number(localStorage.getItem("checkoutBoi")) || 0;
    let tip = Number(localStorage.getItem("tip")) || 0;
    let updatedTotal = total + tip;
    localStorage.setItem("updatedTotal", updatedTotal);
    document.querySelectorAll(".checkoutTotal").forEach(element => {
        element.textContent = `$${updatedTotal.toFixed(2)}`;
    });
}


function addTip(percent){
    let total = Number(localStorage.getItem("checkoutBoi")) || 0;
    let tip = total * percent;
    localStorage.setItem("tip", tip);
    updateTotalWithTip();
}

function customTip(userInput) {
    let customTipInput = document.getElementById("custom-tip");
    let total = Number(localStorage.getItem("checkoutBoi")) || 0;
    let tip = Number(customTipInput.value) || 0;
    localStorage.setItem("tip", tip);
    if(tip < 0){
        alert("Tip cannot be negative!");
        return;
    }
    updateTotalWithTip();
}

