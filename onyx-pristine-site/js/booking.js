/* ==========================================================
   Onyx Pristine — Booking Flow
   - Service selection -> reveal package step
   - Package -> reveal schedule
   - Schedule (calendar + slots) -> reveal client details
   - Client -> reveal vehicle/property details
   - All filled -> enable Confirm
   - Confirm -> POST to Web3Forms (delivers email to OnyxPristineCo@gmail.com)
   ========================================================== */

/* ---------- CONFIG ----------
   Replace WEB3FORMS_KEY with your real Web3Forms access key.
   Get a free key at https://web3forms.com — see DEPLOY.md.
   Until you swap this in, the form will fall back to opening
   the user's email app with the booking pre-filled (mailto).
*/
const WEB3FORMS_KEY = "REPLACE_WITH_YOUR_WEB3FORMS_ACCESS_KEY";
const FALLBACK_EMAIL = "OnyxPristineCo@gmail.com";
/* ----------------------------- */

const PACKAGES = {
  detailing: [
    {
      id: "exterior",
      name: "Exterior Detail",
      desc: "Hand wash with premium products, deep clean of wheels & tires, streak-free protective shine.",
      price: 60,
      bullets: [
        "Hand Wash (Koch Chemie / P&S)",
        "Wheels & Tires Deep Clean",
        "Streak-Free Glass",
        "Tire Dressing",
      ],
    },
    {
      id: "interior",
      name: "Interior Detail",
      desc: "Full interior vacuum, thorough cleansing of all surfaces, and a conditioned finish.",
      price: 100,
      bullets: [
        "Full Vacuum (incl. trunk)",
        "All Surfaces Cleaned",
        "Leather / Vinyl Conditioned",
        "Glass & Vents",
      ],
    },
    {
      id: "pristine",
      name: "Pristine — Interior + Exterior",
      desc: "Complete Interior + Exterior detail for a totally refreshed, like-new vehicle.",
      price: 150,
      popular: true,
      bullets: [
        "Everything in Exterior",
        "Everything in Interior",
        "Full inspection finish",
        "Best value",
      ],
    },
  ],
  headlight: [
    {
      id: "headlights",
      name: "Headlight Restoration",
      desc: "Wet-sand, polish, and UV-reseal foggy or yellowed lenses back to crystal clear.",
      price: 80,
      popular: true,
      bullets: ["Wet-sand + polish", "UV-protective sealant", "Night-light test"],
    },
  ],
  trashcan: [
    {
      id: "onetime",
      name: "One-Time Clean",
      desc: "Single deep-clean per can. No commitment.",
      price: 25,
      bullets: ["200° Steam Flush", "Eco-Neutral Agents", "Odor Neutralizer"],
    },
    {
      id: "quarterly",
      name: "Quarterly Plan",
      desc: "Every 3 months, auto-scheduled. Per can.",
      price: 20,
      popular: true,
      bullets: ["Recurring service", "Auto-scheduled", "Save 20%"],
    },
    {
      id: "monthly",
      name: "Monthly Plan",
      desc: "Always-fresh, year-round. Per can.",
      price: 15,
      bullets: ["Recurring service", "Best price per visit", "Year-round freshness"],
    },
  ],
  pressurewash: [
    {
      id: "sidewalk",
      name: "Sidewalk / Walkway",
      desc: "Front walk, porch, small concrete sections.",
      price: 50,
      bullets: ["Surface-safe pressure", "Up to ~200 sq ft"],
    },
    {
      id: "driveway",
      name: "Driveway",
      desc: "Standard 1–2 car driveway, mold + oil treatment included.",
      price: 80,
      popular: true,
      bullets: ["Mold + oil treatment", "Up to ~800 sq ft"],
    },
    {
      id: "patio",
      name: "Patio / Deck",
      desc: "Pavers, stone, wood — tuned-pressure cleaning.",
      price: 100,
      bullets: ["Pre-treatment", "Surface-aware pressure"],
    },
    {
      id: "softwash",
      name: "Whole-Home Soft Wash",
      desc: "Full siding wash, mildew kill, gentle on paint.",
      price: 200,
      bullets: ["Soft-wash chemistry", "Paint-safe", "Up to 2 stories"],
    },
  ],
};

