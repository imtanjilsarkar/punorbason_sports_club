import { auth, db } from "./firebase-config.js";
import {
  createUserWithEmailAndPassword,
  signOut
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import {
  doc,
  setDoc,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

// ===== HELPERS =====
const usernameToEmail = (u) => `${u.trim().toLowerCase()}@punorbason.club`;
const pinToPassword = (pin) => `${pin}__`; // 4 digits + 2 underscores = 6 chars

function getCurrentYearMonth() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  return `${y}-${m}`;
}

function showToast(message, type = "success") {
  const container = document.getElementById("toastContainer");
  if (!container) return;
  const el = document.createElement("div");
  el.className = `toast ${type}`;
  el.textContent = message;
  container.appendChild(el);
  setTimeout(() => {
    el.style.opacity = "0";
    el.style.transform = "translateY(-10px)";
    el.style.transition = "all .3s ease";
    setTimeout(() => el.remove(), 300);
  }, 3200);
}

// ===== MODAL CONTROL =====
const modal = document.getElementById("profileModal");
const openBtn = document.getElementById("openProfileModal");
const closeBtn = document.getElementById("closeProfileModal");

function openModal() {
  modal.classList.add("open");
  modal.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
  setTimeout(() => document.getElementById("fullName")?.focus(), 250);
}

function closeModal() {
  modal.classList.remove("open");
  modal.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
}

document.querySelectorAll("[data-open-profile]").forEach((b) => b.addEventListener("click", openModal));
if (location.hash === "#profile") setTimeout(openModal, 400);
if (closeBtn) closeBtn.addEventListener("click", closeModal);

if (modal) {
  modal.addEventListener("click", (e) => {
    if (e.target === modal) closeModal();
  });
}

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && modal?.classList.contains("open")) closeModal();
});

// ===== FORM SUBMIT =====
const form = document.getElementById("profileForm");
const errorEl = document.getElementById("profileError");
const submitBtn = document.getElementById("submitProfileBtn");

function showError(msg) {
  errorEl.textContent = msg;
  errorEl.classList.add("show");
}

function clearError() {
  errorEl.textContent = "";
  errorEl.classList.remove("show");
}

if (form) {
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    clearError();

    const fullName = document.getElementById("fullName").value.trim();
    const phone = document.getElementById("phone").value.trim();
    const username = document.getElementById("username").value.trim().toLowerCase();
    const pin = document.getElementById("pin").value.trim();
    const jerseyNo = document.getElementById("jerseyNo").value.trim();
    const position = document.getElementById("position").value;

    // Basic validation
    if (!fullName) return showError("Full name is required.");
    if (!phone) return showError("Mobile number is required.");
    if (!/^[a-zA-Z0-9_]{3,20}$/.test(username)) {
      return showError("Username must be 3-20 letters/numbers (no spaces).");
    }
    if (!/^\d{4}$/.test(pin)) {
      return showError("PIN must be exactly 4 digits.");
    }

    submitBtn.disabled = true;
    submitBtn.textContent = "Creating...";

    try {
      const email = usernameToEmail(username);
      const password = pinToPassword(pin);

      const cred = await createUserWithEmailAndPassword(auth, email, password);
      const uid = cred.user.uid;
      const joinMonth = getCurrentYearMonth();

      // Save member profile
      await setDoc(doc(db, "members", uid), {
        name: fullName,
        phone,
        username,
        jerseyNo,
        position,
        role: "member",
        status: "pending",
        joinMonth,
        createdAt: serverTimestamp()
      });

      // Create first month's fee record (unpaid)
      await setDoc(doc(db, "fees", `${uid}_${joinMonth}`), {
        memberId: uid,
        month: Number(joinMonth.split("-")[1]),
        year: Number(joinMonth.split("-")[0]),
        amount: 50,
        status: "unpaid",
        paidDate: null,
        recordedBy: null
      });

      showToast("Profile created. You are logged in.", "success");
      closeModal();

      // Redirect to member dashboard after a short pause
      setTimeout(() => {
        window.location.href = "member.html";
      }, 900);
    } catch (err) {
      console.error(err);
      if (err.code === "auth/email-already-in-use") {
        showError("That username is already taken. Try another.");
      } else if (err.code === "auth/weak-password") {
        showError("PIN is not valid for Firebase. Use exactly 4 digits.");
      } else {
        showError("Could not create profile. Check your connection and try again.");
      }
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = "Create Profile";
    }
  });
}