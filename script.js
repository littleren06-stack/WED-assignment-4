// 1. Data Structure
const PRODUCTS = [
  { id: "phone", name: "iPhone", category: "Phone", price: 5999, img: "./assets/iphone.jpg.jpeg", tag: "New", desc: "A modern smartphone with powerful performance." },
  { id: "laptop", name: "MacBook", category: "Laptop", price: 7899, img: "./assets/Macbook.jpg.jpeg", tag: "Popular", desc: "A lightweight and powerful laptop." },
  { id: "watch", name: "Apple Watch", category: "Watch", price: 299, img: "./assets/apple watch.jpg.jpeg", tag: "Fitness", desc: "A smart watch for fitness and health." },
  { id: "earbuds", name: "Wireless Earbuds", category: "Audio", price: 199, img: "./assets/earbuds.jpg.jpeg", tag: "Best value", desc: "Clear sound and comfortable fit." },
  { id: "accessory", name: "USB-C Adapter", category: "Accessories", price: 29, img: "./assets/adapter.jpg.jpeg", tag: "Essential", desc: "Connect your devices easily." }
];

// 2. LOCAL STORAGE (Requirement for 10 marks)
// This loads the saved cart when the page opens
let cart = JSON.parse(localStorage.getItem("apple_cart_data")) || [];

function saveCart() {
  localStorage.setItem("apple_cart_data", JSON.stringify(cart));
}

// UI Elements
const productGrid = document.getElementById("productGrid");
const cartCount = document.getElementById("cartCount");
const cartItems = document.getElementById("cartItems");
const cartSubtotal = document.getElementById("cartSubtotal");
const searchInput = document.getElementById("searchInput");
const sortSelect = document.getElementById("sortSelect");

function money(n) { return "RM" + n.toLocaleString(); }

// 3. Render Products to UI
function renderProducts(list) {
  if (!productGrid) return;
  productGrid.innerHTML = "";
  list.forEach(p => {
    const col = document.createElement("div");
    col.className = "col-sm-6 col-lg-4 col-xl-3";
    col.innerHTML = `
      <div class="product-card h-100">
        <img src="${p.img}" alt="${p.name}">
        <div class="p-3">
          <div class="d-flex justify-content-between align-items-start gap-2">
            <div>
              <h6 class="fw-semibold mb-1">${p.name}</h6>
              <div class="text-muted small">${p.category}</div>
            </div>
            <span class="badge badge-soft rounded-pill">${p.tag}</span>
          </div>
          <div class="d-flex justify-content-between align-items-center mt-3">
            <div class="price">${money(p.price)}</div>
            <div class="btn-group">
              <button class="btn btn-outline-dark btn-sm" data-action="details" data-id="${p.id}">Details</button>
              <button class="btn btn-brand btn-sm" data-action="add" data-id="${p.id}"><i class="bi bi-plus-lg"></i></button>
            </div>
          </div>
        </div>
      </div>`;
    productGrid.appendChild(col);
  });
}

// 4. Update Cart UI
function updateCartUI() {
  cartCount.textContent = cart.reduce((sum, item) => sum + item.qty, 0);
  const subtotal = cart.reduce((sum, item) => sum + item.qty * item.price, 0);
  cartSubtotal.textContent = money(subtotal);

  if (cart.length === 0) {
    cartItems.innerHTML = '<p class="text-muted mb-0">No items yet.</p>';
  } else {
    cartItems.innerHTML = "";
    cart.forEach(item => {
      const row = document.createElement("div");
      row.className = "d-flex gap-3 align-items-center";
      row.innerHTML = `
        <img src="${item.img}" class="rounded-3 border" style="width:64px;height:64px;object-fit:cover">
        <div class="flex-grow-1">
          <div class="fw-semibold">${item.name}</div>
          <div class="text-muted small">${money(item.price)} • Qty: ${item.qty}</div>
        </div>
        <button class="btn btn-outline-dark btn-sm" data-action="remove" data-id="${item.id}"><i class="bi bi-dash-lg"></i></button>`;
      cartItems.appendChild(row);
    });
  }
  saveCart(); 
}

// 5. VALIDATION (Requirement for 10 marks)
document.getElementById("newsletterForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const emailInput = document.getElementById("newsletterEmail");
  const emailValue = emailInput.value.trim();
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!emailValue) {
    alert("Please enter an email address.");
  } else if (!emailPattern.test(emailValue)) {
    alert("Please enter a valid email (example@mail.com).");
  } else {
    alert("Success! You are subscribed.");
    e.target.reset();
  }
});

// Cart Logic
function addToCart(id) {
  const p = PRODUCTS.find(x => x.id === id);
  const existing = cart.find(x => x.id === id);
  if (existing) { existing.qty += 1; } else { cart.push({ ...p, qty: 1 }); }
  updateCartUI();
}

function removeFromCart(id) {
  const idx = cart.findIndex(x => x.id === id);
  if (idx < 0) return;
  cart[idx].qty -= 1;
  if (cart[idx].qty <= 0) cart.splice(idx, 1);
  updateCartUI();
}

// Event Listeners
productGrid.addEventListener("click", (e) => {
  const btn = e.target.closest("[data-action]");
  if (!btn) return;
  const id = btn.getAttribute("data-id");
  const action = btn.getAttribute("data-action");

  if (action === "add") addToCart(id);
  if (action === "details") {
    const p = PRODUCTS.find(x => x.id === id);
    document.getElementById("modalTitle").textContent = p.name;
    document.getElementById("modalImg").src = p.img;
    document.getElementById("modalPrice").textContent = money(p.price);
    document.getElementById("modalDesc").textContent = p.desc;
    new bootstrap.Modal(document.getElementById("productModal")).show();
  }
});

cartItems.addEventListener("click", (e) => {
  const btn = e.target.closest("button");
  if (btn && btn.getAttribute("data-action") === "remove") {
    removeFromCart(btn.getAttribute("data-id"));
  }
});

document.getElementById("clearCartBtn").addEventListener("click", () => {
  cart = [];
  updateCartUI();
});

// Search & Sort
function applyFilters() {
  const q = searchInput.value.toLowerCase();
  let list = PRODUCTS.filter(p => p.name.toLowerCase().includes(q) || p.category.toLowerCase().includes(q));
  if (sortSelect.value === "priceLow") list.sort((a, b) => a.price - b.price);
  if (sortSelect.value === "priceHigh") list.sort((a, b) => b.price - a.price);
  renderProducts(list);
}

searchInput.addEventListener("input", applyFilters);
sortSelect.addEventListener("change", applyFilters);

// Start
renderProducts(PRODUCTS);
updateCartUI();