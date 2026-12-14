
const products = [
  {
    id: 1,
    name: "Smart Phone",
    category: "Electronics",
    price: 15000,
    description: "Modern smartphone.",
    image: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=500"
  },
  {
    id: 2,
    name: "Laptop",
    category: "Electronics",
    price: 45000,
    description: "Laptop for work and study.",
    image: "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=500"
  },
  {
    id: 3,
    name: "Fashion Shoes",
    category: "Fashion",
    price: 2500,
    description: "Stylish everyday shoes.",
    image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500"
  },
  {
    id: 4,
    name: "Wrist Watch",
    category: "Accessories",
    price: 1800,
    description: "Beautiful wrist watch.",
    image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500"
  },
  {
    id: 5,
    name: "Backpack",
    category: "Accessories",
    price: 2200,
    description: "Useful everyday backpack.",
    image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=500"
  },
  {
    id: 6,
    name: "Headphones",
    category: "Electronics",
    price: 3500,
    description: "Enjoy your favourite music.",
    image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500"
  },
  {
    id: 7,
    name: "T-Shirt",
    category: "Fashion",
    price: 1200,
    description: "Comfortable cotton T-shirt.",
    image: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=500"
  },
  {
    id: 8,
    name: "Ladies Handbag",
    category: "Fashion",
    price: 2800,
    description: "Beautiful everyday handbag.",
    image: "https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=500"
  },
  {
    id: 9,
    name: "Digital Camera",
    category: "Electronics",
    price: 12000,
    description: "Capture beautiful memories.",
    image: "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=500"
  }
];

let cart = [];
let selectedCategory = "All";

const productList = document.getElementById("product-list");
const search = document.getElementById("search");
const categories = document.getElementById("categories");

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
      <img src="${product.image}" alt="${product.name}">
      <h3>${product.name}</h3>
      <p>${product.description}</p>
      <strong>${product.price.toLocaleString()} ETB</strong>
      <button onclick="addToCart(${product.id})">
        Add to Cart
      </button>
    </div>
  `).join("");
}

function displayCategories() {
  const names = [
    "All",
    ...new Set(products.map(product => product.category))
{
  id: 10,
  name: "New Product",
  category: "Electronics",
  price: 5000,
  description: "Write product details here.",
  image: "YOUR_PRODUCT_IMAGE_URL"
},
  ];

  categories.innerHTML = names.map(name => `
    <button
      class="category-button ${selectedCategory === name ? "active" : ""}"
      onclick="filterCategory('${name}')">
      ${name}
    </button>
  `).join("");
}

function filterCategory(category) {
  selectedCategory = category;
  displayCategories();
  displayProducts();
}

function addToCart(id) {
  const product = products.find(item => item.id === id);

  if (product) {
    cart.push(product);
    updateCart();
    alert(product.name + " added to your cart!");
  }
}

function removeFromCart(index) {
  cart.splice(index, 1);
  updateCart();
}

function updateCart() {
  document.getElementById("cart-count").textContent = cart.length;

  document.getElementById("cart-items").innerHTML =
    cart.map((item, index) => `
      <div class="cart-item">
        <strong>${item.name}</strong>
        <p>${item.price.toLocaleString()} ETB</p>
        <button onclick="removeFromCart(${index})">
          Remove
        </button>
      </div>
    `).join("");

  const total = cart.reduce(
    (sum, item) => sum + item.price,
    0
  );

  document.getElementById("cart-total").textContent =
    total.toLocaleString();
}

document.getElementById("cart-button").onclick = () => {
  document.getElementById("cart-panel").classList.remove("hidden");
};

document.getElementById("close-cart").onclick = () => {
  document.getElementById("cart-panel").classList.add("hidden");
};

document.getElementById("order-button").onclick = () => {
  if (cart.length === 0) {
    alert("Your cart is empty!");
    return;
  }

  const total = cart.reduce((sum, item) => sum + item.price, 0);

  const orderDetails = cart.map(item =>
    item.name + " - " + item.price + " ETB"
  ).join("\n");

  const message =
    "Hello! I want to order:\n" +
    orderDetails +
    "\nTotal: " + total + " ETB";

  const whatsappURL =
    "https://wa.me/251940616683?text=" +
    encodeURIComponent(message);

  window.open(whatsappURL, "_blank");
};

search.addEventListener("input", displayProducts);

displayCategories();
displayProducts();
updateCart();
