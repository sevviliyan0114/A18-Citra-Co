// Home page: update the greeting, illustrations, sliders and newsletter.
const hour = new Date().getHours();
const greeting =
  hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
$("#greeting").textContent =
  greeting + " · Autumn edit " + new Date().getFullYear();
$("#years-making").textContent = new Date().getFullYear() - 2019;

$("#hero-art").innerHTML = art("hero");
$("#slices-art").innerHTML = art("slices");
$("#bowl-art").innerHTML = art("bowl");
$("#display-art").innerHTML = art("column");
$("#pick-art").innerHTML = art("bud", "studio-pick");
$("#set-art").innerHTML = art("set");

// One function handles the selected swatch, accessible state and label.
function setupSwatches(container, key, label, target, suffix = "") {
  const buttons = [...container.querySelectorAll("button")];
  buttons.forEach((button) =>
    button.addEventListener("click", () => {
      const name = button.dataset[key];
      buttons.forEach((item) => {
        item.classList.toggle("selected", item === button);
        item.setAttribute("aria-pressed", String(item === button));
      });
      target.dataset.color = name.toLowerCase();
      label.textContent = name + suffix;
      if (key === "finish") $("#add-pick").dataset.finish = name;
    }),
  );
}
setupSwatches(
  $("#hero-swatches"),
  "glaze",
  $("#glaze-label"),
  $("#hero-art"),
  " glaze · 3 finishes",
);
setupSwatches(
  $("#pick-swatches"),
  "finish",
  $("#finish-label"),
  $("#pick-art"),
);

// Counters start only when the stats section is visible.
function countUp() {
  $$("[data-counter]").forEach((el) => {
    const target = Number(el.dataset.counter);
    const start = performance.now();
    function frame(now) {
      const progress = Math.min(1, (now - start) / 1100);
      el.textContent =
        Math.round(target * progress) +
        (progress === 1 ? el.dataset.suffix : "");
      if (progress < 1) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  });
}
if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver((entries) => {
    if (entries[0].isIntersecting) {
      countUp();
      observer.disconnect();
    }
  });
  observer.observe($("#stats"));
} else countUp();

// Carousel data and index; modulo wraps around at either end.
const testimonials = [
  ["The little vase brings a lovely warmth to my desk.", "Amara L., Kandy"],
  [
    "Beautifully wrapped, and the dried orange peel in the box smelled amazing. A gift that felt like a hug.",
    "Nimal P., Galle",
  ],
  ["Our morning coffee feels extra special in these cups.", "Maya R., Colombo"],
  ["The studio visit was a peaceful afternoon well spent.", "Sahan D., Matale"],
];
let quoteIndex = 0;
function dots(container, count, selected, onSelect) {
  container.replaceChildren();
  for (let i = 0; i < count; i++) {
    const button = document.createElement("button");
    button.className = "dot" + (i === selected ? " selected" : "");
    button.setAttribute("aria-label", "Show slide " + (i + 1));
    button.setAttribute("aria-pressed", String(i === selected));
    button.addEventListener("click", () => onSelect(i));
    container.append(button);
  }
}
function showQuote(index) {
  quoteIndex = (index + testimonials.length) % testimonials.length;
  $("#quote").textContent = "“" + testimonials[quoteIndex][0] + "”";
  $("#quote-author").textContent = "— " + testimonials[quoteIndex][1];
  dots($("#quote-dots"), testimonials.length, quoteIndex, showQuote);
}
$("#quote-prev").addEventListener("click", () => showQuote(quoteIndex - 1));
$("#quote-next").addEventListener("click", () => showQuote(quoteIndex + 1));
showQuote(0);
let autoplay;
function pauseQuotes() {
  clearInterval(autoplay);
}
function startQuotes() {
  pauseQuotes();
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches)
    autoplay = setInterval(() => showQuote(quoteIndex + 1), 4500);
}
$("#testimonials").addEventListener("mouseenter", pauseQuotes);
$("#testimonials").addEventListener("mouseleave", startQuotes);
$("#testimonials").addEventListener("focusin", pauseQuotes);
$("#testimonials").addEventListener("focusout", (event) => {
  if (!$("#testimonials").contains(event.relatedTarget)) startQuotes();
});
startQuotes();

const collections = [
  {
    title: "Small rituals",
    description: "Tableware, candles and trinket dishes for slow mornings.",
    category: "tableware",
    art: "rituals",
  },
  {
    title: "Quiet botanicals",
    description: "A little touch of nature for your favourite corner.",
    category: "botanicals",
    art: "olive",
  },
  {
    title: "Glow & scent",
    description: "Warm candles to brighten gentle evenings.",
    category: "candles",
    art: "candle",
  },
];
function showCollection(index) {
  const item = collections[index];
  $("#collection-title").textContent = item.title;
  $("#collection-text").textContent = item.description;
  $("#collection-link").href = "shop.html?cat=" + item.category;
  $("#collection-art").innerHTML = art(item.art);
  dots($("#collection-dots"), collections.length, index, showCollection);
}
showCollection(0);

const fruits = [
  { name: "Valencia", className: "valencia" },
  { name: "Blood orange", className: "blood" },
  { name: "Mandarin", className: "mandarin" },
];
let fruitIndex = 0;
function showFruit(index) {
  fruitIndex = (index + fruits.length) % fruits.length;
  $("#fruit-name").textContent = fruits[fruitIndex].name;
  $("#fresh-fruit").className =
    "orange fresh-fruit " + fruits[fruitIndex].className;
}
$("#fruit-prev").addEventListener("click", () => showFruit(fruitIndex - 1));
$("#fruit-next").addEventListener("click", () => showFruit(fruitIndex + 1));
showFruit(0);

$("#read-journal").addEventListener("click", () => {
  const open = $("#extra-tips").hidden;
  $("#extra-tips").hidden = !open;
  $("#read-journal").textContent = open ? "Show less" : "Read the journal";
  $("#read-journal").setAttribute("aria-expanded", String(open));
  $("#reading-time").textContent = open ? "07" : "05";
});

// Newsletter validation (case-insensitive duplicate check).
$("#newsletter").addEventListener("submit", (event) => {
  event.preventDefault();
  const field = $("#newsletter-email");
  const message = $("#newsletter-message");
  const email = field.value.trim().toLowerCase();
  const subscribers = storage.read("newsletter");
  field.classList.remove("invalid", "shake");
  message.classList.remove("field-error", "success-message");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    message.textContent = "Please enter a valid email address.";
    field.classList.add("invalid");
    void field.offsetWidth;
    field.classList.add("shake");
    field.setAttribute("aria-invalid", "true");
    message.classList.add("field-error");
  } else if (subscribers.includes(email)) {
    field.removeAttribute("aria-invalid");
    message.textContent = "You're already on the list!";
  } else {
    subscribers.push(email);
    if (storage.write("newsletter", subscribers)) {
      message.textContent = "Welcome to the Citra Letter!";
      message.classList.add("success-message");
      field.value = "";
      field.removeAttribute("aria-invalid");
      toast("You're on the list.");
    } else message.textContent = "Unable to save your subscription.";
  }
});
