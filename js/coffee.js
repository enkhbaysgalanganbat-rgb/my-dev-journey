/*
 * Кофе хандив.
 * - 3 товч, сонгосон нь тодорно
 * - Нэр хоосон бол илгээхгүй
 * - localStorage + JSON.stringify / JSON.parse
 * - Хэрэглэгчийн текстийг ЗӨВХӨН textContent-оор харуулна
 */
const COFFEE_PRICE = 5000;
const SUPPORTERS_KEY = "mdj-supporters";

const cupButtons = document.querySelectorAll(".cup-btn");
const coffeeForm = document.getElementById("coffee-form");
const donorName = document.getElementById("donor-name");
const donorMessage = document.getElementById("donor-message");
const nameError = document.getElementById("name-error");
const coffeeThanks = document.getElementById("coffee-thanks");
const supporterList = document.getElementById("supporter-list");
const coffeeTotal = document.getElementById("coffee-total");

let selectedCups = 1;
let lastThanks = null; // хэл солиход баярлалын мессежийг дахин орчуулах

function loadSupporters() {
  try {
    const saved = JSON.parse(localStorage.getItem(SUPPORTERS_KEY));
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

function saveSupporters(list) {
  try {
    localStorage.setItem(SUPPORTERS_KEY, JSON.stringify(list));
  } catch {
    /* storage full or blocked */
  }
}

let supporters = loadSupporters();

function formatMNT(amount) {
  return `${amount.toLocaleString("en-US")}₮`;
}

function cupsText(cups) {
  return t(`support.cup${cups}`);
}

function renderTotal() {
  const cups = supporters.reduce((sum, s) => sum + s.cups, 0);
  coffeeTotal.textContent = t(cups === 1 ? "support.totalOne" : "support.total", {
    cups,
    amount: formatMNT(cups * COFFEE_PRICE),
  });
}

function renderSupporters() {
  supporterList.replaceChildren();

  if (!supporters.length) {
    const empty = document.createElement("li");
    empty.className = "supporter supporter--empty";
    empty.textContent = t("support.empty");
    supporterList.append(empty);
    return;
  }

  [...supporters].reverse().forEach((s) => {
    const li = document.createElement("li");
    li.className = "supporter";

    const top = document.createElement("p");
    top.className = "supporter-top";
    const name = document.createElement("span");
    name.className = "supporter-name";
    name.textContent = s.name; // textContent — innerHTML биш
    const amount = document.createElement("span");
    amount.className = "supporter-amount";
    amount.textContent = `${cupsText(s.cups)}, ${formatMNT(s.cups * COFFEE_PRICE)}`;
    top.append(name, amount);
    li.append(top);

    if (s.message) {
      const msg = document.createElement("p");
      msg.className = "supporter-msg";
      msg.textContent = s.message;
      li.append(msg);
    }
    supporterList.append(li);
  });
}

function renderThanks() {
  if (!lastThanks) return;
  coffeeThanks.textContent = t("support.thanks", {
    name: lastThanks.name,
    cupsText: cupsText(lastThanks.cups),
  });
  coffeeThanks.hidden = false;
}

cupButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    cupButtons.forEach((b) => {
      b.classList.remove("is-active");
      b.setAttribute("aria-pressed", "false");
    });
    btn.classList.add("is-active");
    btn.setAttribute("aria-pressed", "true");
    selectedCups = Number(btn.dataset.cups);
  });
});

donorName.addEventListener("input", () => {
  if (donorName.value.trim()) {
    nameError.hidden = true;
    donorName.removeAttribute("aria-invalid");
  }
});

coffeeForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const name = donorName.value.trim();
  const message = donorMessage.value.trim();

  if (!name) {
    nameError.hidden = false;
    donorName.setAttribute("aria-invalid", "true");
    donorName.focus();
    return;
  }

  supporters.push({ name, message, cups: selectedCups, date: new Date().toISOString() });
  saveSupporters(supporters);

  lastThanks = { name, cups: selectedCups };
  renderThanks();

  donorName.value = "";
  donorMessage.value = "";
  renderSupporters();
  renderTotal();
});

document.addEventListener("langchange", () => {
  renderSupporters();
  renderTotal();
  renderThanks();
});

renderSupporters();
renderTotal();
