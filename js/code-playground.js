/*
 * Аюулгүй код тоглоомын талбар.
 * eval() / Function() АШИГЛАХГҮЙ: жишээ бүр энд урьдчилан бичигдсэн функц.
 * Функц бүр мөрүүдийн массив буцаана (эсвэл Promise).
 */
const L = (mn, en) => (getLang() === "en" ? en : mn);

const DEMOS = {
  clamp() {
    const rem = 16;
    const widths = [375, 768, 1440];
    return widths.map((w) => {
      const preferred = (6 / 100) * w;
      const size = Math.min(Math.max(preferred, 2 * rem), 5 * rem);
      return `${w}px ${L("дэлгэц дээр", "screen,")} font-size: ${Math.round(size)}px`;
    });
  },

  reduce() {
    const prices = [5000, 10000, 20000];
    const total = prices.reduce((sum, price) => sum + price, 0);
    return [`> ${total}`, L(`Нийт: ${total.toLocaleString("en-US")}₮`, `Total: ${total.toLocaleString("en-US")}₮`)];
  },

  state() {
    // React-ийн useState-ийн санааг энгийн closure-оор загварчилна
    function useState(initial) {
      let value = initial;
      const get = () => value;
      const set = (next) => {
        value = next;
      };
      return [get, set];
    }
    const [count, setCount] = useState(0);
    const lines = [L("Анхны state: ", "Initial state: ") + count()];
    for (let i = 1; i <= 3; i++) {
      setCount(count() + 1);
      lines.push(L(`${i} дахь удаа дарахад: Clicked ${count()} times`, `Click ${i}: Clicked ${count()} times`));
    }
    return lines;
  },

  fetch() {
    // Сүлжээний хүсэлтийг загварчилна (жинхэнэ API нь API Лаб хэсэгт)
    const fakeFetch = () =>
      new Promise((resolve) => {
        setTimeout(() => resolve({ ok: true, status: 200, json: { login: "octocat", public_repos: 8 } }), 800);
      });

    return fakeFetch().then((res) => [
      L("Хариу ирлээ", "Response arrived"),
      `res.ok = ${res.ok}, res.status = ${res.status}`,
      `> ${res.json.login}`,
    ]);
  },

  json() {
    const supporter = { name: "Bat", cups: 2 };
    const text = JSON.stringify(supporter);
    const back = JSON.parse(text);
    return [
      `JSON.stringify ${text}`,
      `typeof text = ${typeof text}`,
      `JSON.parse typeof back = ${typeof back}`,
      `> ${back.cups * 5000}`,
    ];
  },

  deploy() {
    return [
      L("(загварчлал)", "(simulation)"),
      "$ git add .",
      "$ git commit -m \"Add coffee section\"",
      "  [main 3f2a1c9] Add coffee section",
      "$ git push origin main",
      "  github.com main updated",
      L("  Vercel build амжилттай, сайт шинэчлэгдлээ", "  Vercel build succeeded, site updated"),
    ];
  },

  audit() {
    const imgs = [...document.querySelectorAll("img")];
    const noAlt = imgs.filter((img) => !img.hasAttribute("alt"));
    const inputs = [...document.querySelectorAll("input, textarea, select")];
    const noLabel = inputs.filter((el) => !(el.id && document.querySelector(`label[for="${el.id}"]`)) && !el.closest("label") && !el.getAttribute("aria-label"));
    const h1s = document.querySelectorAll("h1").length;
    const ok = (cond) => (cond ? L("Зөв", "OK") : L("Алдаатай", "Problem"));
    return [
      `${ok(noAlt.length === 0)} ${L("alt-гүй зураг", "images without alt")}: ${noAlt.length} / ${imgs.length}`,
      `${ok(noLabel.length === 0)} ${L("label-гүй input", "inputs without label")}: ${noLabel.length} / ${inputs.length}`,
      `${ok(h1s === 1)} h1: ${h1s}`,
    ];
  },
};

function renderOutput(outputEl, lines) {
  outputEl.replaceChildren();
  lines.forEach((line) => {
    const row = document.createElement("span");
    row.className = "output-line";
    row.textContent = line;
    outputEl.append(row);
  });
}

function setEmptyOutput(outputEl) {
  outputEl.replaceChildren();
  const hint = document.createElement("span");
  hint.className = "output-hint";
  hint.textContent = t("journey.outputEmpty");
  outputEl.append(hint);
}

async function runDemo(demoName, outputEl) {
  const demo = DEMOS[demoName];
  if (!demo) return;
  renderOutput(outputEl, [t("journey.running")]);
  try {
    const result = await demo();
    renderOutput(outputEl, result);
  } catch (err) {
    renderOutput(outputEl, [`Error: ${err.message}`]);
  }
}

async function copyText(text) {
  if (navigator.clipboard && window.isSecureContext) {
    await navigator.clipboard.writeText(text);
    return;
  }
  // Fallback (file:// эсвэл хуучин хөтөч)
  const area = document.createElement("textarea");
  area.value = text;
  area.setAttribute("readonly", "");
  area.style.position = "fixed";
  area.style.opacity = "0";
  document.body.append(area);
  area.select();
  document.execCommand("copy");
  area.remove();
}
