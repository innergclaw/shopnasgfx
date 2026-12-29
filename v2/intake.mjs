// v2 copy of ../brand-intake.mjs: graphics-only services, no Launch Package.
export const PHONE = "+12674730397";
export const PHONE_DISPLAY = "267 473 0397";
export const SERVICES = ["Logo or brand identity", "Monthly design retainer", "Not sure yet"];
export const BUDGETS = ["Under $500", "$500 to $1,500", "$1,500 to $3,500", "$3,500+"];
export const DELIVERY = ["ASAP", "A few weeks", "1 to 2 months", "Not sure"];
export const AGREEMENT = "I understand that Logo Starter and Brand Starter Kit are paid in full before any work begins, and that the scope and price of any other work are confirmed with me before it starts.";
export const DEPOSIT_ERROR = "Confirm the deposit agreement before sending your details.";
// Leads are saved to the same Supabase intake the ownyourweb.xyz studio form uses, marked source_page "SHOPNASGFX".
export const LEAD_ENDPOINT = "https://zkyhhoxcrjkhywblzehr.supabase.co/functions/v1/ownyourweb-intake";
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateDetails(d) {
  const e = {};
  for (const [k, label, max] of [["firstName", "first name", 60], ["lastName", "last name", 60], ["details", "project details", 500]]) {
    const v = String(d[k] || "").trim();
    if (!v) e[k] = `Enter the ${label}.`;
    else if (String(d[k]).length > max) e[k] = `Keep ${label} to ${max} characters or fewer.`;
  }
  const email = String(d.email || "").trim();
  if (!email) e.email = "Enter your email.";
  else if (email.length > 120 || !EMAIL_RE.test(email)) e.email = "Enter a valid email.";
  if (!SERVICES.includes(d.serviceType)) e.serviceType = "Select the service you need.";
  if (!BUDGETS.includes(d.budget)) e.budget = "Select one of the listed budgets.";
  if (!DELIVERY.includes(d.delivery)) e.delivery = "Select a timeframe.";
  if (d.depositAgreement !== "agreed") e.depositAgreement = DEPOSIT_ERROR;
  return e;
}

export function buildMessage(d) {
  if (Object.keys(validateDetails(d)).length) throw new Error("Complete the project details before preparing a text.");
  const name = `${d.firstName.trim()} ${d.lastName.trim()}`.replace(/[\r\n]+/g, " ");
  const src = d.source ? `\nFound via: ${String(d.source).slice(0, 120)}` : "";
  return `Hello Nasirr, I would like to discuss a design project.\n\nName: ${name}\nEmail: ${d.email.trim()}\nService: ${d.serviceType}\nProject details: ${d.details.trim()}\nBudget: ${d.budget}\nTimeframe: ${d.delivery}\nDeposit agreement: Agreed. ${AGREEMENT}\n\nSent from shopnasgfx.com${src}`;
}

export function buildLead(d) {
  return {
    source_page: "SHOPNASGFX",
    customer_first_name: d.firstName.trim(),
    customer_last_name: d.lastName.trim(),
    customer_email: d.email.trim().toLowerCase(),
    business_name: "SHOPNASGFX Lead",
    industry: "Graphic design",
    package: d.serviceType,
    budget_range: d.budget,
    timeline: d.delivery,
    request: d.details.trim(),
    assets: ["Submitted from the shopnasgfx.com project form", d.source ? `Found via: ${String(d.source).slice(0, 120)}` : ""].filter(Boolean).join("\n"),
    _gotcha: d._gotcha || ""
  };
}

// Saves the lead without holding up the text: keepalive lets the request finish while the messaging app opens.
// Sent as text/plain so the browser skips the CORS preflight (the intake function reads the body as JSON either way).
export function saveLead(d) {
  try {
    return fetch(LEAD_ENDPOINT, { method: "POST", keepalive: true, headers: { "Content-Type": "text/plain;charset=UTF-8" }, body: JSON.stringify(buildLead(d)) }).catch(() => null);
  } catch { return Promise.resolve(null); }
}

export const buildSmsHref = m => `sms:${PHONE}?&body=${encodeURIComponent(m)}`;

