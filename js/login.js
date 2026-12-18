import { auth, db } from "./firebase-config.js";
import {
  signInWithEmailAndPassword,
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import {
  doc,
  getDoc
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const usernameToEmail = (u) => `${u.trim().toLowerCase()}@punorbason.club`;

// Detect admin vs member: admin password has 6+ chars (no double underscore from 4-digit PIN)
function toPassword(input) {
  const val = input.trim();
  if (/^\d{4}$/.test(val)) return `${val}__`; // 4-digit PIN → 6-char password
  return val; // Admin password used as-is
}

const form = document.getElementById("loginForm");
const errorEl = document.getElementById("loginError");
const loginBtn = document.getElementById("loginBtn");

function showError(msg) {
  errorEl.textContent = msg;
  errorEl.classList.add("show");
}

function clearError() {
  errorEl.textContent = "";
  errorEl.classList.remove("show");
}

async function redirectByRole(uid) {
  try {
    const snap = await getDoc(doc(db, "members", uid));
    if (!snap.exists()) {
      showError("No profile found for this account.");
      return;
    }
    const role = snap.data().role || "member";
    window.location.href = role === "admin" ? "admin.html" : "member.html";
  } catch (err) {
    console.error(err);
    showError("Could not read profile. Check Firestore rules.");
  }
}

// If already logged in, send them straight to their dashboard
onAuthStateChanged(auth, async (user) => {
  if (user) {
    const snap = await getDoc(doc(db, "members", user.uid));
    if (snap.exists()) {
      const role = snap.data().role || "member";
      window.location.href = role === "admin" ? "admin.html" : "member.html";
    }
  }
});

if (form) {
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    clearError();

    const username = document.getElementById("loginUsername").value.trim();
    const rawPass = document.getElementById("loginPin").value.trim();

    if (!username) return showError("Please enter your username.");
    if (!rawPass) return showError("Please enter your PIN or password.");

    loginBtn.disabled = true;
    loginBtn.textContent = "Logging in...";

    try {
      const email = usernameToEmail(username);
      const password = toPassword(rawPass);

      const cred = await signInWithEmailAndPassword(auth, email, password);
      await redirectByRole(cred.user.uid);
    } catch (err) {
      console.error(err);
      if (
        err.code === "auth/invalid-credential" ||
        err.code === "auth/wrong-password" ||
        err.code === "auth/user-not-found"
      ) {
        showError("Wrong username or PIN.");
      } else {
        showError("Login failed. Try again.");
      }
    } finally {
      loginBtn.disabled = false;
      loginBtn.textContent = "Login";
    }
  });
}