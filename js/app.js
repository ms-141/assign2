// Loads product data, initializes the cart, and wires shared application state.
// Renders views and handles browsing, product details, filters, and navigation.

//data import
import { getProduct, getProducts } from "./data.js";
import { Cart } from "./cart.js";
import { state } from "./state.js";
import { renderCart, setupCart } from "./views/cartView.js";
import { setupDialogs, toast } from "./ui.js";
const products = await getProducts();
//make a copy of the date to manipulate without losing the original
const productsCopy = [...products];

// HELPER FUNCTIONS
const $ = (e) => {
  return document.querySelector(e);
};

state.products = products;
state.cart = new Cart("corner_store_cart_v1", (cart) => {
  $("#cart-count").textContent = cart.count;
  renderCart();
});
$("#cart-count").textContent = state.cart.count;
setupCart(() => showView("home"));
setupDialogs();
renderCart();

// VIEWS ------------------------

// showing different views function
const views = document.querySelectorAll(".view");
//iterable
let productRequest = 0;
let selectedProduct = null;

function showView(view) {
  const chosenView = $(`#${view}`); //shortcut function $

  for (const view of views) {
    //if its not the chosen view, add the hidden attribute to view class
    view.hidden = view !== chosenView;
  }
}

document.addEventListener("click", (e) => {
  const link = e.target.closest("[data-view]");

  if (!link) {
    return;
  }
  e.preventDefault();
  productRequest++;
  $("#loading").hidden = true;
  $("#load-error").hidden = true;
  showView(link.dataset.view);
});

// BROWSE -----------------

// Set the initial number of products shown in Browse
const result = $("#result-count");
result.textContent = products.length;

const grid = $("#result-grid");

function prodSquareCr8er(product) {
  //create div to add everything to
  const div = document.createElement("div");
  div.classList.add("product-card");
  //create and add the image
  const img = document.createElement("img");
  img.classList.add("product-card-image");
  img.src = product.thumbnail;
  img.alt = product.title;
  const imageLink = document.createElement("a");
  imageLink.href = "#singleproduct";
  imageLink.dataset.productId = product.id;
  imageLink.appendChild(img);
  div.appendChild(imageLink);

  //add the category
  const prodCategory = document.createElement("span");
  prodCategory.textContent = product.category;
  div.appendChild(prodCategory);

  //add the title
  const title = document.createElement("h3");
  const titleLink = document.createElement("a");
  titleLink.href = "#singleproduct";
  titleLink.dataset.productId = product.id;
  titleLink.textContent = product.title;
  title.appendChild(titleLink);
  div.appendChild(title);

  //getting the price
  const price = document.createElement("h3");
  price.textContent = "CAD$" + product.price;
  div.appendChild(price);

  //add rating
  const prodRating = document.createElement("p");
  prodRating.textContent = product.rating + "/5 ★";
  div.appendChild(prodRating);

  const addButton = document.createElement("button");
  addButton.type = "button";
  addButton.classList.add("add-button");
  addButton.textContent = "+";
  addButton.setAttribute("aria-label", "Add " + product.title + " to cart");
  addButton.addEventListener("click", () => {
    state.cart.add(product.id);
    toast(product.title + " added to cart");
  });
  div.appendChild(addButton);

  return div;
}

function renderProducts(array) {
  //reset the grid every render
  grid.replaceChildren();
  grid.append(...array.map(prodSquareCr8er));
  result.textContent = array.length + " products found";
  $("#no-results").hidden = array.length !== 0;
}

function renderHome() {
  const top6 = [...products].sort((a, b) => b.rating - a.rating).slice(0, 6);
  $("#featured").replaceChildren(...top6.map(prodSquareCr8er));
}

//default sort of productsCopy
productsCopy.sort((a, b) => a.title.localeCompare(b.title));
//get the default sort then render them
renderProducts(productsCopy); //initial render
renderHome();