const SERVICE_LABEL = {
  detailing: "Full Car Detailing",
  headlight: "Headlight Restoration",
  trashcan: "Trash Can Cleaning",
  pressurewash: "Pressure Washing",
};

/* ---------- ADD-ONS (detailing only) ---------- */
const ADDONS_BY_SERVICE = {
  detailing: [
    {
      id: "engine",
      name: "Engine Bay Detail",
      desc: "Degrease, dress, and detail the engine bay. Recommended every 12 months.",
      price: 25,
    },
    {
      id: "headlights",
      name: "Headlight Restoration",
      desc: "Wet-sand, polish, UV reseal — full pair. Save $10 when bundled with a detail.",
      price: 70,
      strike: 80,
    },
    {
      id: "smoke",
      name: "Heavy Smoke / Odor Removal",
      desc: "Deep deodorize for smoke, pet, food, or mildew odors. Pricing from $35.",
      price: 35,
    },
  ],
};

/* ---------- TIME SLOTS (day-of-week aware) ----------
   Monday – Friday: 1:00 PM → 10:30 PM
   Saturday – Sunday: 7:00 AM → 7:00 PM
*/
const WEEKDAY_SLOTS = [
  "1:00 PM", "2:30 PM", "4:00 PM", "5:30 PM",
  "7:00 PM", "8:30 PM", "10:00 PM", "10:30 PM",
];
const WEEKEND_SLOTS = [
  "7:00 AM", "8:30 AM", "10:00 AM", "11:30 AM",
  "1:00 PM", "2:30 PM", "4:00 PM", "5:30 PM", "7:00 PM",
];

/* ---------- STATE ---------- */
const state = {
  service: null,
  serviceLabel: null,
  package: null,
  packageName: null,
  packagePrice: 0,
  addons: [],        // [{id,name,price}]
  date: null,        // ISO yyyy-mm-dd
  dateLabel: null,   // human label
  time: null,
  fields: {},
};

/* ---------- HELPERS ---------- */
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

function showToast(msg, type = "") {
  const t = $("#toast");
  if (!t) return;
  t.textContent = msg;
  t.className = "toast show " + type;
  setTimeout(() => t.classList.remove("show"), 4200);
}

function fmtDate(d) {
  return d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
}

function refreshSummary() {
  $("#sumService").textContent = state.serviceLabel
    ? state.packageName
      ? `${state.serviceLabel} — ${state.packageName}`
      : state.serviceLabel
    : "— —";

  if (state.date && state.time) {
    $("#sumSchedule").textContent = `${state.dateLabel} at ${state.time}`;
  } else if (state.date) {
    $("#sumSchedule").textContent = `${state.dateLabel} — pick a time`;
  } else {
    $("#sumSchedule").textContent = "Not scheduled";
  }

  // Add-ons summary line
  const addonRow = $("#sumAddonsRow");
  const addonVal = $("#sumAddons");
  if (addonRow && addonVal) {
    if (state.addons.length) {
      addonRow.style.display = "";
      addonVal.textContent = state.addons.map((a) => `${a.name} (+$${a.price})`).join(", ");
    } else {
      addonRow.style.display = "none";
      addonVal.textContent = "— —";
    }
  }

  const addonTotal = state.addons.reduce((s, a) => s + (a.price || 0), 0);
  const subtotal = (state.packagePrice || 0) + addonTotal;
  $("#sumSubtotal").textContent = `$${subtotal}`;
  $("#sumTotal").textContent = `$${subtotal}`;

  // confirm enabled when minimum fields are present
  const ready =
    state.service &&
    state.package &&
    state.date &&
    state.time &&
    state.fields.fullName &&
    state.fields.email &&
    state.fields.phone &&
    state.fields.serviceLocation;

  $("#confirmBtn").disabled = !ready;
}

