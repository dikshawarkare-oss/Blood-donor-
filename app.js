// LifeLink demo app. Data is stored in this browser only (localStorage), not in a secure server.
const $ = (id) => document.getElementById(id);
const DB = {
  users: "lifelink_users_v1",
  requests: "lifelink_requests_v1",
  session: "lifelink_session_v1"
};
const ADMIN = { name: "Demo Admin", email: "admin@lifelink.demo", password: "Admin123", role: "admin" };
const get = (key) => JSON.parse(localStorage.getItem(key) || "[]");
const put = (key, value) => localStorage.setItem(key, JSON.stringify(value));
const session = () => JSON.parse(localStorage.getItem(DB.session) || "null");
function toast(message) {
  $("toast").textContent = message; $("toast").style.display = "block";
  clearTimeout(window.toastTimer); window.toastTimer = setTimeout(() => $("toast").style.display = "none", 2800);
}
function go(page) {
  if (page === "admin" && session()?.role !== "admin") { toast("Please login with the demo admin account."); page = "login"; }
  if (page === "request" && !session()) { toast("Please login before submitting a request."); page = "login"; }
  document.querySelectorAll(".page").forEach(p => p.classList.toggle("active", p.id === page));
  document.querySelectorAll("nav a[data-page]").forEach(a => a.classList.toggle("active", a.dataset.page === page));
  if (page === "find") renderDonors();
  if (page === "admin") renderAdmin();
  window.scrollTo({top:0,behavior:"smooth"});
}
document.addEventListener("click", e => {
  const nav = e.target.closest("[data-page]");
  const goBtn = e.target.closest("[data-go]");
  if (nav) { e.preventDefault(); go(nav.dataset.page); }
  if (goBtn) go(goBtn.dataset.go);
});
function updateNav() {
  const s = session();
  $("login-link").classList.toggle("hidden", !!s);
  $("logout-btn").classList.toggle("hidden", !s);
  $("admin-link").classList.toggle("hidden", s?.role !== "admin");
}
$("logout-btn").addEventListener("click", () => {
  localStorage.removeItem(DB.session); updateNav(); toast("You have logged out."); go("home");
});
$("register-form").addEventListener("submit", e => {
  e.preventDefault();
  const users = get(DB.users), email = $("reg-email").value.trim().toLowerCase();
  if (email === ADMIN.email || users.some(u => u.email === email)) return toast("This email is already registered.");
  const role = $("reg-role").value;
  const user = {
    id: crypto.randomUUID(), name: $("reg-name").value.trim(), email,
    // Demo only: never store plain-text passwords in a real application.
    password: $("reg-password").value, phone: $("reg-phone").value.trim(),
    role, blood: role === "donor" ? $("reg-blood").value : "",
    city: $("reg-city").value.trim(), createdAt: new Date().toISOString()
  };
  if (role === "donor" && !user.blood) return toast("Please select your blood group.");
  users.push(user); put(DB.users, users);
  localStorage.setItem(DB.session, JSON.stringify({id:user.id,name:user.name,email:user.email,role:user.role}));
  updateNav(); e.target.reset(); toast("Account created successfully."); go("home");
});
$("login-form").addEventListener("submit", e => {
  e.preventDefault();
  const email = $("login-email").value.trim().toLowerCase(), password = $("login-password").value;
  let user = email === ADMIN.email && password === ADMIN.password ? ADMIN : get(DB.users).find(u => u.email === email && u.password === password);
  if (!user) return toast("Incorrect email or password.");
  localStorage.setItem(DB.session, JSON.stringify({id:user.id || "admin",name:user.name,email:user.email,role:user.role}));
  updateNav(); e.target.reset(); toast("Login successful."); go(user.role === "admin" ? "admin" : "home");
});
function renderDonors() {
  const blood = $("filter-blood").value, city = $("filter-city").value.trim().toLowerCase();
  const donors = get(DB.users).filter(u => u.role === "donor" && (!blood || u.blood === blood) && (!city || u.city.toLowerCase().includes(city)));
  $("donor-results").innerHTML = donors.length ? donors.map(d => `
    <article class="donor-card"><span class="blood">${escapeHtml(d.blood)}</span><h3>${escapeHtml(d.name)}</h3>
    <p>⌖ ${escapeHtml(d.city)}</p><p>☎ ${escapeHtml(d.phone)}</p><p>${escapeHtml(d.email)}</p></article>`).join("") :
    '<p class="muted">No matching donors found. Try another blood group or city.</p>';
}
$("search-btn").addEventListener("click", renderDonors);
$("filter-blood").addEventListener("change", renderDonors);
$("filter-city").addEventListener("input", renderDonors);
$("request-form").addEventListener("submit", e => {
  e.preventDefault();
  const requests = get(DB.requests);
  requests.unshift({
    id: crypto.randomUUID(), requester: $("req-name").value.trim(), blood: $("req-blood").value,
    units: Number($("req-units").value), hospital: $("req-hospital").value.trim(),
    city: $("req-city").value.trim(), phone: $("req-phone").value.trim(),
    date: $("req-date").value, details: $("req-details").value.trim(),
    status: "Pending", createdAt: new Date().toISOString(), user: session()?.email || "demo"
  });
  put(DB.requests, requests); e.target.reset(); toast("Your demo request has been submitted."); go("home");
});
function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
}
function table(headers, rows) {
  if (!rows.length) return "<p class='muted'>No records yet.</p>";
  return `<table><thead><tr>${headers.map(h=>`<th>${h}</th>`).join("")}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map(v=>`<td>${escapeHtml(v)}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
}
function renderAdmin() {
  if (session()?.role !== "admin") return;
  const users = get(DB.users), requests = get(DB.requests);
  $("admin-donors").textContent = users.filter(u=>u.role==="donor").length;
  $("admin-users").textContent = users.filter(u=>u.role==="user").length;
  $("admin-requests").textContent = requests.length;
  $("admin-users-list").innerHTML = table(["Name","Email","Role","Blood group","City"], users.map(u=>[u.name,u.email,u.role,u.blood||"—",u.city]));
  $("admin-requests-list").innerHTML = table(["Requester","Blood","Units","Hospital","City","Required by","Status"], requests.map(r=>[r.requester,r.blood,r.units,r.hospital,r.city,r.date,r.status]));
}
function refreshStats() {
  $("donor-count").textContent = get(DB.users).filter(u=>u.role==="donor").length;
  $("request-count").textContent = get(DB.requests).length;
}
updateNav(); refreshStats();
