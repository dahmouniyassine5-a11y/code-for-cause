import { auth, db } from "./firebase.js";
import { createUserWithEmailAndPassword, signInWithEmailAndPassword, sendPasswordResetEmail, updateProfile, signOut }
  from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { doc, setDoc, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const $ = id => document.getElementById(id);
const show = (t, c = "err") => { const m = $("msg"); m.textContent = t; m.className = "msg " + c; };
const errText = e => ({
  "auth/invalid-credential": "Incorrect email or password.", "auth/wrong-password": "Incorrect email or password.",
  "auth/user-not-found": "Incorrect email or password.", "auth/email-already-in-use": "This email already has an account.",
  "auth/invalid-email": "Please enter a valid email.", "auth/weak-password": "Password must have at least 6 characters.",
  "auth/too-many-requests": "Too many attempts. Try again later.", "auth/network-request-failed": "Network error. Check your connection."
}[e.code] || "Something went wrong. Please try again.");

export const logout = async () => { await signOut(auth); location.href = "login.html"; };

const pwToggle = $("togglePw");
if (pwToggle) pwToggle.onclick = () => { const p = $("password"); p.type = p.type === "password" ? "text" : "password"; };

const login = $("loginForm");
if (login) {
  login.onsubmit = async e => {
    e.preventDefault();
    try { await signInWithEmailAndPassword(auth, $("email").value.trim(), $("password").value); location.href = "dashboard.html"; }
    catch (err) { show(errText(err)); }
  };
  $("forgot").onclick = async e => {
    e.preventDefault();
    const email = $("email").value.trim();
    if (!email) return show("Enter your email above first, then click 'Forgot password'.");
    try { await sendPasswordResetEmail(auth, email); show("Reset email sent. Check your inbox.", "ok"); }
    catch (err) { show(errText(err)); }
  };
}
const reg = $("registerForm");
if (reg) reg.onsubmit = async e => {
  e.preventDefault();
  const name = $("name").value.trim(), email = $("email").value.trim(), pw = $("password").value;
  if (name.length < 2) return show("Please enter your name.");
  if (pw.length < 6) return show("Password must have at least 6 characters.");
  if (pw !== $("confirm").value) return show("Passwords do not match.");
  try {
    const { user } = await createUserWithEmailAndPassword(auth, email, pw);
    await updateProfile(user, { displayName: name });
    await setDoc(doc(db, "users", user.uid, "profile", "main"), { name, email, createdAt: serverTimestamp() });
    location.href = "dashboard.html";
  } catch (err) { show(errText(err)); }
};