/* ---------- STEP 1 — SERVICE ---------- */
function initServiceStep() {
  $$("#serviceChoices .choice").forEach((btn) => {
    btn.addEventListener("click", () => {
      $$("#serviceChoices .choice").forEach((b) => b.classList.remove("selected"));
      btn.classList.add("selected");
      state.service = btn.dataset.service;
      state.serviceLabel = SERVICE_LABEL[state.service] || btn.dataset.name;
      state.package = null;
      state.packageName = null;
      state.packagePrice = 0;
      state.addons = [];
      renderPackages();
      $("#packagePanel").style.display = "";
      // Hide downstream panels until package is selected
      $("#addonsPanel").style.display = "none";
      $("#schedulePanel").style.display = "none";
      $("#clientPanel").style.display = "none";
      $("#vehiclePanel").style.display = "none";
      refreshSummary();
      $("#packagePanel").scrollIntoView({ behavior: "smooth", block: "start" });
    });
  });
}

/* ---------- STEP 2 — PACKAGE ---------- */
function renderPackages() {
  const wrap = $("#packageChoices");
  wrap.innerHTML = "";
  const list = PACKAGES[state.service] || [];
  // adjust column count
  wrap.classList.toggle("cols-3", list.length === 3);
  wrap.classList.toggle("cols-2", list.length !== 3);

  list.forEach((pkg) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "choice";
    btn.dataset.package = pkg.id;
    btn.dataset.price = pkg.price;
    btn.dataset.name = pkg.name;

    btn.innerHTML = `
      ${pkg.popular ? '<span class="pop-tag">Popular</span>' : ''}
      <div class="name">${pkg.name}</div>
      <div class="desc">${pkg.desc}</div>
      <ul>${pkg.bullets.map((b) => `<li>— ${b}</li>`).join("")}</ul>
      <div class="price">$${pkg.price}</div>
    `;

    btn.addEventListener("click", () => {
      $$("#packageChoices .choice").forEach((b) => b.classList.remove("selected"));
      btn.classList.add("selected");
      state.package = pkg.id;
      state.packageName = pkg.name;
      state.packagePrice = pkg.price;

      // Reveal Add-Ons step ONLY for detailing — render fresh each time
      const addonsAvailable = ADDONS_BY_SERVICE[state.service];
      if (addonsAvailable && addonsAvailable.length) {
        renderAddons();
        $("#addonsPanel").style.display = "";
      } else {
        $("#addonsPanel").style.display = "none";
        state.addons = [];
      }

      $("#schedulePanel").style.display = "";
      $("#clientPanel").style.display = "";
      renderVehicleFields();
      $("#vehiclePanel").style.display = "";
      refreshSummary();

      // Scroll to add-ons if shown, otherwise to schedule
      const nextPanel = $("#addonsPanel").style.display !== "none" ? "#addonsPanel" : "#schedulePanel";
      $(nextPanel).scrollIntoView({ behavior: "smooth", block: "start" });
    });
    wrap.appendChild(btn);
  });
}

