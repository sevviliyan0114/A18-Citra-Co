// Shared storage and UI. All pages load products.js before this file.

const storage = {
  read(key, fallback = []) {
    try {
      const value = JSON.parse(localStorage.getItem("citra-" + key));
      return Array.isArray(value) ? value : fallback;
    } catch {
      return fallback;
    }
  },

  write(key, value) {
    try {
      localStorage.setItem("citra-" + key, JSON.stringify(value));
      return true;
    } catch {
      toast("Storage is unavailable. Changes may not survive refresh.", true);
      return false;
    }
  },
};

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];

let bag = storage
  .read("bag")
  .filter(
    (row) =>
      getProduct(row.id) && Number.isInteger(row.quantity) && row.quantity > 0,
  );

let wishlist = storage.read("wishlist").filter((id) => getProduct(id));

// Toast notifications

function toast(message, error = false) {
  const note = document.createElement("div");
  note.className = "toast" + (error ? " error" : "");
  note.textContent = message;

  $("#toasts").append(note);

  setTimeout(() => note.remove(), 3800);
}

// Wishlist functionality

function toggleWishlist(id) {
  if (wishlist.includes(id)) {
    wishlist = wishlist.filter((item) => item !== id);
    toast("Removed from wishlist.");
  } else {
    wishlist.push(id);
    toast("Saved to your wishlist.");
  }

  storage.write("wishlist", wishlist);
  document.dispatchEvent(new Event("wishlist-change"));
}

// Shopping bag functionality

function addToBag(id, quantity = 1, finish = "") {
  const product = getProduct(id);

  if (!product) return;

  const existing = bag.find(
    (row) => row.id === id && row.finish === finish,
  );

  if (existing) {
    existing.quantity += quantity;
  } else {
    bag.push({ id, quantity, finish });
  }

  saveBag();
  toast(product.name + " added to your bag.");
}

function saveBag() {
  storage.write("bag", bag);
  renderBag();
}

function renderBag() {
  const count = bag.reduce(
    (sum, row) => sum + row.quantity,
    0,
  );

  const subtotal = bag.reduce(
    (sum, row) => sum + getProduct(row.id).price * row.quantity,
    0,
  );

  $$("[data-bag-count]").forEach(
    (el) => (el.textContent = count),
  );

  $("#bag-subtotal").textContent = money(subtotal);

  $("#shipping-label").textContent =
    subtotal >= 80
      ? "Yay! Your order ships free."
      : money(80 - subtotal) + " away from free shipping.";

  $("#shipping-progress").value = Math.min(80, subtotal);

  $("#checkout").disabled = !bag.length;

  $("#bag-items").innerHTML = bag.length
    ? bag
        .map((row, index) => {
          const p = getProduct(row.id);

          return (
            '<article class="bag-row"><div class="bag-art">' +
            art(p.art) +
            "</div><div><h3>" +
            p.name +
            '</h3><p class="muted">' +
            p.category +
            (row.finish ? " · " + escapeHTML(row.finish) : "") +
            '</p><div class="flex items-center gap-2 mt-2"><button data-bag-action="minus" data-index="' +
            index +
            '" aria-label="Decrease quantity">−</button><span>' +
            row.quantity +
            '</span><button data-bag-action="plus" data-index="' +
            index +
            '" aria-label="Increase quantity">+</button></div></div><div class="text-right"><button data-bag-action="remove" data-index="' +
            index +
            '" aria-label="Remove item">×</button><p class="text-citrus mt-2">' +
            money(p.price * row.quantity) +
            "</p></div></article>"
          );
        })
        .join("")
    : '<p class="muted py-6">Your bag is empty. Find something you love in the shop.</p>';
}

// Escape HTML special characters