//get the value of sort
const sort = $("#sort");
sort.addEventListener("change", (e) => {
  //just call updateBrowse for this and all relevent eventlistenrs
  updateBrowse();
});

//filter for name
const nameFilter = $("#filter-name");
nameFilter.addEventListener("input", (e) => {
  updateBrowse();
});

//rating filter variable
let rating = $("#filter-rating");
//blnk arrow function
rating.addEventListener("change", () => updateBrowse());

//filter for price
const lowPrice = $("#price-over");
lowPrice.addEventListener("input", () => updateBrowse());
const hiPrice = $("#price-under");
hiPrice.addEventListener("input", () => updateBrowse());

//populate category filter
const categoryFilter = $("#filter-category");
const categories = new Set();
products.forEach((product) => categories.add(product.category));
console.log(categories);

categories.forEach(labelcr8er);
//make a new label
function labelcr8er(label) {
  const newLabel = document.createElement("label");
  categoryFilter.appendChild(newLabel);
  newLabel.appendChild(inputcr8er(label));
  newLabel.append(label);
}
//new inpput
function inputcr8er(input) {
  const newInput = document.createElement("input");
  newInput.type = "checkbox";
  newInput.value = input;
  return newInput;
}
//call updatebrose every time theres a change to the state of categroy filter (event delegation)
categoryFilter.addEventListener("change", (e) => updateBrowse());

const categoryList = $("#category-list");
categories.forEach((category) => {
  const first = products.find((product) => product.category === category);
  const item = document.createElement("li");
  const tile = document.createElement("a");
  tile.href = "#";
  tile.className = "category-tile";
  tile.dataset.category = category;

  const image = document.createElement("img");
  image.src = first.thumbnail;
  image.alt = category;

  const label = document.createElement("span");
  label.textContent = category;

  tile.append(image, label);
  item.append(tile);
  categoryList.append(item);
});

categoryList.addEventListener("click", (e) => {
  const tile = e.target.closest(".category-tile");
  if (!tile) return;

  e.preventDefault();
  categoryFilter.querySelectorAll("input").forEach((checkbox) => {
    checkbox.checked = checkbox.value === tile.dataset.category;
  });
  updateBrowse();
  showView("browse");
});

const productTabs = document.querySelectorAll(".product-tabs [role='tab']");

function selectProductTab(selectedTab) {
  productTabs.forEach((tab) => {
    const selected = tab === selectedTab;
    tab.classList.toggle("active", selected);
    tab.setAttribute("aria-selected", selected);
    tab.tabIndex = selected ? 0 : -1;
    $(`#tab-${tab.dataset.tab}`).hidden = !selected;
  });
}

productTabs.forEach((tab, index) => {
  tab.addEventListener("click", () => selectProductTab(tab));
  tab.addEventListener("keydown", (e) => {
    let nextIndex;
    if (e.key === "ArrowRight") nextIndex = (index + 1) % productTabs.length;
    else if (e.key === "ArrowLeft")
      nextIndex = (index - 1 + productTabs.length) % productTabs.length;
    else if (e.key === "Home") nextIndex = 0;
    else if (e.key === "End") nextIndex = productTabs.length - 1;
    else return;

    e.preventDefault();
    selectProductTab(productTabs[nextIndex]);
    productTabs[nextIndex].focus();
  });
});

// Turns rating into a string of filled and empty stars
function starString(rating) {
  const full = Math.round(rating);
  return "★".repeat(full) + "☆".repeat(5 - full);
}

// Fills the Specifications tab: weight, dimensions, warranty, shipping, returns
function renderSpecs(product) {
  const d = product.dimensions;
  const specs = [
    ["Weight", product.weight + " kg"],
    ["Dimensions", `${d.width} × ${d.height} × ${d.depth} cm`],
    ["Warranty", product.warrantyInformation],
    ["Shipping", product.shippingInformation],
    ["Return policy", product.returnPolicy],
  ];
  const list = $("#product-specs");
  list.replaceChildren();

  specs.forEach(([label, value]) => {
    const dt = document.createElement("dt");
    dt.textContent = label;
    const dd = document.createElement("dd");
    dd.textContent = value;
    list.append(dt, dd);
  });
}