/* ---------- STEP 2.5 — ADD-ONS (detailing only) ---------- */
function renderAddons() {
  const wrap = $("#addonChoices");
  if (!wrap) return;
  wrap.innerHTML = "";
  const list = ADDONS_BY_SERVICE[state.service] || [];
  // keep prior selection set
  const priorIds = new Set(state.addons.map((a) => a.id));
  state.addons = []; // we'll repopulate as we wire buttons

  list.forEach((addon) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "choice addon-choice";
    btn.dataset.addon = addon.id;

    const priceHTML = addon.strike
      ? `<div class="price"><span class="strike">$${addon.strike}</span> $${addon.price}</div>`
      : `<div class="price">+$${addon.price}</div>`;

    btn.innerHTML = `
      <div class="addon-row">
        <div class="check-box" aria-hidden="true">✓</div>
        <div class="addon-meta">
          <div class="name">${addon.name}</div>
          <div class="desc">${addon.desc}</div>
        </div>
        ${priceHTML}
      </div>
    `;

    if (priorIds.has(addon.id)) {
      btn.classList.add("selected");
      state.addons.push({ id: addon.id, name: addon.name, price: addon.price });
    }

    btn.addEventListener("click", () => {
      const isSelected = btn.classList.toggle("selected");
      if (isSelected) {
        state.addons.push({ id: addon.id, name: addon.name, price: addon.price });
      } else {
        state.addons = state.addons.filter((a) => a.id !== addon.id);
      }
      refreshSummary();
    });
    wrap.appendChild(btn);
  });
}

/* ---------- STEP 3 — SCHEDULE (CALENDAR) ---------- */
const calState = {
  view: new Date(), // first day of currently displayed month
};

function initCalendar() {
  const today = new Date();
  calState.view = new Date(today.getFullYear(), today.getMonth(), 1);
  renderCalendar();
  $("#calPrev").addEventListener("click", () => shiftMonth(-1));
  $("#calNext").addEventListener("click", () => shiftMonth(1));

  // Slots are rendered dynamically per selected date — see renderSlots()
  renderSlots(null);
}

/* day-of-week aware slot rendering */
function renderSlots(date) {
  const list = $("#slotList");
  if (!list) return;
  list.innerHTML = "";

  if (!date) {
    list.innerHTML = `<div class="slot-hint">Select a date to see available times.</div>`;
    state.time = null;
    return;
  }

  // 0 = Sun, 6 = Sat → weekend hours; everything else is the weekday window
  const dow = date.getDay();
  const isWeekend = dow === 0 || dow === 6;
  const slots = isWeekend ? WEEKEND_SLOTS : WEEKDAY_SLOTS;

  const windowLabel = document.createElement("div");
  windowLabel.className = "slot-hint";
  windowLabel.textContent = isWeekend
    ? "Sat & Sun · 7:00 AM – 7:00 PM"
    : "Mon – Fri · 1:00 PM – 10:30 PM";
  list.appendChild(windowLabel);

  slots.forEach((time) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "slot";
    btn.dataset.time = time;
    btn.textContent = time;
    btn.addEventListener("click", () => {
      $$("#slotList .slot").forEach((b) => b.classList.remove("selected"));
      btn.classList.add("selected");
      state.time = time;
      refreshSummary();
    });
    list.appendChild(btn);
  });

  // Reset previously-selected time when date window changes
  state.time = null;
}

function shiftMonth(delta) {
  calState.view = new Date(calState.view.getFullYear(), calState.view.getMonth() + delta, 1);
  renderCalendar();
}

