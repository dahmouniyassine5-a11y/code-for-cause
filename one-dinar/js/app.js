// Shared on every page: banner, navigation (depends on auth), route protection, footer.
import { auth } from "./firebase.js";
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { logout } from "./auth.js";

const links = user => user
  ? [["dashboard.html", "Dashboard"], ["dashboard.html#upload", "Upload receipt"], ["dashboard.html#history", "My donations"], ["index.html#about", "About"]]
  : [["index.html", "Home"], ["index.html#about", "About"], ["login.html", "Login"], ["register.html", "Register"]];

function render(user) {
  document.body.insertAdjacentHTML("afterbegin",
    `<div class="proto">Hackathon prototype by SOS SUP'COM students. This is NOT the official SOS Villages d'Enfants site. Numbers marked DEMO are invented.</div>
     <header class="top"><div class="wrap"><a class="brand" href="index.html">❤ One Dinar. A Bigger Future.</a><nav id="navlinks"></nav></div></header>`);
  const nav = document.getElementById("navlinks");
  links(user).forEach(([h, t]) => { const a = document.createElement("a"); a.href = h; a.textContent = t; nav.append(a); });
  if (user) { const b = document.createElement("button"); b.textContent = "Logout"; b.onclick = logout; nav.append(b); }
  document.body.insertAdjacentHTML("beforeend",
    `<footer><div class="wrap">Hackathon prototype, not the official SOS site. It thanks donors and never collects donations or payments. Receipt images are never stored; only the amount is kept. Built with Firebase and Tesseract.js (no templates reused).</div></footer>`);
}
onAuthStateChanged(auth, user => {
  if (document.body.dataset.protected === "1" && !user) return location.replace("login.html");
  if (document.body.dataset.guest === "1" && user) return location.replace("dashboard.html");
  render(user);
  document.dispatchEvent(new CustomEvent("userready", { detail: user }));
}, { once: false });
