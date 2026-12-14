/*
 * Хэл солих (MN / EN).
 * - data-i18n="key"            → элементийн textContent
 * - data-i18n-attr="attr:key"  → атрибут (aria-label, alt, ...)
 * Хэл солигдоход "langchange" event цацаж, бусад модуль дахин зурна.
 */
const LANG_KEY = "mdj-lang";

function getLang() {
  return document.documentElement.lang === "en" ? "en" : "mn";
}

// t("support.total", { cups: 3 }) → орчуулсан текст
function t(key, vars = {}) {
  const dict = I18N[getLang()] || I18N.mn;
  let text = dict[key] ?? I18N.mn[key] ?? key;
  Object.keys(vars).forEach((name) => {
    text = text.replaceAll(`{${name}}`, vars[name]);
  });
  return text;
}

// Хоёр хэлтэй объектоос ({ mn, en }) одоогийн хэлийг авах
function pick(obj) {
  return obj[getLang()] ?? obj.mn;
}

function applyTranslations() {
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    el.textContent = t(el.dataset.i18n);
  });

  document.querySelectorAll("[data-i18n-attr]").forEach((el) => {
    el.dataset.i18nAttr.split(";").forEach((pair) => {
      const [attr, key] = pair.split(":");
      el.setAttribute(attr.trim(), t(key.trim()));
    });
  });

  document.querySelectorAll(".lang-btn").forEach((btn) => {
    btn.setAttribute("aria-pressed", String(btn.dataset.lang === getLang()));
  });
}

function setLang(lang) {
  document.documentElement.lang = lang;
  try {
    localStorage.setItem(LANG_KEY, lang);
  } catch {
    /* storage may be blocked — the site still works */
  }
  applyTranslations();
  document.dispatchEvent(new CustomEvent("langchange", { detail: { lang } }));
}

document.querySelectorAll(".lang-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    if (btn.dataset.lang !== getLang()) setLang(btn.dataset.lang);
  });
});

applyTranslations();
