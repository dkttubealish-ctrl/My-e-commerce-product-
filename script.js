
async function loadProducts() {
  const productsContainer = document.getElementById("products");

  try {
    const response = await fetch("./products.json");

    if (!response.ok) {
      throw new Error("Could not load products.json");
    }

    const products = await response.json();

    productsContainer.innerHTML = products.map(product => `
      <div class="product-card">
        <img
          src="${product.image}"
          alt="${product.name}"
          onerror="this.src='https://placehold.co/600x400?text=Product+Image'"
        >
        <h3>${product.name}</h3>
        <p>${product.description}</p>
        <p class="price">${product.price.toLocaleString()} ETB</p>
        <button onclick="addToCart(${product.id})">
          Add to Cart
        </button>
      </div>
    `).join("");

  } catch (error) {
    console.error("Product loading error:", error);
    productsContainer.innerHTML =
      "<p>Products could not be loaded. Please try again.</p>";
  }
}

document.addEventListener("DOMContentLoaded", loadProducts);
