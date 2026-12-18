// Opening hours use the studio's Sri Lanka timezone, independent of visitor timezone.
const days = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];
const openDays = [0, 4, 5, 6];
function studioNow() {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Colombo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    weekday: "long",
    hourCycle: "h23",
  }).formatToParts(new Date());
  const data = Object.fromEntries(parts.map((part) => [part.type, part.value]));
  return {
    date: data.year + "-" + data.month + "-" + data.day,
    day: days.indexOf(data.weekday),
    minutes: Number(data.hour) * 60 + Number(data.minute),
  };
}
function updateHours() {
  const now = studioNow();
  const open =
    openDays.includes(now.day) && now.minutes >= 600 && now.minutes < 1080;
  $("#hours-status").textContent = open ? "● Open now" : "● Closed";
  $("#hours-status").classList.toggle("open", open);
  if (open)
    $("#hours-note").textContent =
      now.minutes >= 1050 ? "Closing soon at 6pm" : "Closes at 6pm";
  else {
    let next = now.day;
    if (!(openDays.includes(next) && now.minutes < 600)) {
      do {
        next = (next + 1) % 7;
      } while (!openDays.includes(next));
    }
    $("#hours-note").textContent =
      "Opens " + (next === now.day ? "today" : days[next]) + " at 10am";
  }
  $("#hours-list").innerHTML = [1, 2, 3, 4, 5, 6, 0]
    .map(
      (day) =>
        '<div class="hours-row ' +
        (day === now.day ? "today" : "") +
        '"><span>' +
        days[day] +
        (day === now.day ? " <small>Today</small>" : "") +
        "</span><span>" +
        (openDays.includes(day) ? "10am – 6pm" : "Closed") +
        "</span></div>",
    )
    .join("");
}
updateHours();
setInterval(updateHours, 30000);

