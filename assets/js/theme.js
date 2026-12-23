// Light/dark switch. Follows the device until someone picks a side, then
// remembers the choice in a cookie for a year. Runs in <head>, before the page
// is drawn, so it never flashes the wrong colors.
(() => {
  const device = matchMedia("(prefers-color-scheme: dark)");
  const saved = () => (document.cookie.match(/(?:^|; )theme=(light|dark)/) || [])[1];
  const current = () => saved() || (device.matches ? "dark" : "light");

  function apply() {
    const theme = current();
    document.documentElement.dataset.theme = theme;
    const button = document.querySelector(".theme");
    if (!button) return;
    button.title = theme === "dark" ? "Switch to light mode" : "Switch to dark mode";
    button.setAttribute("aria-label", button.title);
    button.hidden = false;
  }

  apply();
  device.addEventListener("change", apply);
  addEventListener("pageshow", apply); // Also covers coming back with the Back button
  addEventListener("DOMContentLoaded", () => {
    apply();
    document.querySelector(".theme").addEventListener("click", () => {
      const next = current() === "dark" ? "light" : "dark";
      const secure = location.protocol === "https:" ? "; Secure" : "";
      document.cookie = `theme=${next}; Path=/; Max-Age=31536000; SameSite=Lax${secure}`;
      apply();
    });
  });
})();
