import { auth, db } from "./firebase-config.js";
import { onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import {
  doc,
  getDoc,
  getDocs,
  updateDoc,
  setDoc,
  serverTimestamp,
  collection
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

// ===== HELPERS =====
function getLastCompletedMonth() {
  const now = new Date();
  now.setDate(1);
  now.setMonth(now.getMonth() - 1);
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

function monthLabel(yyyyMm) {
  if (!yyyyMm) return "-";
  const [y, m] = yyyyMm.split("-");
  return new Date(Number(y), Number(m) - 1, 1)
    .toLocaleString("en-US", { month: "short", year: "2-digit" });
}

function showToast(msg, type = "success") {
  const container = document.getElementById("toastContainer");
  const el = document.createElement("div");
  el.className = `toast ${type}`;
  el.textContent = msg;
  container.appendChild(el);
  setTimeout(() => {
    el.style.opacity = "0";
    el.style.transition = "all .3s ease";
    setTimeout(() => el.remove(), 300);
  }, 3200);
}

// ===== STATE =====
let allMembers = [];
let allFees = [];
let paidByMember = {};

// ===== AUTH GUARD: ADMIN ONLY =====
onAuthStateChanged(auth, async (user) => {
  if (!user) {
    window.location.href = "login.html";
    return;
  }
  const snap = await getDoc(doc(db, "members", user.uid));
  if (!snap.exists() || snap.data().role !== "admin") {
    alert("Access denied. Admin only.");
    window.location.href = "member.html";
    return;
  }
  await loadData();
});

async function loadData() {
  const membersSnap = await getDocs(collection(db, "members"));
  allMembers = membersSnap.docs.map(d => ({ id: d.id, ...d.data() }));

  const feesSnap = await getDocs(collection(db, "fees"));
  allFees = feesSnap.docs.map(d => ({ id: d.id, ...d.data() }));

  paidByMember = {};
  allFees.forEach(f => {
    if (!paidByMember[f.memberId]) paidByMember[f.memberId] = {};
    if (f.status === "paid") {
      const ym = `${f.year}-${String(f.month).padStart(2, "0")}`;
      paidByMember[f.memberId][ym] = true;
    }
  });

  renderSummary();
  renderPending();
  renderFeeMatrix();
}

function computeDue(member) {
  const lastCompleted = getLastCompletedMonth();
  const join = member.joinMonth || lastCompleted;
  const months = generateMonthRange(join, lastCompleted);
  const paidMap = paidByMember[member.id] || {};
  return months.filter(ym => !paidMap[ym]).length;
}

function renderSummary() {
  const lastCompleted = getLastCompletedMonth();

  const pendingCount = allMembers.filter(m => m.status !== "active").length;
  const totalDueMonths = allMembers.reduce((sum, m) => sum + computeDue(m), 0);

  const collectedThisMonth = allFees
    .filter(f => {
      const ym = `${f.year}-${String(f.month).padStart(2, "0")}`;
      return f.status === "paid" && ym === lastCompleted;
    })
    .reduce((sum, f) => sum + (f.amount || 50), 0);

  document.getElementById("statMembers").textContent = allMembers.length;
  document.getElementById("statCollected").textContent = `${collectedThisMonth} tk`;
  document.getElementById("statDue").textContent = `${totalDueMonths * 50} tk`;
  document.getElementById("statPending").textContent = pendingCount;
}

function renderPending() {
  const list = document.getElementById("pendingList");
  const pending = allMembers.filter(m => m.status !== "active");

  if (pending.length === 0) {
    list.innerHTML = `<p style="color:var(--muted);font-size:.9rem;">No pending approvals.</p>`;
    return;
  }

  list.innerHTML = pending.map(m => `
    <div class="member-row">
      <div class="member-left">
        <div>
          <div class="member-name">${m.name}</div>
          <div class="member-sub">@${m.username} · ${m.phone || ""}</div>
        </div>
      </div>
      <button class="btn btn-primary" data-approve="${m.id}" style="padding:6px 14px;font-size:.85rem;">
        Approve
      </button>
    </div>
  `).join("");

  list.querySelectorAll("[data-approve]").forEach(btn => {
    btn.addEventListener("click", async () => {
      const uid = btn.getAttribute("data-approve");
      await updateDoc(doc(db, "members", uid), { status: "active" });
      showToast("Member approved");
      await loadData();
    });
  });
}

function renderFeeMatrix() {
  const table = document.getElementById("feeMatrix");
  const thead = table.querySelector("thead");
  const tbody = table.querySelector("tbody");

  // Determine month range across all members (from earliest join to current month)
  const now = new Date();
  const currentYM = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;

  if (allMembers.length === 0) {
    thead.innerHTML = "";
    tbody.innerHTML = `<tr><td>No members yet.</td></tr>`;
    return;
  }

  const earliest = allMembers
    .map(m => m.joinMonth || currentYM)
    .sort()[0];

  const months = generateMonthRange(earliest, currentYM);

  thead.innerHTML = `
    <tr>
      <th class="member-col">Member</th>
      ${months.map(ym => `<th>${monthLabel(ym)}</th>`).join("")}
    </tr>
  `;

  tbody.innerHTML = allMembers.map(m => {
    const paidMap = paidByMember[m.id] || {};
    const cells = months.map(ym => {
      const isPaid = !!paidMap[ym];
      return `
        <td class="fee-cell ${isPaid ? "paid" : "unpaid"}"
            data-uid="${m.id}" data-ym="${ym}">
          ${isPaid ? "Paid" : "Unpaid"}
        </td>
      `;
    }).join("");

    return `
      <tr>
        <td class="member-col">
          <input type="checkbox" class="fee-check" data-member="${m.id}" />
          ${m.name}
        </td>
        ${cells}
      </tr>
    `;
  }).join("");

  // Click on a cell toggles paid/unpaid
  tbody.querySelectorAll(".fee-cell").forEach(cell => {
    cell.addEventListener("click", async () => {
      const uid = cell.getAttribute("data-uid");
      const ym = cell.getAttribute("data-ym");
      const [year, month] = ym.split("-").map(Number);
      const docId = `${uid}_${ym}`;
      const ref = doc(db, "fees", docId);

      const isPaid = cell.classList.contains("paid");
      if (isPaid) {
        await setDoc(ref, {
          memberId: uid, month, year, amount: 50,
          status: "unpaid", paidDate: null, recordedBy: auth.currentUser?.uid || null
        });
      } else {
        await setDoc(ref, {
          memberId: uid, month, year, amount: 50,
          status: "paid", paidDate: serverTimestamp(),
          recordedBy: auth.currentUser?.uid || null
        });
      }
      await loadData();
    });
  });
}

// ===== BULK PAID / UNPAID =====
async function bulkUpdate(status) {
  const checkedMembers = [...document.querySelectorAll(".fee-check:checked")]
    .map(cb => cb.getAttribute("data-member"));

  if (checkedMembers.length === 0) {
    showToast("Select at least one member row first.", "error");
    return;
  }

  const now = new Date();
  const currentYM = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
  const earliest = allMembers
    .map(m => m.joinMonth || currentYM)
    .sort()[0];
  const months = generateMonthRange(earliest, currentYM);

  for (const uid of checkedMembers) {
    for (const ym of months) {
      const docId = `${uid}_${ym}`;
      const [year, month] = ym.split("-").map(Number);
      await setDoc(doc(db, "fees", docId), {
        memberId: uid,
        month,
        year,
        amount: 50,
        status,
        paidDate: status === "paid" ? serverTimestamp() : null,
        recordedBy: auth.currentUser?.uid || null
      });
    }
  }
  showToast(`Selected members marked ${status}`);
  await loadData();
}

document.getElementById("bulkPaidBtn").addEventListener("click", () => bulkUpdate("paid"));
document.getElementById("bulkUnpaidBtn").addEventListener("click", () => bulkUpdate("unpaid"));

// ===== MANUAL ADD MEMBER =====
// Note: Creating an Auth account from client SDK logs in the new user and logs out admin!
// So for now, manual "Add Member" is implemented as creating the member document only (admin-approved),
// and we keep Firebase Auth account creation to self-registration.

// Wait — creating a member without Auth account means they cannot log in yet.
// So we provide a simple flow: add them to `members` with status active, and they can later register? 
// Better approach: keep manual add member disabled or explain. For now let's not create fake Auth users from client.

const addForm = document.getElementById("addMemberForm");
if (addForm) {
  addForm.addEventListener("submit", (e) => {
    e.preventDefault();
    document.getElementById("addMemberError").textContent =
      "Manual Auth creation requires Cloud Function / Admin SDK (paid). Use Make Profile self-registration instead.";
    document.getElementById("addMemberError").classList.add("show");
  });
}

// ===== LOGOUT =====
document.getElementById("logoutBtn").addEventListener("click", async () => {
  await signOut(auth);
  window.location.href = "index.html";
});