
"use strict";

// =====================================
// MY E-COMMERCE PRODUCT
// =====================================

const WHATSAPP_NUMBER = "251940616683";
const STORAGE_KEY = "myStoreExtraProducts";

let products = [];
let cart = [];
let selectedCategory = "All";

const $ = id => document.getElementById(id);

function money(value) {
  return Number(value).toLocaleString("en-US") + " ETB";
}

function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[char]);
}

function safeImage(url) {
  try {
    const parsed = new URL(url);
    return ["https:", "http:"].includes(parsed.protocol)
      ? parsed.href
      : "";
  } catch {
    return "";
  }
}

// =====================================
// LOAD PRODUCTS FROM products.json
// =====================================

async function loadProducts() {
  $("loading").textContent = "Loading products...";

  try {
    const response = await fetch("./products.json");

    if (!response.ok) {
      throw new Error("Could not load products.json");
    }

    const originalProducts = await response.json();

    if (!Array.isArray(originalProducts)) {
      throw new Error("products.json must contain a product array");
    }

    const extraProducts = JSON.parse(
      localStorage.getItem(STORAGE_KEY) || "[]"
    );

    products = [...originalProducts, ...extraProducts];

    $("loading").textContent = "";
    displayCategories();
    displayProducts();
    displayAdminProducts();

  } catch (error) {
    console.error(error);
    $("loading").textContent =
      "Products could not load. Check products.json.";
  }
}

// =====================================
// DISPLAY PRODUCTS
// =====================================

function displayProducts() {
  const searchText = $("search").value.toLowerCase().trim();

  const filtered = products.filter(product => {
    const categoryMatch =
      selectedCategory === "All" ||
      product.category === selectedCategory;

    const searchMatch = [
      product.name,
      product.category,
      product.description
    ].some(value =>
      String(value || "").toLowerCase().includes(searchText)
    );

    return categoryMatch && searchMatch;
  });

  if (!filtered.length) {
    $("product-list").innerHTML =
      "<p>No products found. Try another search.</p>";
    return;
  }

  $("product-list").innerHTML = filtered.map(product => {
    const image = safeImage(product.image);

    return `
      <article class="product-card">
        <img
          src="${escapeHTML(image)}"
          alt="${escapeHTML(product.name)}"
          onerror="this.onerror=null;this.src='https://placehold.co/600x400?text=Product'"
        >
        <div class="product-info">
          <h3>${escapeHTML(product.name)}</h3>
          <p>${escapeHTML(product.description)}</p>
          <p class="product-price">${money(product.price)}</p>
          <button onclick="addToCart(${Number(product.id)})">
            Add to Cart
          </button>
        </div>
      </article>
    `;
  }).join("");
}

// =====================================
// CATEGORY FILTERS AND SEARCH
// =====================================

function displayCategories() {
  const names = [
    "All",
    ...new Set(products.map(p => p.category))
  ];

  $("categories").innerHTML = names.map(category => `
    <button
      class="${selectedCategory === category ? "active" : ""}"
      onclick="filterCategory('${escapeHTML(category)}')"
    >${escapeHTML(category)}</button>
  `).join("");
}

function filterCategory(category) {
  selectedCategory = category;
  displayCategories();
  displayProducts();
}

$("search").addEventListener("input", displayProducts);

// =====================================
// SHOPPING CART
// =====================================

function addToCart(id) {
  const product = products.find(p => Number(p.id) === Number(id));
  if (!product) return;

  const existing = cart.find(p => Number(p.id) === Number(id));

  if (existing) {
    existing.quantity++;
  } else {
    cart.push({ ...product, quantity: 1 });
  }

  updateCart();
  alert("Product added to your cart!");
}

function changeQuantity(id, amount) {
  const item = cart.find(p => Number(p.id) === Number(id));
  if (!item) return;

  item.quantity += amount;

  if (item.quantity <= 0) {
    cart = cart.filter(p => Number(p.id) !== Number(id));
  }

  updateCart();
}

function removeFromCart(id) {
  cart = cart.filter(p => Number(p.id) !== Number(id));
  updateCart();
}

function updateCart() {
  const count = cart.reduce((sum, p) => sum + p.quantity, 0);

  const total = cart.reduce(
    (sum, p) => sum + Number(p.price) * p.quantity, 0
  );

  $("cart-count").textContent = count;
  $("cart-total").textContent = money(total);

  if (!cart.length) {
    $("cart-items").innerHTML = "<p>Your cart is empty.</p>";
    return;
  }

  $("cart-items").innerHTML = cart.map(item => `
    <div class="cart-item">
      <div class="cart-item-top">
        <strong>${escapeHTML(item.name)}</strong>
        <span>${money(item.price * item.quantity)}</span>
      </div>

      <div class="quantity-controls">
        <button onclick="changeQuantity(${Number(item.id)}, -1)">−</button>
        <span>${item.quantity}</span>
        <button onclick="changeQuantity(${Number(item.id)}, 1)">+</button>
      </div>

      <button class="remove-button"
        onclick="removeFromCart(${Number(item.id)})">
        Remove
      </button>
    </div>
  `).join("");
}