function renderReviews(reviews) {
  const list = $("#product-reviews");
  const items = reviews.map((review) => {
    const item = document.createElement("li");
    item.classList.add("review");
    const header = document.createElement("div");
    header.classList.add("review-header");
    const stars = document.createElement("span");
    stars.classList.add("stars");
    stars.textContent =
      "★".repeat(review.rating) + "☆".repeat(5 - review.rating);
    stars.setAttribute("role", "img");
    stars.setAttribute("aria-label", review.rating + " out of 5 stars");
    const reviewer = document.createElement("strong");
    reviewer.textContent = review.reviewerName;
    header.append(stars, reviewer);

    const comment = document.createElement("p");
    comment.textContent = review.comment;
    const date = document.createElement("small");
    date.classList.add("review-meta");
    date.textContent = new Date(review.date).toLocaleDateString(undefined, {
      year: "numeric",
      month: "long",
      day: "numeric",
      timeZone: "UTC",
    });
    item.append(header, comment, date);
    return item;
  });

  if (items.length === 0) {
    const empty = document.createElement("li");
    empty.textContent = "No reviews yet.";
    items.push(empty);
  }
  list.replaceChildren(...items);
}

//clear all filters without changing the sort order
$("#clear-all").addEventListener("click", () => {
  nameFilter.value = "";
  lowPrice.value = "";
  hiPrice.value = "";
  rating.querySelector('input[value="0"]').checked = true;
  categoryFilter.querySelectorAll("input:checked").forEach((checkbox) => {
    checkbox.checked = false;
  });
  updateBrowse();
});

//open the selected product from its image or title
async function openProduct(e) {
  const link = e.target.closest("[data-product-id]");
  if (!link) return;

  e.preventDefault();
  const request = ++productRequest;
  $("#loading").hidden = false;
  $("#load-error").hidden = true;

  try {
    const product = await getProduct(link.dataset.productId);
    if (request !== productRequest) return;

    $("#product-image").src = product.images[0];
    $("#product-image").alt = product.title;
    $("#product-brand").textContent = product.brand || "";
    $("#product-title").textContent = product.title;
    $("#product-sku").textContent = product.sku;
    $("#product-rating").textContent =
      starString(product.rating) + " " + product.rating;
    $("#product-price").textContent = "CAD$" + product.price.toFixed(2);
    $("#product-stock").textContent = product.availabilityStatus;
    $("#product-description").textContent = product.description;
    $("#product-quantity").value = 1;
    $("#breadcrumb").textContent =
      "Home > " + product.category + " > " + product.title;
    $("#product-tags").replaceChildren(
      ...product.tags.map((tag) => {
        const pill = document.createElement("span");
        pill.classList.add("pill");
        pill.textContent = tag;
        return pill;
      }),
    );
    renderReviews(product.reviews);
    renderSpecs(product);
    selectProductTab(productTabs[0]);
    selectedProduct = product;
    showView("singleproduct");
  } catch (error) {
    if (request !== productRequest) return;
    console.error("Could not load product:", error);
    $("#load-error").textContent =
      "Could not load the product. Please try again.";
    $("#load-error").hidden = false;
  } finally {
    if (request === productRequest) $("#loading").hidden = true;
  }
}

grid.addEventListener("click", openProduct);
$("#featured").addEventListener("click", openProduct);

// Opens the product image full size in a dialog
$("#product-image").addEventListener("click", () => {
  $("#image-dialog-img").src = $("#product-image").src;
  $("#image-dialog-img").alt = $("#product-image").alt;
  $("#image-dialog").showModal();
});

