
let products = [];
let cart = [];
let selectedCategory = "All";

const productList = document.getElementById("product-list");
const search = document.getElementById("search");
const categories = document.getElementById("categories");
const loading = document.getElementById("loading");

// LOAD PRODUCTS FROM products.json
async function loadProducts() {
  loading.textContent = "Loading products...";

  try {
    const response = await fetch("./products.json");

    if (!response.ok) {
      throw new Error("Could not find products.json");
    }

    products = await response.json();

    if (!Array.isArray(products)) {
      throw new Error("Product file must contain a JSON array");
    }

    loading.textContent = "";
    displayCategories();
    displayProducts();

  } catch (error) {
    console.error(error);
    loading.textContent =
      "Products could not load. Please check products.json.";
  }
}

// DISPLAY PRODUCTS
function displayProducts() {
  const keyword = search.value.toLowerCase();

  const filtered = products.filter(product => {
    const matchesName =
      product.name.toLowerCase().includes(keyword);

    const matchesCategory =
      selectedCategory === "All" ||
      product.category === selectedCategory;

    return matchesName && matchesCategory;
  });

  if (filtered.length === 0) {
    productList.innerHTML = "<p>No products found.</p>";
    return;
  }

  productList.innerHTML = filtered.map(product => `
    <div class="product-card">
      <img
        src="${product.image}"
        alt="${product.name}"
        onerror="this.src='https://placehold.co/500x300?text=Product+Image'"
      >
      <h3>${product.name}</h3>
      <p class="description">${product.description || ""}</p>
      <strong>${Number(product.price).toLocaleString()} ETB</strong>
      <button onclick="addToCart(${Number(product.id)})">
        Add to Cart
      </button>
    </div>
  `).join("");
}

// DISPLAY CATEGORIES AUTOMATICALLY
function displayCategories() {
  const names = [
    "All",
    ...new Set(products.map(product => product.category))
  ];

  categories.innerHTML = names.map(name => `
    <button
      class="category-button ${selectedCategory === name ? "active" : ""}"
      onclick="filterCategory('${name}')">
      ${name}
    </button>
  `).join("");
}

// FILTER PRODUCTS
function filterCategory(category) {
  selectedCategory = category;
  displayCategories();
  displayProducts();
}

// ADD TO CART
function addToCart(id) {
  const product = products.find(item => item.id === id);

  if (product) {
    cart.push(product);
    updateCart();
    alert(product.name + " added to your cart!");
  }
}

// REMOVE FROM CART
function removeFromCart(index) {
  cart.splice(index, 1);
  updateCart();
}

// UPDATE CART
function updateCart() {
  document.getElementById("cart-count").textContent = cart.length;

  document.getElementById("cart-items").innerHTML =
    cart.map((item, index) => `
      <div class="cart-item">
        <strong>${item.name}</strong>
        <p>${Number(item.price).toLocaleString()} ETB</p>
        <button onclick="removeFromCart(${index})">
          Remove
        </button>
      </div>
    `).join("");

  const total = cart.reduce(
    (sum, item) => sum + Number(item.price),
    0
  );

  document.getElementById("cart-total").textContent =
    total.toLocaleString();
}

// OPEN CART
document.getElementById("cart-button").onclick = () => {
  document.getElementById("cart-panel").classList.remove("hidden");
};

// CLOSE CART
document.getElementById("close-cart").onclick = () => {
  document.getElementById("cart-panel").classList.add("hidden");
};

// SEND ORDER TO WHATSAPP
document.getElementById("order-button").onclick = () => {
  if (cart.length === 0) {
    alert("Your cart is empty!");
    return;
  }

  const total = cart.reduce(
    (sum, item) => sum + Number(item.price),
    0
  );

  const orderDetails = cart.map(item =>
    item.name + " - " + Number(item.price).toLocaleString() + " ETB"
  ).join("\n");

  const message =
    "Hello! I want to order:\n" +
    orderDetails +
    "\nTotal: " + total.toLocaleString() + " ETB";

  const url =
    "https://wa.me/251940616683?text=" +
    encodeURIComponent(message);

  window.open(url, "_blank");
};

// SEARCH PRODUCTS
search.addEventListener("input", displayProducts);

// START WEBSITE
updateCart();
loadProducts();
