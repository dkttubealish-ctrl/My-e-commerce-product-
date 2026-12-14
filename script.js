
const WHATSAPP_NUMBER = "251940616683";

let products = [];
let cart = JSON.parse(localStorage.getItem("myStoreCart") || "[]");
let activeCategory = "All";

const productList = document.getElementById("product-list");
const categoriesBox = document.getElementById("categories");
const searchInput = document.getElementById("search");
const loading = document.getElementById("loading");
const emptyMessage = document.getElementById("empty-message");

const cartPanel = document.getElementById("cart-panel");
const checkoutPanel = document.getElementById("checkout-panel");
const adminPanel = document.getElementById("admin-panel");

document.getElementById("year").textContent = new Date().getFullYear();

// Load products from products.json
async function loadProducts() {
  try {
    const response = await fetch("./products.json");

    if (!response.ok) {
      throw new Error("Could not load products.json");
    }

    const baseProducts = await response.json();
    const extraProducts = JSON.parse(
      localStorage.getItem("myStoreExtraProducts") || "[]"
    );

    products = [...baseProducts, ...extraProducts];

    loading.classList.add("hidden");
    renderCategories();
    renderProducts();
    updateCart();
  } catch (error) {
    loading.textContent =
      "Products could not load. Check that products.json is in the same folder as index.html.";
    console.error(error);
  }
}

// Format prices in Ethiopian Birr
function formatPrice(price) {
  return Number(price).toLocaleString("en-US");
}

// Show categories
function renderCategories() {
  const categories = [
    "All",
    ...new Set(products.map(product => product.category))
  ];

  categoriesBox.innerHTML = "";

  categories.forEach(category => {
    const button = document.createElement("button");
    button.className =
      "category-button" + (activeCategory === category ? " active" : "");
    button.textContent = category;

    button.addEventListener("click", () => {
      activeCategory = category;
      renderCategories();
      renderProducts();
    });

    categoriesBox.appendChild(button);
  });
}

// Show products
function renderProducts() {
  const searchTerm = searchInput.value.toLowerCase().trim();

  const filteredProducts = products.filter(product => {
    const matchesCategory =
      activeCategory === "All" || product.category === activeCategory;

    const matchesSearch =
      product.name.toLowerCase().includes(searchTerm) ||
      product.description.toLowerCase().includes(searchTerm) ||
      product.category.toLowerCase().includes(searchTerm);

    return matchesCategory && matchesSearch;
  });

  productList.innerHTML = "";

  emptyMessage.classList.toggle("hidden", filteredProducts.length !== 0);

  filteredProducts.forEach(product => {
    const card = document.createElement("article");
    card.className = "product-card";

    const image = document.createElement("img");
    image.src = product.image || "";
    image.alt = product.name;
    image.loading = "lazy";
    image.onerror = () => {
      image.src =
        "https://placehold.co/600x400?text=Product+Image";
    };

    const info = document.createElement("div");
    info.className = "product-info";

    const category = document.createElement("span");
    category.className = "product-category";
    category.textContent = product.category;

    const name = document.createElement("h3");
    name.textContent = product.name;

    const description = document.createElement("p");
    description.textContent = product.description || "";

    const price = document.createElement("div");
    price.className = "product-price";
    price.textContent = formatPrice(product.price) + " ETB";

    const addButton = document.createElement("button");
    addButton.className = "add-button";
    addButton.textContent = "Add to Cart";
    addButton.addEventListener("click", () => addToCart(product.id));

    info.append(category, name, description, price, addButton);
    card.append(image, info);
    productList.appendChild(card);
  });
}

searchInput.addEventListener("input", renderProducts);

// Shopping cart
function saveCart() {
  localStorage.setItem("myStoreCart", JSON.stringify(cart));
}

function addToCart(id) {
  const existingItem = cart.find(item => item.id === id);

  if (existingItem) {
    existingItem.quantity++;
  } else {
    cart.push({ id, quantity: 1 });
  }

  saveCart();
  updateCart();
}

function changeQuantity(id, amount) {
  const item = cart.find(item => item.id === id);

  if (!item) return;

  item.quantity += amount;

  if (item.quantity <= 0) {
    cart = cart.filter(item => item.id !== id);
  }

  saveCart();
  updateCart();
}

function removeFromCart(id) {
  cart = cart.filter(item => item.id !== id);
  saveCart();
  updateCart();
}

function updateCart() {
  const cartItems = document.getElementById("cart-items");
  const cartCount = document.getElementById("cart-count");
  const cartTotal = document.getElementById("cart-total");

  cartItems.innerHTML = "";

  let total = 0;
  let count = 0;

  cart.forEach(item => {
    const product = products.find(product => product.id === item.id);
    if (!product) return;

    const subtotal = product.price * item.quantity;
    total += subtotal;
    count += item.quantity;

    const row = document.createElement("div");
    row.className = "cart-row";

    const details = document.createElement("div");
    const name = document.createElement("strong");
    name.textContent = product.name;

    const price = document.createElement("small");
    price.textContent =
      formatPrice(product.price) + " ETB each";

    details.append(name, document.createElement("br"), price);

    const controls = document.createElement("div");
    controls.className = "quantity-controls";

    const minus = document.createElement("button");
    minus.textContent = "−";
    minus.addEventListener("click", () =>
      changeQuantity(item.id, -1)
    );

    const quantity = document.createElement("span");
    quantity.textContent = item.quantity;

    const plus = document.createElement("button");
    plus.textContent = "+";
    plus.addEventListener("click", () =>
      changeQuantity(item.id, 1)
    );

    const remove = document.createElement("button");
    remove.className = "remove-button";
    remove.textContent = "Remove";
    remove.addEventListener("click", () =>
      removeFromCart(item.id)
    );

    controls.append(minus, quantity, plus, remove);
    row.append(details, controls);
    cartItems.appendChild(row);
  });

  if (count === 0) {
    cartItems.textContent = "Your cart is empty.";
  }

  cartCount.textContent = count;
  cartTotal.textContent = formatPrice(total);

  document.getElementById("checkout-button").disabled = count === 0;
}