// Where the visitor came from (UTM tags or ?ref=), kept for this visit only. No cookies.
export function readSource(search, store) {
  const q = new URLSearchParams(search || "");
  const parts = ["utm_source", "utm_medium", "utm_campaign"].map(k => (q.get(k) || "").trim()).filter(Boolean);
  if (!parts.length && q.get("ref")) parts.push(q.get("ref").trim());
  const clean = parts.map(p => p.replace(/[^\w .:/+-]/g, "").slice(0, 40)).filter(Boolean).join(" / ");
  try { if (clean) store?.setItem("sng-source", clean); return clean || store?.getItem("sng-source") || ""; } catch { return clean; }
}

export function initIntake(form) {
  if (!form || form.dataset.intakeReady === "true") return;
  form.dataset.intakeReady = "true";
  const status = form.querySelector("#brand-intake-status");
  const manual = form.querySelector("#brand-intake-manual");
  const preview = form.querySelector("#brand-intake-message");
  const depositError = form.querySelector("#brand-deposit-error");
  const fields = ["firstName", "lastName", "email", "serviceType", "details", "budget", "delivery", "depositAgreement"];
  let store = null; try { store = window.sessionStorage; } catch {}
  const source = readSource(window.location.search, store);
  let lastSaved = "";

  const say = (kind, html) => { status.className = "form-note" + (kind ? " " + kind : ""); status.innerHTML = html; };
  const errorFor = name => {
    if (name === "depositAgreement") return depositError;
    const f = form.elements.namedItem(name);
    let el = form.querySelector(`#err-${name}`);
    if (!el) { el = document.createElement("p"); el.id = `err-${name}`; el.className = "field-error"; el.hidden = true; f.closest("label").appendChild(el); }
    return el;
  };
  const showErrors = errors => {
    for (const n of fields) {
      const f = form.elements.namedItem(n), el = errorFor(n), msg = errors[n] || "";
      if (msg) { f.setAttribute("aria-invalid", "true"); el.textContent = msg; el.hidden = false; }
      else { f.removeAttribute("aria-invalid"); el.hidden = true; }
      const ids = new Set((f.getAttribute("aria-describedby") || "").split(" ").filter(Boolean));
      msg ? ids.add(el.id) : ids.delete(el.id);
      ids.size ? f.setAttribute("aria-describedby", [...ids].join(" ")) : f.removeAttribute("aria-describedby");
    }
  };
  const prepare = () => {
    const d = Object.fromEntries(new FormData(form));
    const errors = validateDetails(d);
    showErrors(errors);
    const bad = fields.filter(n => errors[n]);
    if (bad.length) {
      say("err", `Check the ${bad.length === 1 ? "highlighted field" : bad.length + " highlighted fields"} and try again.`);
      form.elements.namedItem(bad[0]).focus();
      return null;
    }
    if (source) d.source = source;
    const key = JSON.stringify(d);
    if (key !== lastSaved) { lastSaved = key; saveLead(d); }
    return buildMessage(d);
  };
  form.addEventListener("input", e => {
    const n = e.target.name; if (!n || e.target.getAttribute("aria-invalid") !== "true") return;
    const errs = validateDetails(Object.fromEntries(new FormData(form)));
    if (!errs[n]) { e.target.removeAttribute("aria-invalid"); errorFor(n).hidden = true; }
  });
  form.addEventListener("change", e => { if (e.target.name === "depositAgreement" && e.target.checked) { e.target.removeAttribute("aria-invalid"); depositError.hidden = true; } });
  form.addEventListener("submit", e => {
    e.preventDefault();
    const m = prepare(); if (!m) return;
    window.location.href = buildSmsHref(m);
    say("ok", `<strong>Your text is ready.</strong> Your messaging app should open with your details filled in. Send it to ${PHONE_DISPLAY} and I’ll reply to confirm scope and price. If nothing opened, use Copy details.`);
  });
  form.querySelector("#brand-intake-copy").addEventListener("click", async () => {
    const m = prepare(); if (!m) return;
    try { await navigator.clipboard.writeText(m); say("ok", `<strong>Details copied.</strong> Paste them into a text to ${PHONE_DISPLAY} and send.`); }
    catch { preview.value = m; manual.hidden = false; preview.focus(); preview.select(); say("ok", `<strong>Almost there.</strong> Copy the message below, then text it to ${PHONE_DISPLAY}.`); }
  });
}
if (typeof document !== "undefined") initIntake(document.getElementById("brand-intake-form"));
