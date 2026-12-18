import { auth, db } from "./firebase-config.js";
import { onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import {
  doc,
  getDoc,
  getDocs,
  collection
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

// ===== HELPERS =====
function initials(name = "") {
  return name.trim().split(/\s+/).map(w => w[0]).join("").slice(0, 2).toUpperCase() || "--";
}

function monthLabel(yyyyMm) {
  if (!yyyyMm) return "-";
  const [y, m] = yyyyMm.split("-");
  const date = new Date(Number(y), Number(m) - 1, 1);
  return date.toLocaleString("en-US", { month: "short", year: "numeric" });
}

function getLastCompletedMonth() {
  const now = new Date();
  now.setDate(1);
  now.setMonth(now.getMonth() - 1); // last completed month
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
}

function generateMonthRange(startYYYYMM, endYYYYMM) {
  const months = [];
  let [y, m] = startYYYYMM.split("-").map(Number);
  const [ey, em] = endYYYYMM.split("-").map(Number);
  while (y < ey || (y === ey && m <= em)) {
    months.push(`${y}-${String(m).padStart(2, "0")}`);
    m++;
    if (m > 12) { m = 1; y++; }
  }
  return months;
}

function dueBadge(count) {
  if (count <= 0) return `<span class="badge ok">Paid</span>`;
  if (count === 1) return `<span class="badge warn">1 month due</span>`;
  return `<span class="badge due">${count} months due</span>`;
}

// ===== AUTH GUARD + LOAD =====
const loadingState = document.getElementById("loadingState");
const dashboardContent = document.getElementById("dashboardContent");

onAuthStateChanged(auth, async (user) => {
  if (!user) {
    window.location.href = "login.html";
    return;
  }

  try {
    // 1. Load my profile
    const mySnap = await getDoc(doc(db, "members", user.uid));
    if (!mySnap.exists()) {
      alert("Profile not found. Redirecting to home.");
      window.location.href = "index.html";
      return;
    }
    const me = { id: user.uid, ...mySnap.data() };

    // 2. Load all members & fees
    const membersSnap = await getDocs(collection(db, "members"));
    const allMembers = membersSnap.docs.map(d => ({ id: d.id, ...d.data() }));

    const feesSnap = await getDocs(collection(db, "fees"));
    const allFees = feesSnap.docs.map(d => ({ id: d.id, ...d.data() }));

    const lastCompleted = getLastCompletedMonth();

    // Compute paid months per member
    const paidByMember = {};
    allFees.forEach(f => {
      if (!f.memberId) return;
      if (!paidByMember[f.memberId]) paidByMember[f.memberId] = new Set();
      if (f.status === "paid") {
        const ym = `${f.year}-${String(f.month).padStart(2, "0")}`;
        paidByMember[f.memberId].add(ym);
      }
    });

    // Compute due months per member
    const dueByMember = {};
    allMembers.forEach(m => {
      const join = m.joinMonth || lastCompleted;
      const months = generateMonthRange(join, lastCompleted);
      const paidSet = paidByMember[m.id] || new Set();
      dueByMember[m.id] = months.filter(ym => !paidSet.has(ym)).length;
    });

    // ===== RENDER MY PROFILE =====
    document.getElementById("myAvatar").textContent = initials(me.name);
    document.getElementById("myName").textContent = me.name || "-";
    document.getElementById("myUsername").textContent = `@${me.username || "-"}`;
    document.getElementById("myStatusBadge").innerHTML =
      me.status === "active"
        ? `<span class="badge ok">Active</span>`
        : `<span class="badge warn">Pending approval</span>`;
    document.getElementById("myPhone").textContent = me.phone || "-";
    document.getElementById("myJersey").textContent = me.jerseyNo || "-";
    document.getElementById("myPosition").textContent = me.position || "-";
    document.getElementById("myJoinMonth").textContent = monthLabel(me.joinMonth);

    const myDue = dueByMember[me.id] || 0;
    const dueBanner = document.getElementById("myDueBanner");
    const dueText = document.getElementById("myDueText");
    if (myDue > 0) {
      dueBanner.classList.add("has-due");
      dueText.textContent = `${myDue} month${myDue > 1 ? "s" : ""} · ${myDue * 50} tk`;
    } else {
      dueBanner.classList.remove("has-due");
      dueText.textContent = "0 tk";
    }

    // ===== PENDING LOGIC =====
    const isPending = me.status !== "active";
    if (isPending) {
      document.getElementById("pendingNotice").style.display = "block";
      document.getElementById("feeSections").style.display = "none";
    }

    // ===== MY FEE HISTORY =====
    const myFees = allFees
      .filter(f => f.memberId === me.id)
      .sort((a, b) => (a.year - b.year) || (a.month - b.month));

    const myFeesTbody = document.querySelector("#myFeesTable tbody");
    myFeesTbody.innerHTML = myFees.map(f => {
      const ym = `${f.year}-${String(f.month).padStart(2, "0")}`;
      const paidDate = f.paidDate?.seconds
        ? new Date(f.paidDate.seconds * 1000).toLocaleDateString()
        : "-";
      return `
        <tr>
          <td>${monthLabel(ym)}</td>
          <td>${f.amount} tk</td>
          <td>${f.status === "paid" ? `<span class="badge ok">Paid</span>` : `<span class="badge due">Unpaid</span>`}</td>
          <td>${paidDate}</td>
        </tr>
      `;
    }).join("") || `<tr><td colspan="4">No fee records yet.</td></tr>`;

    // ===== ALL MEMBERS =====
    const membersList = document.getElementById("allMembersList");
    membersList.innerHTML = allMembers.map(m => {
      const due = dueByMember[m.id] || 0;
      return `
        <div class="member-row">
          <div class="member-left">
            <div class="avatar">${initials(m.name)}</div>
            <div>
              <div class="member-name">${m.name || "Unnamed"}</div>
              <div class="member-sub">
                ${m.jerseyNo ? `#${m.jerseyNo}` : "No jersey"} · ${m.position || "No position"}
              </div>
            </div>
          </div>
          ${dueBadge(due)}
        </div>
      `;
    }).join("") || `<p>No members yet.</p>`;

    // ===== ALL FEES =====
    const allFeesTbody = document.querySelector("#allFeesTable tbody");
    const sortedFees = [...allFees].sort((a, b) => (b.year - a.year) || (b.month - a.month));
    allFeesTbody.innerHTML = sortedFees.map(f => {
      const m = allMembers.find(x => x.id === f.memberId);
      const ym = `${f.year}-${String(f.month).padStart(2, "0")}`;
      return `
        <tr>
          <td>${m?.name || "Unknown"}</td>
          <td>${monthLabel(ym)}</td>
          <td>${f.amount} tk</td>
          <td>${f.status === "paid" ? `<span class="badge ok">Paid</span>` : `<span class="badge due">Unpaid</span>`}</td>
        </tr>
      `;
    }).join("") || `<tr><td colspan="4">No fee records yet.</td></tr>`;

    // Show dashboard
    loadingState.style.display = "none";
    dashboardContent.style.display = "block";

  } catch (err) {
    console.error(err);
    loadingState.innerHTML = `<p style="color:var(--danger);">Failed to load dashboard. Check Firestore rules.</p>`;
  }
});

// ===== LOGOUT =====
const logoutBtn = document.getElementById("logoutBtn");
if (logoutBtn) {
  logoutBtn.addEventListener("click", async () => {
    await signOut(auth);
    window.location.href = "index.html";
  });
}