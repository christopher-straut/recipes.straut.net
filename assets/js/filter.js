// Search and filter buttons on the home page. Every recipe is listed without
// this script; it only narrows the list. The choices are kept in the address
// (?q=lemon&show=quick,cheap) so the Back button and shared links keep them.
const form = document.querySelector(".filters");
const search = form.querySelector("#search");
const status = form.querySelector("[role=status]");
const said = form.querySelector(".said"); // Where the jokes go
const reset = form.querySelector("[type=reset]");
const buttons = [...form.querySelectorAll("fieldset button")];
const newest = document.querySelector(".newest");
const open = form.querySelector(".open"); // Phones only: shows and hides the filter buttons
const recipes = [...document.querySelectorAll("[data-filters]")];

const isOn = (button) => button.getAttribute("aria-pressed") === "true";
const set = (button, on) => button.setAttribute("aria-pressed", on);
const turnOff = (value) => buttons.filter((b) => b.value === value).forEach((b) => set(b, false));

// "Jalapeño, chopped" becomes ["jalapeno", "chopped"], and "S'mores" ["smores"].
const words = (text) =>
  text.normalize("NFD").replace(/[\u0300-\u036f'’]/g, "").toLowerCase().match(/[a-z0-9]+/g) || [];

// Typing the start of a word is enough: "cinn" finds cinnamon. The exception
// is "pie", which would find every recipe with something cut into pieces.
const finds = (start, word) => word.startsWith(start) && !(start === "pie" && word.startsWith("piece"));

// Start with what's on the page, then add ingredients once they've loaded.
const text = new Map(recipes.map((r) => [new URL(r.querySelector("a").href).pathname, words(r.textContent)]));
const jokes = new Map(); // From data/jokes.yml
let loading;
function loadIngredients() {
  loading ||= fetch(form.dataset.search)
    .then((response) => response.json())
    .then((data) => {
      data.recipes.forEach((r) => text.set(r.url, words(r.text)));
      data.jokes.forEach((j) => j.search.forEach((phrase) => jokes.set(words(phrase).join(" "), j)));
    })
    .then(update)
    .catch(() => {}); // Searching names and descriptions still works
}

function sayNone(place, plain, joke = "We must starve, precious!") {
  const none = document.createElement("span");
  none.className = "none";
  none.textContent = plain;
  place.replaceChildren(none, " ", joke);
}

function update() {
  const chosen = buttons.filter(isOn).map((b) => b.value);
  const typed = words(search.value);
  const joke = jokes.get(typed.join(" "));
  const wanted = joke?.find ? words(joke.find) : typed;

  const shown = new Set();
  let found = false; // Whether the search finds anything before the buttons narrow it
  for (const recipe of recipes) {
    const url = new URL(recipe.querySelector("a").href).pathname;
    const has = recipe.dataset.filters.split(" ");
    const inSearch = wanted.every((start) => text.get(url).some((word) => finds(start, word)));
    const match = inSearch && chosen.every((value) => has.includes(value));
    found ||= inSearch;
    recipe.hidden = !match;
    if (match) shown.add(url);
  }
  for (const group of document.querySelectorAll(".group")) {
    group.hidden = !group.querySelector("[data-filters]:not([hidden])");
  }

  const count = shown.size;
  status.textContent = `${count} ${count === 1 ? "recipe" : "recipes"}`;
  said.textContent = joke ? joke.say : "";
  // The bubble points at the search box, so it's only for a search that finds
  // nothing. When the buttons are what ruled everything out, say so below them.
  if (!found) sayNone(said, "No recipes match that yet.", joke?.say);
  else if (count === 0) sayNone(status, "No recipes match all of those yet.");
  open.textContent = chosen.length ? `Filters (${chosen.length})` : "Filters";
  reset.hidden = !chosen.length && !search.value;
  newest.hidden = !reset.hidden; // Only while every recipe is showing

  const address = [];
  if (typed.length) address.push(`q=${encodeURIComponent(search.value.trim())}`);
  if (chosen.length) address.push(`show=${chosen.join(",")}`);
  history.replaceState(null, "", address.length ? `?${address.join("&")}` : location.pathname);
}

search.addEventListener("focus", loadIngredients);
search.addEventListener("input", () => {
  loadIngredients();
  update();
});

form.addEventListener("submit", (event) => {
  event.preventDefault();
  search.blur(); // Puts the phone keyboard away
});

open.addEventListener("click", () => {
  open.setAttribute("aria-expanded", open.getAttribute("aria-expanded") !== "true");
});

form.addEventListener("click", ({ target }) => {
  if (!buttons.includes(target)) return;
  const on = !isOn(target);
  // A recipe can't be both of these, so choosing one replaces the other.
  if (on && target.value === "healthy") turnOff("indulgent");
  if (on && target.value === "indulgent") turnOff("healthy");
  const row = target.closest("[data-pick-one]");
  if (on && row) row.querySelectorAll("button").forEach((b) => set(b, false));
  set(target, on);
  update();
});

form.addEventListener("reset", (event) => {
  event.preventDefault();
  search.value = "";
  buttons.forEach((b) => set(b, false));
  update();
  (open.offsetParent ? open : buttons[0]).focus();
});

// Many fonts sit a little high, and each device has its own. Measure the one in
// use, so the text can be nudged to the middle of the search box and buttons.
const pen = document.createElement("canvas").getContext("2d");
pen.font = `100px ${getComputedStyle(search).fontFamily}`;
const letter = pen.measureText("H");
const high = (letter.actualBoundingBoxAscent - letter.fontBoundingBoxAscent + letter.fontBoundingBoxDescent) / 2;
if (high) form.style.setProperty("--nudge", `${high / 100}em`);

const address = new URLSearchParams(location.search);
const saved = (address.get("show") || "").split(",");
search.value = address.get("q") || "";
buttons.forEach((b) => set(b, saved.includes(b.value)));
form.hidden = false;
if (search.value) loadIngredients();
update();