function escapeHTML(value) {
  const el = document.createElement("span");

  el.textContent = value;

  return el.innerHTML
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

// Shopping bag drawer

const drawer = $("#bag-drawer");
const backdrop = $("#bag-backdrop");

let lastBagFocus;

function openBag() {
  lastBagFocus = document.activeElement;

  backdrop.hidden = false;
  drawer.classList.add("is-open");
  drawer.inert = false;
  drawer.setAttribute("aria-hidden", "false");

  document.body.classList.add("locked");

  $("#close-bag").focus();
}

function closeBag() {
  if (!drawer.classList.contains("is-open")) return;

  drawer.classList.remove("is-open");
  drawer.inert = true;
  drawer.setAttribute("aria-hidden", "true");

  backdrop.hidden = true;

  document.body.classList.remove("locked");

  lastBagFocus?.focus();
}

$("#open-bag").addEventListener("click", openBag);

$("#close-bag").addEventListener("click", closeBag);

$("#continue-shopping").addEventListener("click", closeBag);

backdrop.addEventListener("click", closeBag);

// Quantity and remove item controls

$("#bag-items").addEventListener("click", (event) => {
  const button = event.target.closest("[data-bag-action]");

  if (!button) return;

  const index = Number(button.dataset.index);
  const row = bag[index];

  if (!row) return;

  const action = button.dataset.bagAction;

  if (action === "plus") row.quantity++;

  if (action === "minus") row.quantity--;

  if (action === "remove" || row.quantity < 1) {
    bag.splice(index, 1);
  }

  saveBag();

  toast(
    action === "remove" || row.quantity < 1
      ? "Item removed."
      : "Bag updated.",
  );
});

// Checkout

$("#checkout").addEventListener("click", () => {
  if (!bag.length) return;

  const order = "CIT-" + Date.now().toString().slice(-7);

  bag = [];

  saveBag();
  closeBag();

  toast("Thank you! Your demo order number is " + order);
});

// Add-to-bag event delegation

document.addEventListener("click", (event) => {
  const button = event.target.closest("[data-add]");

  if (button) {
    addToBag(
      button.dataset.add,
      Number(button.dataset.quantity || 1),
      button.dataset.finish || "",
    );
  }
});

// Mobile navigation

const menuButton = $("#menu-toggle");
const mobileMenu = $("#mobile-menu");

// Close mobile menu and update accessibility attributes

function closeMenu() {
  mobileMenu.hidden = true;

  menuButton.textContent = "☰";

  menuButton.setAttribute("aria-expanded", "false");

  menuButton.setAttribute(
    "aria-label",
    "Open navigation menu",
  );
}

// Open and close mobile menu

menuButton.addEventListener("click", () => {
  if (!mobileMenu.hidden) return closeMenu();

  mobileMenu.hidden = false;

  menuButton.textContent = "×";

  menuButton.setAttribute("aria-expanded", "true");

  menuButton.setAttribute(
    "aria-label",
    "Close navigation menu",
  );
});

// Close menu when a navigation link is selected

mobileMenu.addEventListener("click", (event) => {
  if (event.target.closest("a")) closeMenu();
});

// Close mobile menu when switching to desktop

window.addEventListener("resize", () => {
  if (window.innerWidth >= 1024) closeMenu();
});

// Initialize mobile menu

closeMenu();

// Keyboard accessibility for shopping bag and navigation

document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") return;

  if (drawer.classList.contains("is-open")) {
    closeBag();
  } else if (!mobileMenu.hidden) {
    closeMenu();
    menuButton.focus();
  }
});

// Back-to-top button

window.addEventListener(
  "scroll",
  () => {
    $("#back-top").hidden = window.scrollY < 400;
  },
  { passive: true },
);

$("#back-top").addEventListener("click", () =>
  window.scrollTo({
    top: 0,
    behavior: "smooth",
  }),
);

// Dynamic footer year

$("#year").textContent = new Date().getFullYear();

// Render shopping bag on page load

renderBag();

// Reveal sections when they enter the viewport

if (
  "IntersectionObserver" in window &&
  !matchMedia("(prefers-reduced-motion: reduce)").matches
) {
  const reveal = new IntersectionObserver(
    (entries) =>
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("revealed");
          reveal.unobserve(entry.target);
        }
      }),
    { threshold: 0.08 },
  );

  $$("[data-reveal]").forEach((section) => {
    section.classList.add("will-reveal");
    reveal.observe(section);
  });
}