const experiences = {
  visit: { name: "Studio visit", price: 0 },
  pottery: { name: "Pottery for two", price: 90 },
  styling: { name: "Styling session", price: 35 },
};
let bookings = storage.read("bookings");
const form = $("#booking-form");
const fields = [
  "name",
  "email",
  "phone",
  "experience",
  "guests",
  "date",
  "time",
  "message",
];
const value = (id) => document.getElementById(id).value.trim();
const times = [
  "10:00",
  "11:00",
  "12:00",
  "13:00",
  "14:00",
  "15:00",
  "16:00",
  "17:00",
];
function displayTime(time) {
  const h = Number(time.slice(0, 2));
  return (h % 12 || 12) + (h >= 12 ? "pm" : "am");
}
function timeMinutes(time) {
  return Number(time.slice(0, 2)) * 60 + Number(time.slice(3, 5));
}
function localDay(date) {
  return new Date(date + "T12:00:00").getDay();
}
function updateTimes() {
  const now = studioNow();
  $("#date").min = now.date;
  const previous = value("time");
  $("#time").innerHTML =
    '<option value="">Choose a time…</option>' +
    times
      .map((time) => {
        const duration =
          value("experience") === "pottery"
            ? 120
            : value("experience") === "styling"
              ? 60
              : 45;
        const disabled =
          (value("date") === now.date && timeMinutes(time) <= now.minutes) ||
          timeMinutes(time) + duration > 1080;
        return (
          '<option value="' +
          time +
          '" ' +
          (disabled ? "disabled" : "") +
          ">" +
          displayTime(time) +
          "</option>"
        );
      })
      .join("");
  if (
    [...$("#time").options].some(
      (option) => option.value === previous && !option.disabled,
    )
  )
    $("#time").value = previous;
}
function total() {
  const experience = experiences[value("experience")];
  if (!experience) return 0;
  const guests = Math.min(6, Math.max(1, Number(value("guests")) || 1));
  return value("experience") === "styling"
    ? experience.price * guests
    : experience.price; // Pottery is a fixed price for two.
}
function updateTotal() {
  $("#booking-total").textContent = money(total());
}
$("#experience").addEventListener("change", () => {
  if (value("experience") === "pottery") $("#guests").value = "2";
  updateTotal();
  updateTimes();
});
$("#guests").addEventListener("input", updateTotal);
$("#date").addEventListener("change", updateTimes);
$("#message").addEventListener(
  "input",
  () =>
    ($("#message-count").textContent = $("#message").value.length + " / 300"),
);
$$("[data-experience]").forEach((card) =>
  card.addEventListener("click", () => {
    $("#experience").value = card.dataset.experience;
    $("#guests").value = card.dataset.experience === "pottery" ? "2" : "1";
    $("#experience").dispatchEvent(new Event("change"));
    $("#booking").scrollIntoView({ behavior: "smooth" });
  }),
);
function setError(id, message) {
  const input = document.getElementById(id);
  input.classList.toggle("invalid", Boolean(message));
  input.setAttribute("aria-invalid", String(Boolean(message)));
  input.setAttribute("aria-describedby", id + "-error");
  document.getElementById(id + "-error").textContent = message;
}
function validate() {
  const errors = {};
  const name = value("name"),
    email = value("email"),
    phone = value("phone");
  const experience = value("experience"),
    guests = Number(value("guests")),
    date = value("date"),
    time = value("time");
  const now = studioNow();
  if (
    name.replace(/[^\p{L}]/gu, "").length < 2 ||
    !/^[\p{L}\s'-]+$/u.test(name)
  )
    errors.name = "Enter a name with at least two letters.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    errors.email = "That email address doesn't look right.";
  if (
    phone &&
    (!/^\+?[\d\s()-]+$/.test(phone) ||
      !/^\d{9,15}$/.test(phone.replace(/\D/g, "")))
  )
    errors.phone = "Enter 9–15 digits.";
  if (!experiences[experience])
    errors.experience = "Please choose an experience.";
  if (!Number.isInteger(guests) || guests < 1 || guests > 6)
    errors.guests = "Choose between 1 and 6 guests.";
  else if (experience === "pottery" && guests !== 2)
    errors.guests = "Pottery sessions are for exactly 2 people.";
  if (!date) errors.date = "Please choose a date.";
  else if (date < now.date)
    errors.date = "Please choose today or a future date.";
  else if (!openDays.includes(localDay(date)))
    errors.date = "We're closed Mon–Wed. Choose Thu–Sun.";
  else if (bookings.some((booking) => booking.date === date))
    errors.date = "You already have a booking on this date.";
  if (!times.includes(time)) errors.time = "Please pick a time.";
  else if (date === now.date && timeMinutes(time) <= now.minutes)
    errors.time = "Choose a future time.";
  else if (
    timeMinutes(time) +
      (experience === "pottery" ? 120 : experience === "styling" ? 60 : 45) >
    1080
  )
    errors.time = "Choose an earlier time.";
  if (value("message").length > 300)
    errors.message = "Keep your message within 300 characters.";
  fields.forEach((id) => setError(id, errors[id] || ""));
  return errors;
}
function formatDate(date) {
  return new Date(date + "T12:00:00").toLocaleDateString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}
function renderBookings() {
  bookings.sort((a, b) => a.date.localeCompare(b.date));
  $("#booking-count").textContent = bookings.length;
  $("#bookings-list").innerHTML = bookings.length
    ? bookings
        .map(
          (booking) =>
            '<article class="booking-card"><div class="flex justify-between gap-2"><p class="eyebrow text-citrus">' +
            escapeHTML(experiences[booking.experience]?.name || "Experience") +
            '</p><strong class="text-citrus">' +
            money(booking.total) +
            '</strong></div><h3 class="mt-2">' +
            formatDate(booking.date) +
            '</h3><p class="muted my-2 text-sm">' +
            displayTime(booking.time) +
            " · " +
            booking.guests +
            " guests · " +
            escapeHTML(booking.name) +
            '</p><button class="text-link" data-cancel="' +
            escapeHTML(booking.id) +
            '">Cancel booking</button></article>',
        )
        .join("")
    : '<p class="muted text-center py-8">No bookings yet.<br>Pick an experience to get started.</p>';
}
form.addEventListener("submit", (event) => {
  event.preventDefault();
  const errors = validate();
  if (Object.keys(errors).length) {
    toast("Please fix the highlighted fields.", true);
    document.getElementById(Object.keys(errors)[0]).focus();
    return;
  }
  const record = Object.fromEntries(fields.map((id) => [id, value(id)]));
  record.guests = Number(record.guests);
  record.total = total();
  record.id = String(Date.now());
  bookings.push(record);
  if (!storage.write("bookings", bookings)) {
    bookings.pop();
    return;
  }
  renderBookings();
  toast(
    "See you on " +
      formatDate(record.date) +
      ", " +
      record.name.split(" ")[0] +
      "!",
  );
  form.reset();
  $("#message-count").textContent = "0 / 300";
  updateTimes();
  updateTotal();
});
$("#bookings-list").addEventListener("click", (event) => {
  const button = event.target.closest("[data-cancel]");
  if (!button) return;
  const next = bookings.filter((record) => record.id !== button.dataset.cancel);
  if (storage.write("bookings", next)) {
    bookings = next;
    renderBookings();
    toast("Booking cancelled.");
  }
});
updateTimes();
updateTotal();
renderBookings();
setInterval(updateTimes, 30000);

// FAQ: a single open answer, or intentionally open/close every answer.
const questions = $$(".faq-question");
function setAnswer(button, open) {
  button.setAttribute("aria-expanded", String(open));
  document.getElementById(button.getAttribute("aria-controls")).hidden = !open;
  button.querySelector(".faq-icon").textContent = open ? "×" : "+";
}
function updateFAQLabel() {
  $("#faq-toggle").textContent = questions.every(
    (button) => button.getAttribute("aria-expanded") === "true",
  )
    ? "Close all"
    : "Open all";
}
questions.forEach((button) =>
  button.addEventListener("click", () => {
    const wasOpen = button.getAttribute("aria-expanded") === "true";
    questions.forEach((item) => setAnswer(item, item === button && !wasOpen));
    updateFAQLabel();
  }),
);
$("#faq-toggle").addEventListener("click", () => {
  const open = !questions.every(
    (button) => button.getAttribute("aria-expanded") === "true",
  );
  questions.forEach((button) => setAnswer(button, open));
  updateFAQLabel();
});
