import { db } from "./firebase.js";
import { collection, addDoc, query, orderBy, onSnapshot, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import { computeProgress, thankMessage, fmt } from "./progress.js";
import { readReceipt } from "./ocr.js";

const $ = id => document.getElementById(id);
let uid = null, file = null, source = "receipt";

document.addEventListener("userready", e => {
  const user = e.detail; if (!user) return;
  uid = user.uid;
  $("hello").textContent = `Welcome back, ${user.displayName || "friend"}!`;
  // Private by path: only users/{myUid}/donations is ever read.
  onSnapshot(query(collection(db, "users", uid, "donations"), orderBy("createdAt", "desc")), snap => {
    renderAll(snap.docs.map(d => d.data({ serverTimestamps: "estimate" })).filter(d => d.status === "confirmed"));
  }, () => { $("histList").innerHTML = "<li>Could not load your donations. Please refresh.</li>"; });
});

function renderAll(items) {
  const total = items.reduce((s, d) => s + d.amount, 0);
  ["total", "total2"].forEach(i => $(i).textContent = fmt(total) + " DT");
  ["count", "count2"].forEach(i => $(i).textContent = items.length);
  const html = computeProgress(total).map(p => `<div class="card pb"><h3><span>${p.icon} ${p.name}</span><span>${p.pct.toFixed(1)}%</span></h3>
    <div class="bar" role="progressbar" aria-valuenow="${p.pct.toFixed(1)}" aria-valuemin="0" aria-valuemax="100"><i data-w="${p.pct}"></i></div>
    <small>${fmt(p.allocated)} DT of ${fmt(p.target)} DT (DEMO target, ${Math.round(p.share * 100)}% DEMO allocation)</small></div>`).join("");
  ["bars", "bars2"].forEach(i => $(i).innerHTML = html);
  requestAnimationFrame(() => requestAnimationFrame(() => document.querySelectorAll(".bar i").forEach(b => b.style.width = b.dataset.w + "%")));
  const row = d => `<li><span><b>${fmt(d.amount)} DT</b> <span class="tag">${d.source === "manual" ? "Manual entry" : "Receipt"}</span><br><small>${d.createdAt ? d.createdAt.toDate().toLocaleString() : "..."}</small><br><small>${thankMessage(d.amount)}</small></span><span class="tag">Confirmed by you</span></li>`;
  $("histList").innerHTML = items.length ? items.map(row).join("") : "<li>No donations yet. Upload your first receipt to start your journey.</li>";
  $("recent").innerHTML = items.length ? items.slice(0, 3).map(row).join("") : "<li>Nothing yet. Your first thank-you is one receipt away.</li>";
}

function view() {
  let h = (location.hash || "#dashboard").slice(1);
  if (!["dashboard", "upload", "history"].includes(h)) h = "dashboard";
  ["dashboard", "upload", "history"].forEach(v => $("view-" + v).classList.toggle("hidden", v !== h));
}
addEventListener("hashchange", view); view();

const drop = $("drop"), input = $("fileInput"), msg = (t, c = "err") => { const m = $("umsg"); m.textContent = t; m.className = "msg " + c; };
drop.onclick = () => input.click();
["dragover", "dragenter"].forEach(ev => drop.addEventListener(ev, e => { e.preventDefault(); drop.classList.add("over"); }));
["dragleave", "drop"].forEach(ev => drop.addEventListener(ev, e => { e.preventDefault(); drop.classList.remove("over"); }));
drop.addEventListener("drop", e => pick(e.dataTransfer.files[0]));
input.onchange = () => pick(input.files[0]);
$("remove").onclick = reset;

function reset() {
  if (file) URL.revokeObjectURL($("preview").src);
  file = null; input.value = ""; $("preview").style.display = "none"; $("preview").removeAttribute("src");
  ["remove", "result", "scan"].forEach(i => $(i).classList.add("hidden")); $("umsg").className = "msg";
}
function pick(f) {
  if (!f) return;
  reset();
  if (!["image/jpeg", "image/png"].includes(f.type)) return msg("Please choose a JPG, JPEG or PNG image.");
  if (f.size > 10 * 1024 * 1024) return msg("Image is too large (max 10 MB).");
  file = f; $("preview").src = URL.createObjectURL(f); $("preview").style.display = "block";
  $("remove").classList.remove("hidden"); $("scan").classList.remove("hidden");
}
$("scan").onclick = async () => {
  $("scan").disabled = true; $("progress").textContent = "Reading your receipt... 0%"; $("progress").classList.remove("hidden");
  try {
    const { found } = await readReceipt(file, p => $("progress").textContent = `Reading your receipt... ${p}%`);
    if (found) { source = "receipt"; $("amount").value = found.amount; $("found").textContent = `We found the line "${found.line}". Please check the amount.`; }
    else { source = "manual"; $("amount").value = ""; $("found").textContent = "We could not find the 'Don volontaire SOS' line. Type your amount, or retry with a clearer photo."; }
  } catch (e) { source = "manual"; $("amount").value = ""; $("found").textContent = "Reading failed (offline or unreadable image). You can type the amount or retry."; }
  $("progress").classList.add("hidden"); $("scan").disabled = false; $("result").classList.remove("hidden");
};
$("amount").oninput = () => { source = "manual"; };
$("confirm").onclick = async () => {
  const a = Math.round(parseFloat($("amount").value) * 1000) / 1000;
  if (!(a > 0) || a > 1000) return msg("Enter a valid amount between 0.001 and 1000 DT.");
  $("confirm").disabled = true;
  try {
    // Amount is confirmed BY THE USER (OCR is a helper, it does not prove authenticity).
    await addDoc(collection(db, "users", uid, "donations"), { amount: a, createdAt: serverTimestamp(), source, status: "confirmed" });
    sessionStorage.setItem("lastDonation", String(a));
    reset(); location.href = "thank-you.html";
  } catch (e) { msg("Could not save. Check your connection and try again."); $("confirm").disabled = false; }
};
