// Shop filters are combined into a single product list.
$("#shop-hero").innerHTML = art("hero");
const categories = [
  "all",
  "vases",
  "tableware",
  "candles",
  "botanicals",
  "sets",
];
const params = new URLSearchParams(location.search);
let category = categories.includes(params.get("cat"))
  ? params.get("cat")
  : "all";
const categoryBar = $("#categories");
categoryBar.innerHTML = categories
  .map((cat) => {
    const count =
      cat === "all"
        ? products.length
        : products.filter((p) => p.category === cat).length;
    return (
      '<button class="filter-button" data-category="' +
      cat +
      '">' +
      cat +
      " " +
      count +
      "</button>"
    );
  })
  .join("");

function highlight(text, term) {
  if (!term) return escapeHTML(text);
  const lower = text.toLowerCase();
  let output = "",
    start = 0,
    index;
  while ((index = lower.indexOf(term, start)) !== -1) {
    output +=
      escapeHTML(text.slice(start, index)) +
      "<mark>" +
      escapeHTML(text.slice(index, index + term.length)) +
      "</mark>";
    start = index + term.length;
  }
  return output + escapeHTML(text.slice(start));
}

function renderProducts() {
  const query = $("#search").value.trim().toLowerCase();
  const max = Number($("#max-price").value);
  const wishOnly = $("#wishlist-only").checked;
  const results = products.filter(
    (p) =>
      (category === "all" || p.category === category) &&
      (p.name + " " + p.category + " " + p.description)
        .toLowerCase()
        .includes(query) &&
      p.price <= max &&
      (!wishOnly || wishlist.includes(p.id)),
  );
  const sort = $("#sort").value;
  if (sort === "price-low") results.sort((a, b) => a.price - b.price);
  if (sort === "price-high") results.sort((a, b) => b.price - a.price);
  if (sort === "rating") results.sort((a, b) => b.rating - a.rating);
  if (sort === "name") results.sort((a, b) => a.name.localeCompare(b.name));

  $$("[data-category]").forEach((button) => {
    const active = button.dataset.category === category;
    button.classList.toggle("active", active);
    button.setAttribute("aria-pressed", String(active));
  });
  $("#price-label").textContent = money(max);
  $("#wish-count").textContent = wishlist.length;
  $("#result-count").textContent =
    results.length + " of " + products.length + " pieces";
  $("#empty-state").hidden = results.length > 0;

  // Each object becomes an HTML product card. No cards are hard-coded.
  $("#product-grid").innerHTML = results
    .map((p) => {
      const saved = wishlist.includes(p.id);
      return (
        '<article class="product-card flex flex-col"><div class="product-art relative bg-mist">' +
        art(p.art) +
        (p.badge ? '<span class="product-badge">' + p.badge + "</span>" : "") +
        '<button class="heart ' +
        (saved ? "saved" : "") +
        '" data-wish="' +
        p.id +
        '" aria-label="Wishlist ' +
        p.name +
        '" aria-pressed="' +
        saved +
        '">' +
        (saved ? "♥" : "♡") +
        "</button></div>" +
        '<div class="p-5 flex flex-col flex-1"><div class="flex justify-between eyebrow"><span>' +
        highlight(p.category, query) +
        '</span><span class="text-citrus">★ ' +
        p.rating +
        '</span></div><h2 class="mt-3">' +
        highlight(p.name, query) +
        '</h2><p class="muted mt-2 mb-6 flex-1">' +
        highlight(p.description, query) +
        '</p><div class="flex flex-wrap items-center justify-between gap-3"><strong class="stat">' +
        money(p.price) +
        '</strong><div class="flex gap-2"><button class="btn light" data-view="' +
        p.id +
        '">View</button><button class="btn" data-add="' +
        p.id +
        '">Add</button></div></div></div></article>'
      );
    })
    .join("");
}

categoryBar.addEventListener("click", (event) => {
  const button = event.target.closest("[data-category]");
  if (!button) return;
  category = button.dataset.category;
  renderProducts();
});
$("#search").addEventListener("input", renderProducts);
$("#max-price").addEventListener("input", renderProducts);
$("#sort").addEventListener("change", renderProducts);
$("#wishlist-only").addEventListener("change", renderProducts);
$("#clear-filters").addEventListener("click", () => {
  category = "all";
  $("#search").value = "";
  $("#sort").value = "featured";
  $("#max-price").value = "100";
  $("#wishlist-only").checked = false;
  renderProducts();
});

// Event delegation also works for cards that are generated again after filtering.
$("#product-grid").addEventListener("click", (event) => {
  const wish = event.target.closest("[data-wish]");
  const view = event.target.closest("[data-view]");
  if (wish) toggleWishlist(wish.dataset.wish);
  if (view) openView(view.dataset.view);
});

const modal = $("#quick-view");
let currentProduct = null;
let quantity = 1;
function updateView() {
  if (!currentProduct) return;
  $("#modal-qty").textContent = quantity;
  $("#modal-minus").disabled = quantity <= 1;
  $("#modal-add").textContent =
    "Add — " + money(currentProduct.price * quantity);
  const saved = wishlist.includes(currentProduct.id);
  $("#modal-wish").textContent = saved ? "♥" : "♡";
  $("#modal-wish").setAttribute("aria-pressed", String(saved));
}
function openView(id) {
  currentProduct = getProduct(id);
  if (!currentProduct) return;
  quantity = 1;
  const p = currentProduct;
  $("#modal-art").innerHTML = art(p.art);
  $("#modal-title").textContent = p.name;
  $("#modal-price").textContent = money(p.price);
  $("#modal-rating").textContent = "★ " + p.rating;
  $("#modal-category").textContent = p.category;
  $("#modal-description").textContent = p.description;
  $("#modal-size").textContent = p.size;
  $("#modal-material").textContent = p.material;
  updateView();
  if (!modal.open) modal.showModal();
}
$("#modal-minus").addEventListener("click", () => {
  quantity = Math.max(1, quantity - 1);
  updateView();
});
$("#modal-plus").addEventListener("click", () => {
  quantity++;
  updateView();
});
$("#modal-add").addEventListener("click", () => {
  addToBag(currentProduct.id, quantity);
  modal.close();
});
$("#modal-wish").addEventListener("click", () =>
  toggleWishlist(currentProduct.id),
);
$("#close-view").addEventListener("click", () => modal.close());
modal.addEventListener("click", (event) => {
  if (event.target === modal) modal.close();
});
document.addEventListener("wishlist-change", () => {
  renderProducts();
  updateView();
});
renderProducts();
if (params.has("product")) openView(params.get("product"));
