
// ==================================
// MY E-COMMERCE PRODUCT
// script.js
// ==================================

let products = [];
let cart = [];
let selectedCategory = "All";

// Website elements
const productList = document.getElementById("product-list");
const searchInput = document.getElementById("search");
const categories = document.getElementById("categories");
const loading = document.getElementById("loading");

// Your WhatsApp number
const whatsappNumber = "251940616683";

// ==================================
// LOAD PRODUCTS FROM products.json
// ==================================

async function loadProducts() {
  if (loading) loading.textContent = "Loading products...";

  try {
    const response = await fetch("./products.json");

    if (!response.ok) {
      throw new Error("products.json could not be found");
    }

    products = await response.json();

    if (!Array.isArray(products)) {
      throw new Error("Products must be a JSON array");
    }

    if (loading) loading.textContent = "";

    displayCategories();
    displayProducts();

  } catch (error) {
    console.error("Product loading error:", error);

    if (loading) {
      loading.textContent =
        "Products could not load. Check products.json and try again.";
    }
  }
}

// ==================================
// DISPLAY PRODUCTS
// ==================================

function displayProducts() {
  if (!productList) return;

  const searchText = searchInput
    ? searchInput.value.toLowerCase().trim()
    : "";

  const filteredProducts = products.filter(product => {
    const matchesCategory =
      selectedCategory === "All" ||
      product.category === selectedCategory;

    const matchesSearch =
      (product.name || "").toLowerCase().includes(searchText) ||
      (product.category || "").toLowerCase().includes(searchText) ||
      (product.description || "").toLowerCase().includes(searchText);

    return matchesCategory && matchesSearch;
  });

  if (filteredProducts.length === 0) {
    productList.innerHTML = "<p>No products found.</p>";
    return;
  }

  productList.innerHTML = filteredProducts.map(product => `
    <div class="product-card">
      <img
        src="${product.image || ""}"
        alt="${product.name || "Product"}"
        onerror="this.src='https://placehold.co/600x400?text=Product'"
      >

      <div class="product-info">
        <h3>${product.name}</h3>

        <p>${product.description || ""}</p>

        <h4>${Number(product.price).toLocaleString()} ETB</h4>

        <button onclick="addToCart(${Number(product.id)})">
          Add to Cart
        </button>
      </div>
    </div>
  `).join("");
}

// ==================================
// DISPLAY CATEGORIES
// ==================================

function displayCategories() {
  if (!categories) return;

  const uniqueCategories = [
    "All",
    ...new Set(products.map(product => product.category))
  ];

  categories.innerHTML = uniqueCategories.map(category => `
    <button
      class="${selectedCategory === category ? "active" : ""}"
      onclick="filterCategory('${category.replace(/'/g, "\\'")}')"
    >
      ${category}
    </button>
  `).join("");
}

// ==================================
// FILTER PRODUCTS
// ==================================

function filterCategory(category) {
  selectedCategory = category;
  displayCategories();
  displayProducts();
}

// ==================================
// SEARCH PRODUCTS
// ==================================

if (searchInput) {
  searchInput.addEventListener("input", displayProducts);
}

// ==================================
// ADD TO CART
// ==================================

function addToCart(productId) {
  const product = products.find(
    item => Number(item.id) === Number(productId)
  );

  if (!product) return;

  const existingItem = cart.find(
    item => Number(item.id) === Number(productId)
  );

  if (existingItem) {
    existingItem.quantity++;
  } else {
    cart.push({
      ...product,
      quantity: 1
    });
  }

  updateCart();
  alert(product.name + " added to cart!");
}

// ==================================
// REMOVE FROM CART
// ==================================

function removeFromCart(productId) {
  cart = cart.filter(
    item => Number(item.id) !== Number(productId)
  );

  updateCart();
}

// ==================================
// UPDATE CART
// ==================================

function updateCart() {
  const cartItems = document.getElementById("cart-items");
  const cartCount = document.getElementById("cart-count");
  const cartTotal = document.getElementById("cart-total");

  const totalItems = cart.reduce(
    (sum, item) => sum + item.quantity, 0
  );

  const totalPrice = cart.reduce(
    (sum, item) => sum + item.price * item.quantity, 0
  );

  if (cartCount) {
    cartCount.textContent = totalItems;
  }

  if (cartTotal) {
    cartTotal.textContent =
      totalPrice.toLocaleString() + " ETB";
  }

  if (cartItems) {
    if (cart.length === 0) {
      cartItems.innerHTML = "<p>Your cart is empty.</p>";
    } else {
      cartItems.innerHTML = cart.map(item => `
        <div class="cart-item">
          <span>
            ${item.name} x ${item.quantity}
          </span>

          <span>
            ${(item.price * item.quantity).toLocaleString()} ETB
          </span>

          <button onclick="removeFromCart(${Number(item.id)})">
            Remove
          </button>
        </div>
      `).join("");
    }
  }
}

// ==================================
// OPEN AND CLOSE CART
// ==================================

function openCart() {
  const cartPanel = document.getElementById("cart-panel");

  if (cartPanel) {
    cartPanel.classList.add("open");
  }
}

function closeCart() {
  const cartPanel = document.getElementById("cart-panel");

  if (cartPanel) {
    cartPanel.classList.remove("open");
  }
}

// ==================================
// ORDER THROUGH WHATSAPP
// ==================================

function orderWhatsApp() {
  if (cart.length === 0) {
    alert("Your shopping cart is empty!");
    return;
  }

  let message = "Hello! I want to order these products:\n\n";

  cart.forEach(item => {
    message +=
      item.name + " x " + item.quantity +
      " = " +
      (item.price * item.quantity).toLocaleString() +
      " ETB\n";
  });

  const total = cart.reduce(
    (sum, item) => sum + item.price * item.quantity, 0
  );

  message += "\nTotal: " + total.toLocaleString() + " ETB";

  const whatsappURL =
    "https://wa.me/" + whatsappNumber +
    "?text=" + encodeURIComponent(message);

  window.open(whatsappURL, "_blank");
}

// ==================================
// START WEBSITE
// ==================================

updateCart();
loadProducts();