function renderCalendar() {
  const view = calState.view;
  const month = view.getMonth();
  const year = view.getFullYear();
  $("#calMonth").textContent = view.toLocaleDateString("en-US", { month: "long", year: "numeric" }).toUpperCase();

  const grid = $("#calGrid");
  grid.innerHTML = "";

  ["S", "M", "T", "W", "T", "F", "S"].forEach((d) => {
    const el = document.createElement("div");
    el.className = "dow";
    el.textContent = d;
    grid.appendChild(el);
  });

  const firstDow = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  // padding before
  for (let i = 0; i < firstDow; i++) {
    const el = document.createElement("div");
    el.className = "cal-cell muted";
    grid.appendChild(el);
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  for (let day = 1; day <= daysInMonth; day++) {
    const cell = document.createElement("button");
    cell.type = "button";
    cell.className = "cal-cell";
    cell.textContent = day;
    const cellDate = new Date(year, month, day);
    if (cellDate < today) cell.classList.add("disabled");
    cell.addEventListener("click", () => {
      if (cell.classList.contains("disabled")) return;
      $$(".cal-cell.selected").forEach((c) => c.classList.remove("selected"));
      cell.classList.add("selected");
      state.date = cellDate.toISOString().slice(0, 10);
      state.dateLabel = fmtDate(cellDate);
      renderSlots(cellDate);
      refreshSummary();
    });
    grid.appendChild(cell);
  }
}

/* ---------- STEP 5 — VEHICLE / PROPERTY FIELDS ---------- */
function renderVehicleFields() {
  const wrap = $("#vehicleFields");
  const titleEl = $("#vehiclePanelTitle");
  wrap.innerHTML = "";

  const isVehicle = state.service === "detailing" || state.service === "headlight";
  const isProperty = state.service === "pressurewash";
  const isTrashcan = state.service === "trashcan";

  if (isVehicle) {
    titleEl.textContent = "Vehicle Details";
    wrap.innerHTML = `
      <div class="form-row cols-3">
        <div class="field"><label>Make / Brand</label><input name="vehMake" type="text" placeholder="BMW" required /></div>
        <div class="field"><label>Color</label><input name="vehColor" type="text" placeholder="Alpine White" required /></div>
        <div class="field"><label>Vehicle Type</label>
          <select name="vehType">
            <option value="sedan">Sedan / Coupe</option>
            <option value="suv">SUV / Crossover</option>
            <option value="truck">Truck / Van</option>
            <option value="exotic">Exotic / Sports</option>
          </select>
        </div>
      </div>
    `;
  } else if (isProperty) {
    titleEl.textContent = "Property Details";
    wrap.innerHTML = `
      <div class="form-row cols-2">
        <div class="field"><label>Approx. Square Footage</label><input name="propSqft" type="text" placeholder="800" /></div>
        <div class="field"><label>Surface Type(s)</label><input name="propSurface" type="text" placeholder="Concrete driveway, vinyl siding" /></div>
      </div>
      <div class="form-row cols-2">
        <div class="field"><label>Stories (if siding)</label>
          <select name="propStories">
            <option value="">N/A</option>
            <option value="1">1 story</option>
            <option value="2">2 stories</option>
            <option value="3">3+ stories</option>
          </select>
        </div>
        <div class="field"><label>Last Cleaned</label>
          <select name="propLast">
            <option value="never">Never / unknown</option>
            <option value="1y">Within last year</option>
            <option value="3y">1–3 years ago</option>
            <option value="5y">5+ years ago</option>
          </select>
        </div>
      </div>
    `;
  } else if (isTrashcan) {
    titleEl.textContent = "Bin Details";
    wrap.innerHTML = `
      <div class="form-row cols-3">
        <div class="field"><label>Number of Cans</label><input name="binCount" type="number" min="1" value="1" /></div>
        <div class="field"><label>Can Type</label>
          <select name="binType">
            <option value="trash">Trash</option>
            <option value="recycling">Recycling</option>
            <option value="both">Both</option>
          </select>
        </div>
        <div class="field"><label>Pickup Day</label>
          <select name="binPickup">
            <option value="monday">Monday</option>
            <option value="tuesday">Tuesday</option>
            <option value="wednesday">Wednesday</option>
            <option value="thursday">Thursday</option>
            <option value="friday">Friday</option>
          </select>
        </div>
      </div>
    `;
  }

  // bind change tracking on form inputs (also covers client step)
  $$("input, select, textarea", document).forEach((el) => {
    if (!el.name) return;
    el.addEventListener("input", () => {
      state.fields[el.name] = el.value;
      refreshSummary();
    });
  });
}

/* ---------- SUBMIT ---------- */
function buildSubmissionPayload() {
  // Compose a clean payload for Web3Forms / mailto
  const f = state.fields;
  const addonTotal = state.addons.reduce((s, a) => s + (a.price || 0), 0);
  const grandTotal = (state.packagePrice || 0) + addonTotal;
  const addonsLine = state.addons.length
    ? state.addons.map((a) => `${a.name} (+$${a.price})`).join(", ")
    : "None";

  const data = {
    "_subject": `New Booking: ${state.serviceLabel} — ${f.fullName || "client"}`,
    "service": state.serviceLabel,
    "package": `${state.packageName} ($${state.packagePrice})`,
    "add_ons": addonsLine,
    "estimated_total": `$${grandTotal}`,
    "date": state.dateLabel || state.date,
    "time": state.time,
    "full_name": f.fullName,
    "email": f.email,
    "phone": f.phone,
    "preferred_contact": f.contactMethod || "text",
    "service_location": f.serviceLocation,
    "notes": f.notes || "",
  };

  // Append all extra service-specific fields
  Object.keys(f).forEach((k) => {
    if (data[k] !== undefined) return;
    if (["fullName", "email", "phone", "contactMethod", "serviceLocation", "notes"].includes(k)) return;
    data[k] = f[k];
  });

  return data;
}

function buildEmailBody(data) {
  return Object.entries(data)
    .filter(([k]) => k !== "_subject")
    .map(([k, v]) => `${k.replace(/_/g, " ").toUpperCase()}: ${v ?? ""}`)
    .join("\n");
}

async function submitBooking(e) {
  e.preventDefault();
  const payload = buildSubmissionPayload();

  // Try Web3Forms first if a real key is present
  const hasRealKey = WEB3FORMS_KEY && !WEB3FORMS_KEY.startsWith("REPLACE_");
  if (hasRealKey) {
    try {
      const body = new FormData();
      body.append("access_key", WEB3FORMS_KEY);
      Object.entries(payload).forEach(([k, v]) => body.append(k, v ?? ""));
      body.append("from_name", "Onyx Pristine Booking");
      body.append("subject", payload._subject);

      const res = await fetch("https://api.web3forms.com/submit", { method: "POST", body });
      const json = await res.json();
      if (json.success) {
        showSuccess();
        return;
      } else {
        showToast("Submission failed. Opening your email app instead…", "error");
        return mailtoFallback(payload);
      }
    } catch (err) {
      showToast("Network error. Opening your email app instead…", "error");
      return mailtoFallback(payload);
    }
  }

  // Fallback: open user's email app pre-filled
  mailtoFallback(payload);
}

function mailtoFallback(payload) {
  const subject = encodeURIComponent(payload._subject || "New Booking — Onyx Pristine");
  const body = encodeURIComponent(buildEmailBody(payload));
  window.location.href = `mailto:${FALLBACK_EMAIL}?subject=${subject}&body=${body}`;
  showToast("Email app opened — hit Send to confirm your booking.", "success");
}

function showSuccess() {
  const main = $(".book-main");
  main.innerHTML = `
    <div class="success-card">
      <div class="check">✓</div>
      <h2 style="margin-bottom: 8px;">Session Confirmed.</h2>
      <p style="color: var(--silver); max-width: 540px; margin: 0 auto;">
        We've received your request. We'll reach out within a few hours to lock in your time and confirm pricing.
      </p>
      <div style="margin-top: 28px;">
        <a href="../index.html" class="hero-cta">Back Home →</a>
      </div>
    </div>
  `;
  $(".book-summary").style.display = "none";
  window.scrollTo({ top: 0, behavior: "smooth" });
}

/* ---------- INIT ---------- */
document.addEventListener("DOMContentLoaded", () => {
  initServiceStep();
  initCalendar();

  // Pre-select service if ?service= in URL (from individual service pages)
  const params = new URLSearchParams(window.location.search);
  const preset = params.get("service");
  if (preset && PACKAGES[preset]) {
    const btn = document.querySelector(`#serviceChoices .choice[data-service="${preset}"]`);
    if (btn) btn.click();
  }

  $("#bookingForm").addEventListener("submit", submitBooking);

  refreshSummary();
});
