{
const $ = id => document.getElementById(id);
const cfg = window.GRS;
const inr = n => "₹" + Math.round(n).toLocaleString("en-IN");
const num = n => n.toLocaleString("en-IN");

/* ---------- Estimate ---------- */
const estimate = { floors: 2, perFloor: 1000 };
const floorName = n => n === 1 ? "Ground only" : "G+" + (n - 1);

function drawEstimate() {
  const built = estimate.floors * estimate.perFloor;
  $("total").textContent = inr(built * cfg.ratePerSqft);
  $("working").textContent = `${num(built)} sq.ft in total × ${inr(cfg.ratePerSqft)}, GST included. Covers ${inr(built / 1000 * cfg.sanitaryPer1000Sqft)} of sanitaryware and taps.`;
}
function setArea(value, from) {
  const n = Math.round(Number(value));
  if (!n || n < 300 || n > 6000) return false;
  estimate.perFloor = n;
  if (from !== "area") $("area").value = n;
  if (from !== "slide") $("slide").value = n;
  drawEstimate();
  return true;
}
$("calc").addEventListener("submit", e => e.preventDefault());
document.querySelectorAll("[name=floors]").forEach(r => r.addEventListener("change", () => {
  estimate.floors = Number(r.value);
  drawEstimate();
}));
$("slide").addEventListener("input", e => setArea(e.target.value, "slide"));
$("area").addEventListener("input", e => setArea(e.target.value, "area"));
$("area").addEventListener("change", e => {
  const n = Number(e.target.value) || estimate.perFloor;
  setArea(Math.min(6000, Math.max(300, n)));
});
drawEstimate();

/* ---------- Section drawing ---------- */
// box = [x, y, width, height] in drawing units (18 units = 1 ft)
const parts = [
  { id: "structure", name: "Structure", box: null, points: ["M20 or M25 concrete, as the structural engineer prescribes", "Fe 550 or Fe 550D steel: Sunvik, Prime Gold, Kamdhenu or Tirumala", "53 grade cement for RCC: Zuari, Dalmia or Bharathi", "Soil test before the foundation is sized"] },
  { id: "walls", name: "Walls and paint", box: null, points: ["Solid concrete blocks: 6-inch outside, 4-inch inside", "Cement plaster on both faces", "Inside: putty, primer and 2 coats Asian Paints Tractor Emulsion", "Outside: primer and 2 coats Asian Paints Ace"] },
  { id: "kitchen", name: "Kitchen", box: [935, 395, 270, 205], points: ["Wall tiles 2 ft above the countertop, up to ₹40/sq.ft", "Single-bowl steel sink up to ₹3,000", "Faucet up to ₹1,300", "Cabinets are charged separately"] },
  { id: "bathroom", name: "Bathroom", box: [585, 215, 245, 200], points: ["Wall tiles to 7 ft, up to ₹40/sq.ft", "Cera or equivalent fittings, ₹30,000 per 1,000 sq.ft built", "CPVC water pipes, PVC/UPVC drainage", "Waterproof flush or WPC door"] },
  { id: "doors", name: "Doors and windows", box: null, points: ["Veneered main door in a salwood frame, up to ₹20,000", "Internal doors up to ₹11,000 each", "3-track aluminium windows with mosquito mesh, ₹440/sq.ft", "MS safety grills, ₹195/sq.ft"] },
  { id: "floors", name: "Floors and stairs", box: [745, 60, 270, 540], points: ["Vitrified tiles in rooms and kitchen, up to ₹50/sq.ft", "Sadarahalli granite stairs, up to ₹70/sq.ft", "Anti-skid tiles in balcony and parking, up to ₹40/sq.ft", "Standard MS stair railing"] },
  { id: "electrical", name: "Electrical", box: [370, 395, 420, 225], points: ["Fire-resistant copper wiring, Finolex Silver FR or equivalent", "One EV charging point provision in the parking", "Inverter loop wiring provision", "MCB distribution board and concealed conduits"] },
  { id: "water", name: "Tank and terrace", box: [360, -20, 820, 270], points: ["1,000 L double-layered HDPE overhead tank", "Waterproofed and heatproofed terrace finish", "Inlet and outlet ready for a solar water heater"] },
  { id: "outside", name: "Charged separately", box: null, points: ["Compound wall and main gate", "Underground sump and borewell", "Electricity meter, water connection and deposits", "Cabinets, wardrobes and approvals"] }
];
const svg = $("section");
const still = matchMedia("(prefers-reduced-motion:reduce)");
const phone = matchMedia("(max-width:640px)");
const whole = () => phone.matches ? [330, -20, 880, 760] : [130, -20, 1270, 780];
let view = whole(), frame = 0, picked = null;

function moveTo(target) {
  cancelAnimationFrame(frame);
  const from = view.slice(), start = performance.now(), ms = still.matches ? 0 : 550;
  const step = now => {
    const t = ms ? Math.min(1, Math.max(0, (now - start) / ms)) : 1, e = 1 - (1 - t) ** 3;
    view = from.map((v, i) => v + (target[i] - v) * e);
    svg.setAttribute("viewBox", view.join(" "));
    if (t < 1) frame = requestAnimationFrame(step);
  };
  step(start);
}
function pick(id) {
  picked = picked === id ? null : id;
  const part = parts.find(p => p.id === picked);
  svg.classList.toggle("picked", !!part);
  svg.classList.toggle("zoomed", !!(part && part.box));
  svg.querySelectorAll("[data-part]").forEach(g => g.classList.toggle("on", g.dataset.part === picked));
  $("parts").querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", b.value === picked));
  moveTo(part?.box ?? (part?.id === "outside" ? [130, -20, 1270, 780] : whole()));
  const h = document.createElement("h3"), ul = document.createElement("ul");
  h.textContent = part ? part.name : "The whole house";
  (part ? part.points : ["Drawings and soil test", "Structure, walls, plaster and paint", "Floors, doors, windows, kitchen and bathroom fittings", "Wiring, plumbing, overhead tank and terrace finish"])
    .forEach(s => { const li = document.createElement("li"); li.textContent = s; ul.append(li); });
  $("part").replaceChildren(h, ul);
}
parts.forEach(p => {
  const b = document.createElement("button");
  b.type = "button"; b.value = p.id; b.textContent = p.name;
  b.addEventListener("click", () => pick(p.id));
  $("parts").append(b);
});
svg.addEventListener("click", e => {
  const g = e.target.closest("[data-part]");
  if (g) pick(g.dataset.part); else if (picked) pick(picked);
});
phone.addEventListener("change", () => { if (!picked) moveTo(whole()); });
svg.setAttribute("viewBox", view.join(" "));
pick(null);

/* ---------- Specification ---------- */
$("all").addEventListener("click", () => {
  const open = $("all").getAttribute("aria-expanded") !== "true";
  document.querySelectorAll(".spec details").forEach(d => { d.open = open; });
  $("all").setAttribute("aria-expanded", open);
  $("all").textContent = open ? "Close every section" : "Open every section";
});

/* ---------- Contact details ---------- */
const link = (href, text) => { const a = document.createElement("a"); a.href = href; a.textContent = text; return a; };
function contacts() {
  const items = [];
  if (cfg.phone) items.push(link("tel:" + cfg.phone.replace(/[^+\d]/g, ""), cfg.phone));
  if (cfg.email) items.push(link("mailto:" + cfg.email, cfg.email));
  if (cfg.address) items.push(cfg.address);
  return items.flatMap((x, i) => i ? [document.createElement("br"), x] : [x]);
}
if (contacts().length) for (const id of ["contact", "footcontact"]) { $(id).append(...contacts()); $(id).hidden = false; }

/* ---------- Enquiry ---------- */
const channel = cfg.whatsapp ? "WhatsApp" : cfg.email ? "email" : "";
$("sendnote").textContent = channel
  ? `You’ll see the message first, then send it by ${channel}. This site doesn’t store your details.`
  : "This writes your enquiry out for you to copy. This site doesn’t store your details.";

const checks = {
  name: v => v.trim() ? "" : "Enter your name.",
  phone: v => /^(?:\+?91|0)?[6-9]\d{9}$/.test(v.replace(/[\s-]/g, "")) ? "" : "Enter a 10-digit Indian mobile number.",
  place: v => v.trim() ? "" : "Enter the area or pincode of the plot."
};
function check(id) {
  const msg = checks[id]($(id).value);
  $(id + "-err").textContent = msg;
  $(id).setAttribute("aria-invalid", !!msg);
  $(id).setAttribute("aria-describedby", id + "-err");
  return !msg;
}
Object.keys(checks).forEach(id => $(id).addEventListener("input", () => { if ($(id).getAttribute("aria-invalid") === "true") check(id); }));

$("enquiry").addEventListener("submit", e => {
  e.preventDefault();
  const bad = Object.keys(checks).filter(id => !check(id));
  if (bad.length) { $("ready").hidden = true; $(bad[0]).focus(); return; }
  const built = estimate.floors * estimate.perFloor;
  const text = [
    "House construction enquiry for GRS Construction",
    `Name: ${$("name").value.trim()}`,
    `Mobile: ${$("phone").value.trim()}`,
    `Plot: ${$("place").value.trim()}${$("plot").value.trim() ? ", " + $("plot").value.trim() : ""}`,
    `House: ${floorName(estimate.floors)}, ${num(built)} sq.ft built-up`,
    `Estimate shown: ${inr(built * cfg.ratePerSqft)} including GST`,
    `Start: ${$("when").value}`,
    $("note").value.trim() && `Note: ${$("note").value.trim()}`
  ].filter(Boolean).join("\n");
  $("message").textContent = text;
  $("readyhead").textContent = "Your enquiry is ready";
  $("readytext").textContent = channel ? `It hasn’t been sent yet. Send it by ${channel} to reach us.` : "It hasn’t been sent yet. Copy it and share it with GRS Construction.";
  const open = $("open");
  open.hidden = !channel;
  if (channel) {
    open.textContent = `Send by ${channel}`;
    open.href = cfg.whatsapp
      ? `https://wa.me/${cfg.whatsapp.replace(/\D/g, "")}?text=${encodeURIComponent(text)}`
      : `mailto:${cfg.email}?subject=${encodeURIComponent("House construction enquiry")}&body=${encodeURIComponent(text)}`;
  }
  $("copy").textContent = "Copy enquiry";
  $("ready").hidden = false;
  $("ready").focus();
});
$("copy").addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText($("message").textContent);
    $("copy").textContent = "Copied";
  } catch {
    getSelection().selectAllChildren($("message"));
    $("copy").textContent = "Text selected, copy it now";
  }
});
}
