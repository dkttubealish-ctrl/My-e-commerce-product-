
async function loadProducts() {
  const container = document.getElementById("product-list");
  const loading = document.getElementById("loading");
  const emptyMessage = document.getElementById("empty-message");

  try {
    const response = await fetch("./products.json");

    if (!response.ok) {
      throw new Error("Products file could not be loaded.");
    }

    const products = await response.json();

    loading.style.display = "none";

    if (!Array.isArray(products) || products.length === 0) {
      emptyMessage.classList.remove("hidden");
      return;
    }

    emptyMessage.classList.add("hidden");

    container.innerHTML = products.slice(0, 100).map(product => `
      <article class="product-card">
        <img
          src="${product.image}"
          alt="${product.name}"
          loading="lazy"
          onerror="this.src='https://placehold.co/600x400?text=Image+Unavailable'"
        >

        <h3>${product.name}</h3>
        <p>${product.description || ""}</p>
        <p class="price">${Number(product.price).toLocaleString()} ETB</p>

        <button type="button" onclick="addToCart(${Number(product.id)})">
          Add to Cart
        </button>
      </article>
    `).join("");

  } catch (error) {
    console.error(error);
    loading.textContent = "Unable to load products. Please check products.json.";
    emptyMessage.classList.add("hidden");
  }
}

function addToCart(productId) {
  alert("Product " + productId + " selected. Connect your cart function to complete checkout.");
}

document.addEventListener("DOMContentLoaded", loadProducts);