// Open and close panels
document.getElementById("cart-button").addEventListener("click", () => {
  cartPanel.classList.remove("hidden");
});

document.getElementById("close-cart").addEventListener("click", () => {
  cartPanel.classList.add("hidden");
});

document.getElementById("checkout-button").addEventListener("click", () => {
  if (cart.length === 0) return;

  cartPanel.classList.add("hidden");
  checkoutPanel.classList.remove("hidden");
});

document.getElementById("close-checkout").addEventListener("click", () => {
  checkoutPanel.classList.add("hidden");
});

// Send customer order to WhatsApp
document.getElementById("checkout-form").addEventListener("submit", event => {
  event.preventDefault();

  if (cart.length === 0) {
    alert("Your shopping cart is empty.");
    return;
  }

  const customerName =
    document.getElementById("customer-name").value.trim();

  const customerPhone =
    document.getElementById("customer-phone").value.trim();

  const customerAddress =
    document.getElementById("customer-address").value.trim();

  const paymentMethod =
    document.getElementById("payment-method").value;

  let total = 0;
  let orderText = "NEW CUSTOMER ORDER\n";
  orderText += "MY E-COMMERCE PRODUCT\n\n";
  orderText += "Customer: " + customerName + "\n";
  orderText += "Phone: " + customerPhone + "\n";
  orderText += "Address: " + customerAddress + "\n";
  orderText += "Payment preference: " + paymentMethod + "\n\n";
  orderText += "ORDER DETAILS:\n";

  cart.forEach(item => {
    const product = products.find(product => product.id === item.id);
    if (!product) return;

    const subtotal = product.price * item.quantity;
    total += subtotal;

    orderText +=
      product.name + " x " + item.quantity +
      " = " + formatPrice(subtotal) + " ETB\n";
  });

  orderText += "\nTOTAL: " + formatPrice(total) + " ETB";
  orderText += "\n\nPlease confirm availability and delivery.";

  const whatsappURL =
    "https://wa.me/" + WHATSAPP_NUMBER +
    "?text=" + encodeURIComponent(orderText);

  window.open(whatsappURL, "_blank");

  checkoutPanel.classList.add("hidden");
});

// Admin demo
document.getElementById("admin-button").addEventListener("click", () => {
  adminPanel.classList.remove("hidden");
  renderAdminProducts();
});

document.getElementById("close-admin").addEventListener("click", () => {
  adminPanel.classList.add("hidden");
});

function getExtraProducts() {
  return JSON.parse(
    localStorage.getItem("myStoreExtraProducts") || "[]"
  );
}

function saveExtraProducts(extraProducts) {
  localStorage.setItem(
    "myStoreExtraProducts",
    JSON.stringify(extraProducts)
  );
}

document.getElementById("product-form").addEventListener("submit", event => {
  event.preventDefault();

  const extraProducts = getExtraProducts();

  const newProduct = {
    id: Date.now(),
    name: document.getElementById("new-name").value.trim(),
    price: Number(document.getElementById("new-price").value),
    category: document.getElementById("new-category").value,
    image:
      document.getElementById("new-image").value.trim() ||
      "https://placehold.co/600x400?text=Product",
    description:
      document.getElementById("new-description").value.trim()
  };

  if (!newProduct.name || newProduct.price <= 0) {
    alert("Enter a valid product name and price.");
    return;
  }

  extraProducts.push(newProduct);
  saveExtraProducts(extraProducts);

  products.push(newProduct);

  event.target.reset();
  renderCategories();
  renderProducts();
  renderAdminProducts();

  alert("Product added in this browser.");
});

function renderAdminProducts() {
  const adminList = document.getElementById("admin-product-list");
  const extraProducts = getExtraProducts();

  adminList.innerHTML = "";

  if (extraProducts.length === 0) {
    adminList.textContent = "No browser-added products yet.";
    return;
  }

  extraProducts.forEach(product => {
    const row = document.createElement("div");
    row.className = "admin-product-row";

    const name = document.createElement("span");
    name.textContent =
      product.name + " — " + formatPrice(product.price) + " ETB";

    const deleteButton = document.createElement("button");
    deleteButton.textContent = "Delete";
    deleteButton.addEventListener("click", () => {
      deleteExtraProduct(product.id);
    });

    row.append(name, deleteButton);
    adminList.appendChild(row);
  });
}

function deleteExtraProduct(id) {
  const extraProducts = getExtraProducts().filter(
    product => product.id !== id
  );

  saveExtraProducts(extraProducts);

  products = products.filter(product => product.id !== id);
  cart = cart.filter(item => item.id !== id);

  saveCart();
  updateCart();
  renderCategories();
  renderProducts();
  renderAdminProducts();
}

// Start the store
loadProducts();
