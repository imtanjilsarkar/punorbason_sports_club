import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyCXsZQB-DJviFRlhi8J8LVpxoLMuD7Oup4",
  authDomain: "punorbason-sports-club.firebaseapp.com",
  projectId: "punorbason-sports-club",
  storageBucket: "punorbason-sports-club.firebasestorage.app",
  messagingSenderId: "683343825457",
  appId: "1:683343825457:web:e0110357e55a95873a2310",
  measurementId: "G-DDYE57RDBY"
};

export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);