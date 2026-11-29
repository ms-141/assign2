// Turns rating into a string of filled and empty stars
function starString(rating) {
  const full = Math.round(rating);
  return "★".repeat(full) + "☆".repeat(5 - full);
}

const STORAGE_KEY = "cornerstore_products_v1";
const PRODUCTS_API_URL = "https://dummyjson.com/products?limit=100";

// Fetches products once from the API and caches the array in localStorage for subsequent loads.
export async function getProducts() {
  const cached = localStorage.getItem(STORAGE_KEY);
  if (cached !== null) {
    return JSON.parse(cached);
  }

  const response = await fetch(PRODUCTS_API_URL);
  if (!response.ok) {
    throw new Error(`Request failed: ${response.status}`);
  }

  const data = await response.json();
  const products = data.products;

  localStorage.setItem(STORAGE_KEY, JSON.stringify(products));
  return products;
}

export async function getProduct(id) {
  const response = await fetch(`https://dummyjson.com/products/${id}`);
  if (!response.ok) {
    throw new Error(`Request failed: ${response.status}`);
  }

  return response.json();
}
