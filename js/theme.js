/*
 * Dark / Light горим.
 * Анх орохдоо prefers-color-scheme-ийг хүндэтгэнэ (head доторх script),
 * сонголтыг localStorage-д хадгална.
 */
const THEME_KEY = "mdj-theme";
const themeBtn = document.getElementById("theme-btn");
const themeText = document.getElementById("theme-text");

function getTheme() {
  return document.documentElement.dataset.theme === "light" ? "light" : "dark";
}

function updateThemeButton() {
  const next = getTheme() === "dark" ? "light" : "dark";
  themeText.textContent = t(next === "light" ? "theme.toLight" : "theme.toDark");
  themeBtn.setAttribute("aria-label", t(next === "light" ? "theme.aria.toLight" : "theme.aria.toDark"));
}

themeBtn.addEventListener("click", () => {
  const next = getTheme() === "dark" ? "light" : "dark";
  document.documentElement.dataset.theme = next;
  try {
    localStorage.setItem(THEME_KEY, next);
  } catch {
    /* ignore */
  }
  updateThemeButton();
});

document.addEventListener("langchange", updateThemeButton);
updateThemeButton();
