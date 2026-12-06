/* =========================================================
   KOPI KENANGAN SENJA — interaksi, keranjang, dan checkout
   ========================================================= */

// Nomor WhatsApp tujuan pesanan: ganti dengan nomor kedai, format 62xxxxxxxxxxx.
const WHATSAPP_NUMBER = "6285702231382";

// Data produk utama. Nama, harga, deskripsi, dan gambar dapat disesuaikan.
const products = [
  {
    id: 1,
    name: "Espresso",
    category: "COFFEE",
    price: 15000,
    description: "Kopi pekat dengan karakter rasa yang kuat dan aroma khas.",
    image: "1.jpg",
  },
  {
    id: 2,
    name: "Cappuccino",
    category: "COFFEE",
    price: 25000,
    description: "Espresso dengan susu steamed dan foam yang lembut.",
    image: "2.jpg",
  },
  {
    id: 3,
    name: "Cafe Latte",
    category: "COFFEE",
    price: 20000,
    description: "Kopi susu dengan rasa seimbang dan tekstur creamy.",
    image: "3.jpg",
  },
  {
    id: 4,
    name: "Americano",
    category: "COFFEE",
    price: 18000,
    description: "Espresso yang dipadukan dengan air untuk rasa ringan.",
    image: "4.jpg",
  },
  {
    id: 5,
    name: "Caramel Latte",
    category: "SIGNATURE",
    price: 28000,
    description: "Latte lembut dengan sentuhan manis karamel.",
    image: "5.jpg",
  },
  {
    id: 6,
    name: "Mocha",
    category: "SIGNATURE",
    price: 27000,
    description: "Perpaduan kopi, susu, dan cokelat yang nikmat.",
    image: "6.jpg",
  },
];

const rupiah = (value) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(value);

const cart = new Map();
const productGrid = document.getElementById("product-grid");
const cartDrawer = document.getElementById("cart-drawer");
const cartItems = document.getElementById("cart-items");
const cartEmpty = document.getElementById("cart-empty");
const cartSummary = document.getElementById("cart-summary");
const cartCount = document.getElementById("cart-count");
const cartTotal = document.getElementById("cart-total");
const toast = document.getElementById("toast");
let toastTimer;

// Menampilkan daftar produk dan tombol detail/tambah keranjang.
function renderProducts(list = products) {
  // Kartu dan src gambar produk dikelola langsung di index.html.
  // JavaScript hanya memfilter kartu yang sudah ada agar gambar mudah diganti lewat HTML.
  const visibleIds = new Set(list.map((product) => String(product.id)));
  const cards = productGrid.querySelectorAll("[data-product-card]");
  cards.forEach((card) => {
    card.hidden = !visibleIds.has(card.dataset.productCard);
  });

  let emptyMessage = productGrid.querySelector(".no-products-message");
  if (list.length === 0) {
    if (!emptyMessage) {
      emptyMessage = document.createElement("p");
      emptyMessage.className = "no-products-message";
      emptyMessage.textContent = "Produk tidak ditemukan.";
      productGrid.appendChild(emptyMessage);
    }
    emptyMessage.hidden = false;
  } else if (emptyMessage) {
    emptyMessage.hidden = true;
  }
}

// Menghitung jumlah seluruh barang dan total harga keranjang.
function getCartQuantity() {
  return [...cart.values()].reduce((sum, item) => sum + item.quantity, 0);
}
function getCartTotal() {
  return [...cart.values()].reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
  );
}

// Memperbarui tampilan isi keranjang setelah ada perubahan.
function renderCart() {
  const items = [...cart.values()];
  const quantity = getCartQuantity();
  const total = getCartTotal();
  cartCount.textContent = quantity;
  cartEmpty.hidden = items.length > 0;
  cartSummary.hidden = items.length === 0;
  cartTotal.textContent = rupiah(total);

  cartItems.innerHTML = items
    .map(
      (item) => `
    <div class="cart-row">
      <div class="cart-thumb">
        <img src="${item.image}" alt="" onerror="this.style.display='none'; this.parentElement.textContent='☕'">
      </div>
      <div>
        <h3>${item.name}</h3>
        <p>${rupiah(item.price)} · ${rupiah(item.price * item.quantity)}</p>
        <div class="qty-controls">
          <button type="button" data-decrease="${item.id}" aria-label="Kurangi ${item.name}">−</button>
          <span>${item.quantity}</span>
          <button type="button" data-increase="${item.id}" aria-label="Tambah ${item.name}">+</button>
          <button type="button" class="remove-item" data-remove="${item.id}">Hapus</button>
        </div>
      </div>
    </div>`,
    )
    .join("");
}

// Menambah produk atau menaikkan kuantitas produk yang sudah ada.
function addToCart(id) {
  const product = products.find((item) => item.id === Number(id));
  if (!product) return;
  const current = cart.get(product.id);
  const imageFromHtml = productGrid
    .querySelector(`[data-product-card="${product.id}"] img`)
    ?.getAttribute("src");
  cart.set(product.id, {
    ...product,
    image: imageFromHtml || `img/products/${product.image}`,
    quantity: current ? current.quantity + 1 : 1,
  });
  renderCart();
  showToast(`${product.name} ditambahkan ke keranjang`);
}

// Mengubah jumlah produk, atau menghapus produk saat jumlahnya habis.
function changeQuantity(id, amount) {
  const item = cart.get(Number(id));
  if (!item) return;
  item.quantity += amount;
  if (item.quantity <= 0) cart.delete(Number(id));
  renderCart();
}