function openCart() {
  $("cart-panel").classList.add("open");
}

function closeCart() {
  $("cart-panel").classList.remove("open");
}

$("cart-button").addEventListener("click", openCart);
$("close-cart").addEventListener("click", closeCart);

// =====================================
// CHECKOUT
// =====================================

function showCheckout() {
  if (!cart.length) {
    alert("Your cart is empty!");
    return;
  }

  closeCart();
  $("checkout-panel").classList.add("open");
}

function closeCheckout() {
  $("checkout-panel").classList.remove("open");
}

$("checkout-button").addEventListener("click", showCheckout);
$("close-checkout").addEventListener("click", closeCheckout);

$("checkout-form").addEventListener("submit", function(event) {
  event.preventDefault();

  if (!cart.length) {
    alert("Your cart is empty.");
    closeCheckout();
    return;
  }

  const name = $("customer-name").value.trim();
  const phone = $("customer-phone").value.trim();
  const address = $("customer-address").value.trim();
  const payment = $("payment-method").value;

  if (!name || !phone || !address || !payment) {
    alert("Please complete all checkout fields.");
    return;
  }

  const total = cart.reduce(
    (sum, p) => sum + Number(p.price) * p.quantity, 0
  );

  let message =
    "NEW ORDER - MY E-COMMERCE PRODUCT\n\n" +
    "Customer: " + name + "\n" +
    "Phone: " + phone + "\n" +
    "Delivery Address: " + address + "\n" +
    "Payment Method: " + payment + "\n\n" +
    "ORDER DETAILS:\n";

  cart.forEach(item => {
    message +=
      item.name + " x " + item.quantity +
      " = " + money(item.price * item.quantity) + "\n";
  });

  message += "\nTOTAL: " + money(total);

  const url =
    "https://wa.me/" + WHATSAPP_NUMBER +
    "?text=" + encodeURIComponent(message);

  window.open(url, "_blank");

  // Keep cart until customer sends the WhatsApp message.
});

// =====================================
// ADMIN DASHBOARD
// =====================================

function openAdmin() {
  $("admin-panel").classList.add("open");
  displayAdminProducts();
}

function closeAdmin() {
  $("admin-panel").classList.remove("open");
}

$("admin-button").addEventListener("click", openAdmin);
$("close-admin").addEventListener("click", closeAdmin);

// Add new product to this browser's storage
$("product-form").addEventListener("submit", function(event) {
  event.preventDefault();

  const name = $("new-name").value.trim();
  const category = $("new-category").value;
  const price = Number($("new-price").value);
  const image = safeImage($("new-image").value.trim());
  const description = $("new-description").value.trim();

  if (!name || !category || price <= 0 || !image || !description) {
    alert("Please enter valid product information and image URL.");
    return;
  }

  const extraProducts = JSON.parse(
    localStorage.getItem(STORAGE_KEY) || "[]"
  );

  const newProduct = {
    id: Date.now(),
    name,
    category,
    price,
    image,
    description
  };

  extraProducts.push(newProduct);

  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(extraProducts)
  );

  products.push(newProduct);

  $("product-form").reset();

  displayCategories();
  displayProducts();
  displayAdminProducts();

  alert("New product added successfully!");
});

// Show and delete products in dashboard
function displayAdminProducts() {
  const container = $("admin-products");
  if (!container) return;

  if (!products.length) {
    container.innerHTML = "<p>No products available.</p>";
    return;
  }

  container.innerHTML = products.map(product => `
    <div class="admin-product">
      <div>
        <strong>${escapeHTML(product.name)}</strong>
        <br>
        <small>${money(product.price)} · ${escapeHTML(product.category)}</small>
      </div>

      <button onclick="deleteProduct(${Number(product.id)})">
        Delete
      </button>
    </div>
  `).join("");
}

function deleteProduct(id) {
  if (!confirm("Are you sure you want to delete this product?")) {
    return;
  }

  // Only remove products added through this browser's admin dashboard.
  const extraProducts = JSON.parse(
    localStorage.getItem(STORAGE_KEY) || "[]"
  );

  const updated = extraProducts.filter(
    p => Number(p.id) !== Number(id)
  );

  if (updated.length === extraProducts.length) {
    alert("This is a sample products.json product. It cannot be deleted from the shared file here.");
    return;
  }

  localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));

  products = products.filter(p => Number(p.id) !== Number(id));
  cart = cart.filter(p => Number(p.id) !== Number(id));

  updateCart();
  displayCategories();
  displayProducts();
  displayAdminProducts();
}

// =====================================
// START STORE
// =====================================

updateCart();
loadProducts();
