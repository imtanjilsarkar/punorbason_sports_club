import { db } from "./firebase-config.js";
import { collection, getDocs } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import { t, getLang, onLangChange } from "./ui.js";
import { countUp, observeReveals } from "./site.js";

const esc = (s = "") => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const initials = (name = "") => name.trim().split(/\s+/).map(w => w[0]).join("").slice(0, 2).toUpperCase() || "--";

const POSITIONS = ["Forward", "Midfielder", "Defender", "Goalkeeper", "Substitute"];
let members = [];
let announcements = [];
let activeFilter = "all";

// ---------- SQUAD ----------
function renderFilters() {
  const box = document.getElementById("squadFilters");
  if (!box) return;
  const present = POSITIONS.filter(p => members.some(m => m.position === p));
  if (present.length < 2) { box.innerHTML = ""; return; }
  box.innerHTML = ["all", ...present].map(p =>
    `<button role="tab" class="filter ${p === activeFilter ? "on" : ""}" data-f="${p}" aria-selected="${p === activeFilter}">${p === "all" ? t("all") : t(p)}</button>`
  ).join("");
}

function renderMembers() {
  const box = document.getElementById("homeMembersList");
  if (!box) return;
  if (!members.length) {
    box.innerHTML = `<p class="empty">${t("noMembers")}</p>`;
    return;
  }
  const list = members.filter(m => activeFilter === "all" || m.position === activeFilter);
  box.innerHTML = list.map((m, i) => `
    <article class="player rv" style="--d:${Math.min(i, 8) * 0.05}s">
      ${m.jerseyNo ? `<span class="p-num" aria-hidden="true">${esc(m.jerseyNo)}</span>` : ""}
      <div class="p-avatar">${esc(initials(m.name))}</div>
      <h3 class="p-name">${esc(m.name || "Unnamed")}</h3>
      <p class="p-pos">${m.position ? esc(t(m.position)) : t("player")}${m.jerseyNo ? "" : ` · ${t("noJersey")}`}</p>
    </article>`).join("");
  observeReveals(box);
}

async function loadPublicMembers() {
  const box = document.getElementById("homeMembersList");
  if (!box) return;
  try {
    const snap = await getDocs(collection(db, "members"));
    members = snap.docs
      .map(d => ({ id: d.id, ...d.data() }))
      .filter(m => m.status === "active" || m.role === "admin")
      .sort((a, b) => (a.name || "").localeCompare(b.name || ""));

    const stat = document.getElementById("statMembers");
    if (stat) countUp(stat, members.length);

    renderFilters();
    renderMembers();
  } catch (err) {
    console.error(err);
    box.innerHTML = `<p class="empty">${t("loadFail")}</p>`;
    const stat = document.getElementById("statMembers");
    if (stat) stat.textContent = "—";
  }
}

document.getElementById("squadFilters")?.addEventListener("click", (e) => {
  const b = e.target.closest(".filter");
  if (!b) return;
  activeFilter = b.dataset.f;
  renderFilters();
  renderMembers();
});

// ---------- ANNOUNCEMENTS ----------
function renderAnnouncements() {
  const box = document.getElementById("homeAnnouncements");
  if (!box) return;
  if (!announcements.length) {
    box.innerHTML = `<p class="empty">${t("noNews")}</p>`;
    return;
  }
  const fmt = new Intl.DateTimeFormat(getLang() === "bn" ? "bn-BD" : "en-GB", { day: "numeric", month: "short", year: "numeric" });
  box.innerHTML = announcements.map((a, i) => {
    const d = a.createdAt?.seconds ? fmt.format(new Date(a.createdAt.seconds * 1000)) : "";
    return `
    <article class="news-item rv ${i === 0 ? "featured" : ""}" style="--d:${Math.min(i, 5) * 0.06}s">
      <span class="n-date">${esc(d)}</span>
      <div class="n-body">
        <h3>${esc(a.title || "")}</h3>
        <p>${esc(a.body || "")}</p>
      </div>
    </article>`;
  }).join("");
  observeReveals(box);
}

async function loadAnnouncements() {
  const box = document.getElementById("homeAnnouncements");
  if (!box) return;
  try {
    const snap = await getDocs(collection(db, "announcements"));
    announcements = snap.docs
      .map(d => ({ id: d.id, ...d.data() }))
      .sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
  } catch (err) {
    console.error(err);
    announcements = [];
  }
  renderAnnouncements();
}

onLangChange(() => { renderFilters(); renderMembers(); renderAnnouncements(); });

loadPublicMembers();
loadAnnouncements();
