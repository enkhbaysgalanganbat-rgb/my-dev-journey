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


// ---------- QPay QR (api/invoice.js сервер функц) ----------
const qrPanel = document.getElementById("qr-panel");
const qrImage = document.getElementById("qr-image");
const qrAmount = document.getElementById("qr-amount");
const qrStatus = document.getElementById("qr-status");
const qrBanks = document.getElementById("qr-banks");
const qrBanksLabel = document.getElementById("qr-banks-label");

const POLL_MS = 4000;
const POLL_LIMIT_MS = 10 * 60 * 1000; // 10 минут хүлээнэ
let qrState = null; // { status, amount }
let pollTimer = null;

function renderQrStatus() {
  if (!qrState) return;
  const keys = {
    loading: "support.qrLoading",
    pending: "support.qrPending",
    paid: "support.qrPaid",
    failed: "support.qrFailed",
    expired: "support.qrExpired",
    unavailable: "support.qrUnavailable",
  };
  qrStatus.textContent = t(keys[qrState.status]);
  qrStatus.classList.toggle("qr-status--paid", qrState.status === "paid");
  qrImage.alt = t("support.qrAlt");
  qrAmount.textContent = qrState.amount ? formatMNT(qrState.amount) : "";
}

function stopPolling() {
  clearInterval(pollTimer);
  pollTimer = null;
}

function toImageSrc(qr) {
  if (!qr) return "";
  if (qr.startsWith("data:image/") || qr.startsWith("https://")) return qr;
  return `data:image/png;base64,${qr}`;
}

function renderBankLinks(urls) {
  qrBanks.replaceChildren();
  const safe = urls.filter((u) => u && typeof u.link === "string" && !/^(javascript|data):/i.test(u.link));
  safe.forEach((u) => {
    const li = document.createElement("li");
    const a = document.createElement("a");
    a.href = u.link;
    a.textContent = u.name || "Bank";
    a.rel = "noopener noreferrer";
    li.append(a);
    qrBanks.append(li);
  });
  qrBanksLabel.hidden = safe.length === 0;
}

function startPolling(id) {
  stopPolling();
  const startedAt = Date.now();
  pollTimer = setInterval(async () => {
    if (Date.now() - startedAt > POLL_LIMIT_MS) {
      stopPolling();
      qrState.status = "expired";
      renderQrStatus();
      return;
    }
    try {
      const res = await fetch(`/api/invoice-status?id=${encodeURIComponent(id)}`);
      if (!res.ok) return;
      const { status } = await res.json();
      if (status === "paid" || status === "failed") {
        stopPolling();
        qrState.status = status;
        if (status === "paid") qrImage.hidden = true;
        renderQrStatus();
      }
    } catch {
      /* сүлжээ түр тасарсан бол дараагийн удаа дахин шалгана */
    }
  }, POLL_MS);
}

async function requestInvoice(name, cups) {
  stopPolling();
  qrPanel.hidden = false;
  qrImage.hidden = true;
  renderBankLinks([]);
  qrState = { status: "loading", amount: cups * COFFEE_PRICE };
  renderQrStatus();

  try {
    const res = await fetch("/api/invoice", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, cups }),
    });
    if (!res.ok) throw new Error(`invoice-${res.status}`);
    const invoice = await res.json();
    const src = toImageSrc(invoice.qrImage);
    if (!src) throw new Error("no-qr");

    qrImage.src = src;
    qrImage.hidden = false;
    renderBankLinks(invoice.urls || []);
    qrState = { status: "pending", amount: invoice.amount };
    renderQrStatus();
    if (invoice.id) startPolling(invoice.id);
  } catch {
    // file:// дээр нээсэн эсвэл түлхүүр тохируулаагүй үед
    qrState = { status: "unavailable", amount: 0 };
    renderQrStatus();
  }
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
  requestInvoice(name, lastThanks.cups);
});

document.addEventListener("langchange", () => {
  renderSupporters();
  renderTotal();
  renderThanks();
  renderQrStatus();
});

renderSupporters();
renderTotal();