$("#add-to-cart").addEventListener("click", () => {
  if (!selectedProduct) {
    toast("Select a product before adding it to the cart.");
    return;
  }

  const quantityInput = $("#product-quantity");
  const quantity = Number(quantityInput.value);
  if (
    quantityInput.value === "" ||
    !Number.isSafeInteger(quantity) ||
    quantity < 1
  ) {
    toast("Enter a whole quantity of at least 1.");
    quantityInput.focus();
    return;
  }

  state.cart.add(selectedProduct.id, quantity);
  toast(selectedProduct.title + " added to cart");
});

//update filtered results
function updateBrowse() {
  const name = nameFilter.value.toLowerCase();
  //check for rating
  const checkedRadio = $("#filter-rating :checked");
  const checkedVal = Number(checkedRadio.value);
  //check for pricing
  const lPrice = lowPrice.value;
  const hPrice = hiPrice.value;
  //category filter check
  const checkedCategory = categoryFilter.querySelectorAll("input:checked");
  const checkedCategoryArray = Array.from(checkedCategory);
  const mapped = checkedCategoryArray.map((checkbox) => checkbox.value);
  console.log(mapped);
  //create new filtered our array based on the name and rating  and pricing
  const filtered = productsCopy.filter((product) => {
    return (
      product.title.toLowerCase().includes(name) &&
      product.rating >= checkedVal &&
      (lPrice === "" || product.price > Number(lPrice)) &&
      (hPrice === "" || product.price < Number(hPrice)) &&
      (mapped.length === 0 || mapped.includes(product.category))
    );
  });

  //active filters
  const current_filters = $("#current-filters");
  current_filters.replaceChildren();
  if (name) {
    const current_button = document.createElement("button");
    current_button.textContent = name;
    current_button.classList.add("filter-tag");
    current_filters.appendChild(current_button);
    current_button.addEventListener("click", (e) => {
      nameFilter.value = "";
      updateBrowse();
    });
  }

  checkedCategoryArray.forEach((checkbox) => {
    const category_button = document.createElement("button");
    category_button.textContent = checkbox.value;
    category_button.classList.add("filter-tag");
    current_filters.appendChild(category_button);
    category_button.addEventListener("click", (e) => {
      checkbox.checked = false;
      updateBrowse();
    });
  });

  if (checkedVal > 0) {
    const valButton = document.createElement("button");
    valButton.textContent = checkedVal + " & up";
    valButton.classList.add("filter-tag");
    current_filters.appendChild(valButton);
    valButton.addEventListener("click", (e) => {
      let anyRating = rating.querySelector('input[value="0"]');
      anyRating.checked = true;
      updateBrowse();
    });
  }

  if (lPrice !== "") {
    const lowPriceButton = document.createElement("button");
    lowPriceButton.textContent = "Over $" + lPrice;
    lowPriceButton.classList.add("filter-tag");
    current_filters.appendChild(lowPriceButton);
    lowPriceButton.addEventListener("click", () => {
      lowPrice.value = "";
      updateBrowse();
    });
  }

  if (hPrice !== "") {
    const hiPriceButton = document.createElement("button");
    hiPriceButton.textContent = "Under $" + hPrice;
    hiPriceButton.classList.add("filter-tag");
    current_filters.appendChild(hiPriceButton);
    hiPriceButton.addEventListener("click", () => {
      hiPrice.value = "";
      updateBrowse();
    });
  }

  //check for sort option
  const val = sort.value;
  console.log(val);
  //val check has to be string
  if (val === "price") {
    filtered.sort((a, b) => a.price - b.price);
  }
  if (val === "category") {
    filtered.sort((a, b) => a.category.localeCompare(b.category));
    //localCompare compares text
  }
  if (val === "name") {
    filtered.sort((a, b) => a.title.localeCompare(b.title));
  }

  renderProducts(filtered);
}
