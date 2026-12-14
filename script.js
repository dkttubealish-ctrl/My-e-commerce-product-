
const products = [
  {
    id: 1,
    name: "Smart Phone",
    category: "Electronics",
    price: 15000,
    image: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=500"
  },
  {
    id: 2,
    name: "Laptop",
    category: "Electronics",
    price: 45000,
    image: "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=500"
  },
  {
    id: 3,
    name: "Fashion Shoes",
    category: "Fashion",
    price: 2500,
    image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500"
  },
  {
    id: 4,
    name: "Wrist Watch",
    category: "Accessories",
    price: 1800,
    image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500"
  },
  {
    id: 5,
    name: "Backpack",
    category: "Accessories",
    price: 2200,
    image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=500"
  },
  {
    id: 6,
    name: "Headphones",
    category: "Electronics",
    price: 3500,
    image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500"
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
    const matchesName = product.name.toLowerCase().includes(keyword);
    const matchesCategory =
      selectedCategory === "All" ||
      product.category === selectedCategory;

    return matchesName && matchesCategory;
  });

  productList.innerHTML = filtered.map(product => `
    <div class="product-card">
      <img src="${product.image}" alt="${product.name}">
      <h3>${product.name}</h3>
      <p>${product.category}</p>
      <strong>${product.price.toLocaleString()} ETB</strong>
      <br><br>
      <button onclick="addToCart(${product.id})">
        Add to Cart
      </button>
    </div>
  `).join("");
}

function displayCategories() {
  const names = ["All", ...new Set(products.map(p => p.category))];

  categories.innerHTML = names.map(name => `
    <button class="category-button"
      onclick="filterCategory('${name}')">
      ${name}
    </button>
  `).join("");
}

function filterCategory(category) {
  selectedCategory = category;
  displayProducts();
}

function addToCart(id) {
  const product = products.find(p => p.id === id);
  cart.push(product);
  updateCart();
}

function updateCart() {
  document.getElementById("cart-count").textContent = cart.length;

  document.getElementById("cart-items").innerHTML =
    cart.map((item, index) => `
      <div class="cart-item">
        ${item.name} - ${item.price.toLocaleString()} ETB
        <button onclick="removeFromCart(${index})">Remove</button>
      </div>
    `).join("");

  const total = cart.reduce((sum, item) => sum + item.price, 0);

  document.getElementById("cart-total").textContent =
    total.toLocaleString();
}

function removeFromCart(index) {
  cart.splice(index, 1);
  updateCart();
}

search.addEventListener("input", displayProducts);

document.getElementById("cart-button").onclick = () => {
  document.getElementById("cart-panel").classList.remove("hidden");
};

document.getElementById("close-cart").onclick = () => {
  document.getElementById("cart-panel").classList.add("hidden");
};

displayCategories();
displayProducts();
updateCart();
