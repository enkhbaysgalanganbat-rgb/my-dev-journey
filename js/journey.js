/*
 * "Миний аялал" хэсэг: JOURNEY массиваас map()-аар DOM үүсгэнэ.
 * HTML-д карт гараар бичээгүй.
 */
const journeyList = document.getElementById("journey-list");
const openTopics = new Set();

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function createTopic(topic) {
  const li = el("li", "topic reveal");
  li.dataset.id = topic.id;
  const isOpen = openTopics.has(topic.id);
  if (isOpen) li.classList.add("is-open");

  const panelId = `topic-panel-${topic.id}`;

  // Row: number + title + description + toggle
  const head = el("div", "topic-head");
  const num = el("span", "topic-num", topic.num);
  num.setAttribute("aria-hidden", "true");

  const titleWrap = el("div", "topic-title-wrap");
  const h3 = el("h3", "topic-title");
  const toggle = el("button", "topic-toggle");
  toggle.type = "button";
  toggle.setAttribute("aria-expanded", String(isOpen));
  toggle.setAttribute("aria-controls", panelId);
  toggle.append(el("span", "", pick(topic.title)));
  const toggleHint = el("span", "topic-toggle-hint", isOpen ? t("journey.close") : t("journey.open"));
  const toggleIcon = el("span", "topic-icon", "+");
  toggleIcon.setAttribute("aria-hidden", "true");
  toggle.append(toggleHint, toggleIcon);
  h3.append(toggle);

  titleWrap.append(h3, el("p", "topic-desc", pick(topic.desc)));
  head.append(num, titleWrap);

  // Panel
  const panel = el("div", "topic-panel");
  panel.id = panelId;
  panel.hidden = !isOpen;

  const info = el("div", "topic-info");
  info.append(
    el("p", "label", t("journey.learned")),
    el("p", "topic-text", pick(topic.learned)),
    el("p", "label", t("journey.example")),
    el("p", "topic-text", pick(topic.example)),
    el("p", "label", t("journey.explain")),
    el("p", "topic-text", pick(topic.explain))
  );

  const lab = el("div", "topic-lab");
  const codeLabel = el("p", "label", t("journey.code"));
  const pre = el("pre", "code-block");
  const code = el("code");
  highlightInto(code, topic.code);
  pre.append(code);

  const actions = el("div", "code-actions");
  const copyBtn = el("button", "btn btn--small", t("journey.copy"));
  copyBtn.type = "button";
  copyBtn.dataset.action = "copy";
  const runBtn = el("button", "btn btn--small btn--accent", t("journey.run"));
  runBtn.type = "button";
  runBtn.dataset.action = "run";
  const resetBtn = el("button", "btn btn--small btn--ghost", t("journey.reset"));
  resetBtn.type = "button";
  resetBtn.dataset.action = "reset";
  actions.append(copyBtn, runBtn, resetBtn);

  const outLabel = el("p", "label", t("journey.output"));
  const output = el("output", "code-output");
  output.setAttribute("aria-live", "polite");
  setEmptyOutput(output);

  lab.append(codeLabel, pre, actions, outLabel, output);
  panel.append(info, lab);

  li.append(head, panel);
  return li;
}

function renderJourney() {
  const items = JOURNEY.map(createTopic);
  journeyList.replaceChildren(...items);
  document.dispatchEvent(new Event("contentrendered"));
}

// Нэг listener бүх товчийг удирдана (event delegation)
journeyList.addEventListener("click", async (event) => {
  const button = event.target.closest("button");
  if (!button) return;
  const item = button.closest(".topic");
  const topic = JOURNEY.find((x) => x.id === item.dataset.id);

  if (button.classList.contains("topic-toggle")) {
    const panel = item.querySelector(".topic-panel");
    const willOpen = panel.hidden;
    panel.hidden = !willOpen;
    button.setAttribute("aria-expanded", String(willOpen));
    button.querySelector(".topic-toggle-hint").textContent = willOpen ? t("journey.close") : t("journey.open");
    item.classList.toggle("is-open", willOpen);
    willOpen ? openTopics.add(topic.id) : openTopics.delete(topic.id);
    return;
  }

  const output = item.querySelector(".code-output");

  if (button.dataset.action === "copy") {
    try {
      await copyText(topic.code);
      button.textContent = t("journey.copied");
      setTimeout(() => (button.textContent = t("journey.copy")), 1500);
    } catch {
      button.textContent = getLang() === "en" ? "Failed" : "Алдаа";
    }
  }
  if (button.dataset.action === "run") runDemo(topic.demo, output);
  if (button.dataset.action === "reset") setEmptyOutput(output);
});

document.addEventListener("langchange", renderJourney);
renderJourney();