// Membuka dan menutup panel keranjang dari sisi kanan layar.
function openCart() {
  document.body.classList.add("drawer-open");
  cartDrawer.setAttribute("aria-hidden", "false");
}
function closeCart() {
  document.body.classList.remove("drawer-open");
  cartDrawer.setAttribute("aria-hidden", "true");
}

// Menampilkan pemberitahuan singkat setelah aksi pengguna.
function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2200);
}

// Menampilkan detail produk pada dialog.
function showProductDetail(id) {
  const product = products.find((item) => item.id === Number(id));
  if (!product) return;
  const imageFromHtml = productGrid
    .querySelector(`[data-product-card="${product.id}"] img`)
    ?.getAttribute("src") || `img/products/${product.image}`;
  document.getElementById("dialog-content").innerHTML = `
    <div class="dialog-image">
      <img src="${imageFromHtml}" alt="${product.name}" onerror="this.style.display='none'">
    </div>
    <span class="eyebrow">${product.category}</span>
    <h2>${product.name}</h2>
    <p>${product.description}</p>
    <strong class="product-price">${rupiah(product.price)}</strong>
    <p><button class="button button-primary" type="button" data-dialog-add="${product.id}">Tambah ke keranjang</button></p>`;
  document.getElementById("product-dialog").showModal();
}

// Menyusun detail pesanan dan membuka WhatsApp untuk konfirmasi order.
function sendWhatsAppOrder(event) {
  event.preventDefault();
  if (cart.size === 0) return showToast("Keranjang masih kosong.");

  const name = document.getElementById("customer-name").value.trim();
  const phone = document.getElementById("customer-phone").value.trim();
  const note = document.getElementById("customer-note").value.trim();
  if (!name || !phone) return showToast("Lengkapi nama dan nomor WhatsApp.");

  const lines = [...cart.values()].map(
    (item, index) =>
      `${index + 1}. ${item.name} x${item.quantity} — ${rupiah(item.price * item.quantity)}`,
  );
  const message = [
    "Halo Kopi Kenangan Senja, saya ingin memesan:",
    "",
    `Nama: ${name}`,
    `No. WhatsApp: ${phone}`,
    "",
    "Detail pesanan:",
    ...lines,
    "",
    `Total: ${rupiah(getCartTotal())}`,
    `Catatan: ${note || "-"}`,
    "",
    "Mohon konfirmasi ketersediaan dan pesanan saya. Terima kasih.",
  ].join("\n");

  // WhatsApp hanya menyiapkan pesan order; pembayaran dikonfirmasi oleh pihak kedai.
  const destination = WHATSAPP_NUMBER.replace(/\D/g, "");
  if (destination.length < 10) {
    showToast("Nomor WhatsApp kedai belum diatur di js/script.js.");
    return;
  }
  window.open(
    `https://wa.me/${destination}?text=${encodeURIComponent(message)}`,
    "_blank",
    "noopener",
  );
}

// Event delegation untuk tombol produk dan keranjang yang dibuat secara dinamis.
document.addEventListener("click", (event) => {
  const target = event.target.closest("button");
  if (!target) return;
  if (target.dataset.add) addToCart(target.dataset.add);
  if (target.dataset.detail) showProductDetail(target.dataset.detail);
  if (target.dataset.increase) changeQuantity(target.dataset.increase, 1);
  if (target.dataset.decrease) changeQuantity(target.dataset.decrease, -1);
  if (target.dataset.remove) {
    cart.delete(Number(target.dataset.remove));
    renderCart();
  }
  if (target.dataset.dialogAdd) {
    addToCart(target.dataset.dialogAdd);
    document.getElementById("product-dialog").close();
  }
});

// Inisialisasi menu, pencarian, keranjang, dan formulir checkout.
document.addEventListener("DOMContentLoaded", () => {
  renderProducts();
  renderCart();
  document.getElementById("year").textContent = new Date().getFullYear();

  document.getElementById("cart-toggle").addEventListener("click", openCart);
  document.getElementById("cart-close").addEventListener("click", closeCart);
  document
    .getElementById("drawer-backdrop")
    .addEventListener("click", closeCart);
  document
    .getElementById("checkout-form")
    .addEventListener("submit", sendWhatsAppOrder);
  document
    .getElementById("dialog-close")
    .addEventListener("click", () =>
      document.getElementById("product-dialog").close(),
    );

  const menuToggle = document.getElementById("menu-toggle");
  const navLinks = document.getElementById("nav-links");
  menuToggle.addEventListener("click", () => {
    const opened = navLinks.classList.toggle("open");
    menuToggle.setAttribute("aria-expanded", String(opened));
  });
  navLinks.querySelectorAll("a").forEach((link) =>
    link.addEventListener("click", () => {
      navLinks.classList.remove("open");
      menuToggle.setAttribute("aria-expanded", "false");
    }),
  );

  const searchPanel = document.getElementById("search-panel");
  const searchInput = document.getElementById("search-input");
  document.getElementById("search-toggle").addEventListener("click", () => {
    searchPanel.hidden = !searchPanel.hidden;
    if (!searchPanel.hidden) searchInput.focus();
  });
  searchInput.addEventListener("input", () => {
    const query = searchInput.value.toLocaleLowerCase("id");
    renderProducts(
      products.filter((item) =>
        `${item.name} ${item.category} ${item.description}`
          .toLocaleLowerCase("id")
          .includes(query),
      ),
    );
  });
});
