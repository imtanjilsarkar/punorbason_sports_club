import { db } from "./firebase-config.js";
import { collection, getDocs } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

function initials(name = "") {
  return name.trim().split(/\s+/).map(w => w[0]).join("").slice(0, 2).toUpperCase() || "--";
}

async function loadPublicMembers() {
  const container = document.getElementById("homeMembersList");
  if (!container) return;

  try {
    const snap = await getDocs(collection(db, "members"));
    const members = snap.docs
      .map(d => ({ id: d.id, ...d.data() }))
      .filter(m => m.status === "active" || m.role === "admin") // show approved members
      .sort((a, b) => (a.name || "").localeCompare(b.name || ""));

    if (members.length === 0) {
      container.innerHTML = `<p style="color:var(--muted);font-size:.9rem;">No members yet.</p>`;
      return;
    }

    container.innerHTML = members.map(m => `
      <div class="member-row">
        <div class="member-left">
          <div class="avatar">${initials(m.name)}</div>
          <div>
            <div class="member-name">${m.name || "Unnamed"}</div>
            <div class="member-sub">
              ${m.jerseyNo ? `#${m.jerseyNo}` : "No jersey"} · ${m.position || "Player"}
            </div>
          </div>
        </div>
      </div>
    `).join("");
  } catch (err) {
    console.error(err);
    container.innerHTML = `<p style="color:var(--danger);font-size:.9rem;">Could not load members.</p>`;
  }
}

async function loadAnnouncements() {
  const container = document.getElementById("homeAnnouncements");
  if (!container) return;

  try {
    const snap = await getDocs(collection(db, "announcements"));
    const list = snap.docs
      .map(d => ({ id: d.id, ...d.data() }))
      .sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));

    if (list.length === 0) {
      container.innerHTML = `<p style="color:var(--muted);font-size:.9rem;">No announcements yet.</p>`;
      return;
    }

    container.innerHTML = list.map(a => `
      <div style="padding:10px 0;border-bottom:1px solid var(--border);">
        <div style="font-weight:600;">${a.title || ""}</div>
        <div style="font-size:.9rem;color:var(--muted);margin-top:2px;">${a.body || ""}</div>
      </div>
    `).join("");
  } catch (err) {
    console.error(err);
    container.innerHTML = `<p style="color:var(--muted);font-size:.9rem;">No announcements yet.</p>`;
  }
}

loadPublicMembers();
loadAnnouncements();