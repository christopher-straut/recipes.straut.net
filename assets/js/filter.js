// Search and filter buttons on the home page. Every recipe is listed without
// this script; it only narrows the list. The choices are kept in the address
// (?q=lemon&show=quick,cheap) so the Back button and shared links keep them.
const form = document.querySelector(".filters");
const search = form.querySelector("#search");
const status = form.querySelector("[role=status]");
const said = form.querySelector(".said"); // Where the jokes go
const reset = form.querySelector("[type=reset]");
const buttons = [...form.querySelectorAll("fieldset button")];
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

function update() {
  const chosen = buttons.filter(isOn).map((b) => b.value);
  const typed = words(search.value);
  const joke = jokes.get(typed.join(" "));
  const wanted = joke?.find ? words(joke.find) : typed;

  const shown = new Set();
  for (const recipe of recipes) {
    const url = new URL(recipe.querySelector("a").href).pathname;
    const has = recipe.dataset.filters.split(" ");
    const match =
      chosen.every((value) => has.includes(value)) &&
      wanted.every((start) => text.get(url).some((word) => finds(start, word)));
    recipe.hidden = !match;
    if (match) shown.add(url);
  }
  for (const group of document.querySelectorAll(".group")) {
    group.hidden = !group.querySelector("[data-filters]:not([hidden])");
  }

  const count = shown.size;
  status.textContent = `${count} ${count === 1 ? "recipe" : "recipes"}`;
  said.textContent = joke ? joke.say : count === 0 ? "We must starve, precious!" : "";
  if (count === 0) {
    const none = document.createElement("span");
    none.className = "none";
    none.textContent = "No recipes match that yet.";
    said.prepend(none, " ");
  }
  reset.hidden = !chosen.length && !search.value;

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
  buttons[0].focus();
});

const address = new URLSearchParams(location.search);
const saved = (address.get("show") || "").split(",");
search.value = address.get("q") || "";
buttons.forEach((b) => set(b, saved.includes(b.value)));
form.hidden = false;
if (search.value) loadIngredients();
update();
