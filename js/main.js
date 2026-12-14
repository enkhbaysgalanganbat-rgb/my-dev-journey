/*
 * Ерөнхий: mobile цэс, scroll reveal (IntersectionObserver),
 * гарчгийн hover эффект, оны тоо.
 */

// ---------- Mobile navigation ----------
const menuBtn = document.getElementById("menu-btn");
const siteNav = document.getElementById("site-nav");

function closeMenu() {
  menuBtn.setAttribute("aria-expanded", "false");
  siteNav.classList.remove("is-open");
}

menuBtn.addEventListener("click", () => {
  const open = menuBtn.getAttribute("aria-expanded") === "true";
  menuBtn.setAttribute("aria-expanded", String(!open));
  siteNav.classList.toggle("is-open", !open);
  if (!open) siteNav.querySelector("a").focus();
});

siteNav.addEventListener("click", (e) => {
  if (e.target.closest("a")) closeMenu();
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && menuBtn.getAttribute("aria-expanded") === "true") {
    closeMenu();
    menuBtn.focus();
  }
});

// ---------- Scroll reveal ----------
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const revealObserver =
  "IntersectionObserver" in window && !reduceMotion
    ? new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              revealObserver.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
      )
    : null;

function observeReveals() {
  document.querySelectorAll(".reveal:not(.is-visible)").forEach((node, i) => {
    if (!revealObserver) {
      node.classList.add("is-visible");
      return;
    }
    node.style.transitionDelay = `${Math.min(i % 4, 3) * 70}ms`; // stagger
    revealObserver.observe(node);
  });
}

document.addEventListener("contentrendered", observeReveals);
observeReveals();

// ---------- Hero headline: letters react on hover ----------
document.querySelectorAll("[data-split]").forEach((line) => {
  const nodes = [...line.childNodes];
  line.replaceChildren();
  nodes.forEach((node) => {
    if (node.nodeType === Node.TEXT_NODE) {
      [...node.textContent].forEach((char) => {
        const span = document.createElement("span");
        span.className = "char";
        span.textContent = char === " " ? " " : char;
        line.append(span);
      });
    } else {
      line.append(node);
    }
  });
});

// ---------- 3D card: хулганы байрлалаар эргэнэ ----------
const card3d = document.getElementById("card3d");
const canHover = window.matchMedia("(hover: hover)").matches;

if (card3d && canHover && !reduceMotion) {
  const MAX_TILT = 16; // градус

  card3d.addEventListener("pointermove", (e) => {
    const rect = card3d.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5; // -0.5 ... 0.5
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    card3d.classList.add("is-active");
    card3d.style.setProperty("--ry", `${x * MAX_TILT * 2}deg`);
    card3d.style.setProperty("--rx", `${-y * MAX_TILT * 2}deg`);
    card3d.style.setProperty("--gx", `${(x + 0.5) * 100}%`);
    card3d.style.setProperty("--gy", `${(y + 0.5) * 100}%`);
  });

  card3d.addEventListener("pointerleave", () => {
    card3d.classList.remove("is-active");
    ["--rx", "--ry", "--gx", "--gy"].forEach((name) => card3d.style.removeProperty(name));
  });
}

// ---------- Footer year ----------
document.getElementById("year").textContent = new Date().getFullYear();
