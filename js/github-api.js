/*
 * API & Data Lab — GitHub REST API.
 * Өөрийн GitHub хэрэглэгчийн нэрээ энд бичнэ:
 */
const GITHUB_USERNAME = "enkhbaysgalanganbat-rgb";

// Token ашиглахгүй (frontend код нийтэд харагддаг). Нэвтрээгүй хүсэлт цагт 60 хүртэл.
const GH_CACHE_KEY = `mdj-gh-${GITHUB_USERNAME}`;
const GH_CACHE_MINUTES = 10;

const apiStatus = document.getElementById("api-status");
const apiProfile = document.getElementById("api-profile");
const repoList = document.getElementById("repo-list");
const retryBtn = document.getElementById("api-retry");
const jsonPreview = document.getElementById("json-preview");

// Сүүлийн төлөв — хэл солиход дахин зурахад хэрэгтэй
let ghState = { status: "idle", data: null, resetAt: null };

class RateLimitError extends Error {
  constructor(resetAt) {
    super("rate-limit");
    this.resetAt = resetAt;
  }
}

async function getJSON(url) {
  const res = await fetch(url, { headers: { Accept: "application/vnd.github+json" } });

  if ((res.status === 403 || res.status === 429) && res.headers.get("x-ratelimit-remaining") === "0") {
    const reset = Number(res.headers.get("x-ratelimit-reset")) * 1000;
    throw new RateLimitError(reset || Date.now() + 60 * 60 * 1000);
  }
  if (res.status === 404) throw new Error("not-found");
  if (!res.ok) throw new Error(`http-${res.status}`);
  return res.json();
}

function readCache() {
  try {
    const cached = JSON.parse(sessionStorage.getItem(GH_CACHE_KEY));
    if (cached && Date.now() - cached.savedAt < GH_CACHE_MINUTES * 60 * 1000) return cached;
  } catch {
    /* ignore */
  }
  return null;
}

function writeCache(data) {
  try {
    sessionStorage.setItem(GH_CACHE_KEY, JSON.stringify({ ...data, savedAt: Date.now() }));
  } catch {
    /* ignore */
  }
}

async function loadGitHub({ force = false } = {}) {
  if (!GITHUB_USERNAME || GITHUB_USERNAME === "YOUR_USERNAME") {
    ghState = { status: "not-configured" };
    renderGitHub();
    return;
  }

  const cached = !force && readCache();
  if (cached) {
    ghState = { status: "success", data: cached };
    renderGitHub();
    return;
  }

  ghState = { status: "loading" };
  renderGitHub();

  try {
    const base = `https://api.github.com/users/${encodeURIComponent(GITHUB_USERNAME)}`;
    const [profile, repos] = await Promise.all([
      getJSON(base),
      getJSON(`${base}/repos?sort=updated&per_page=6`),
    ]);
    const data = { profile, repos };
    writeCache(data);
    ghState = { status: "success", data };
  } catch (err) {
    if (err instanceof RateLimitError) ghState = { status: "rate-limit", resetAt: err.resetAt };
    else if (err.message === "not-found") ghState = { status: "not-found" };
    else ghState = { status: "error" };
  }
  renderGitHub();
}

function formatDate(iso) {
  const locale = getLang() === "en" ? "en-US" : "mn-MN";
  return new Date(iso).toLocaleDateString(locale, { year: "numeric", month: "short", day: "numeric" });
}

function renderRepo(repo) {
  const li = document.createElement("li");
  li.className = "repo";

  const link = document.createElement("a");
  link.className = "repo-link";
  link.href = repo.html_url;
  link.target = "_blank";
  link.rel = "noopener noreferrer";

  const name = document.createElement("span");
  name.className = "repo-name";
  name.textContent = repo.name;
  link.append(name);

  const desc = document.createElement("p");
  desc.className = "repo-desc";
  desc.textContent = repo.description || t("api.noDesc");

  const meta = document.createElement("p");
  meta.className = "repo-meta";
  if (repo.language) {
    const lang = document.createElement("span");
    lang.className = "repo-lang";
    lang.textContent = repo.language;
    meta.append(lang);
  }
  const stars = document.createElement("span");
  stars.textContent = `${repo.stargazers_count} ${t("api.stars")}`;
  const updated = document.createElement("span");
  updated.textContent = `${t("api.updated")}: ${formatDate(repo.updated_at)}`;
  meta.append(stars, updated);

  li.append(link, desc, meta);
  return li;
}

function renderJSON(profile) {
  // Хариуны жижиг хэсгийг л харуулна
  const sample = profile
    ? {
        login: profile.login,
        public_repos: profile.public_repos,
        followers: profile.followers,
        following: profile.following,
        html_url: profile.html_url,
      }
    : { login: "octocat", public_repos: 8, followers: 1000, following: 9, html_url: "https://github.com/octocat" };
  highlightInto(jsonPreview, JSON.stringify(sample, null, 2));
}

function renderGitHub() {
  const { status } = ghState;
  retryBtn.hidden = !["error", "rate-limit"].includes(status);
  apiStatus.className = `api-status api-status--${status}`;
  repoList.replaceChildren();

  if (status !== "success") {
    apiProfile.hidden = true;
    renderJSON(null);
  }

  if (status === "loading") {
    apiStatus.textContent = t("api.loading");
    for (let i = 0; i < 3; i++) {
      const skeleton = document.createElement("li");
      skeleton.className = "repo repo--skeleton";
      skeleton.setAttribute("aria-hidden", "true");
      repoList.append(skeleton);
    }
    return;
  }
  if (status === "not-configured") {
    apiStatus.textContent = t("api.notConfigured");
    return;
  }
  if (status === "not-found") {
    apiStatus.textContent = t("api.notFound");
    return;
  }
  if (status === "rate-limit") {
    const time = new Date(ghState.resetAt).toLocaleTimeString(getLang() === "en" ? "en-US" : "mn-MN", {
      hour: "2-digit",
      minute: "2-digit",
    });
    apiStatus.textContent = t("api.rateLimit", { time });
    return;
  }
  if (status === "error") {
    apiStatus.textContent = t("api.error");
    return;
  }

  if (status === "success") {
    const { profile, repos } = ghState.data;
    apiProfile.hidden = false;

    const avatar = document.getElementById("gh-avatar");
    avatar.src = profile.avatar_url;
    avatar.alt = t("api.avatarAlt", { name: profile.login });
    document.getElementById("gh-login").textContent = profile.login;
    document.getElementById("gh-link").href = profile.html_url;
    document.getElementById("gh-repos").textContent = profile.public_repos;
    document.getElementById("gh-followers").textContent = profile.followers;
    document.getElementById("gh-following").textContent = profile.following;

    renderJSON(profile);

    if (!repos.length) {
      apiStatus.textContent = t("api.empty");
      return;
    }
    apiStatus.textContent = t("api.success");
    repos.map(renderRepo).forEach((li) => repoList.append(li));
  }
}

retryBtn.addEventListener("click", () => loadGitHub({ force: true }));
document.addEventListener("langchange", renderGitHub);
loadGitHub();
