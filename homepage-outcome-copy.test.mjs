import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const home = await readFile(new URL("./index.html", import.meta.url), "utf8");
const script = await readFile(new URL("./script.js", import.meta.url), "utf8");
const faq = await readFile(new URL("./faq.html", import.meta.url), "utf8");
const reviews = await readFile(new URL("./reviews.html", import.meta.url), "utf8");

test("SHOPNASGFX speaks in the lead designer's first-person voice", () => {
  for (const page of [home, faq, reviews]) {
    assert.doesNotMatch(page, /\b(?:we|we'll|our|us)\b/i);
    assert.doesNotMatch(page, /ShopNasGraphics/);
  }

  assert.match(home, /I'm Nasirr, the lead designer behind SHOPNASGFX\./);
  assert.match(faq, /Practical terms for working with me on a SHOPNASGFX project/);
  assert.match(reviews, /working with me and my SHOPNASGFX team/);
});

const offers = await readFile(new URL("./offers.js", import.meta.url), "utf8");
const intake = await import("./brand-intake.mjs");

test("Home leads with brand systems", () => {
  assert.match(home, /Ten years in practice\. Brands built to scale\./);
  assert.match(home, /500\+/);
  assert.match(home, /2015/);
  assert.match(home, /id="how"/);
  for (const n of ["Honey &amp; Friends Events", "Omni Global Solutions LLC"]) assert.ok(home.includes(n));
  assert.doesNotMatch(home, /brinx/i);
});

const archivedWorkshops = await readFile(new URL("./archived/workshops.js", import.meta.url), "utf8");

test("Prices live in offers.js and are marked proposed", () => {
  assert.match(offers, /pricesAreProposed: false/);
  assert.ok(!home.includes("$750/mo"));
  for (const gone of ["Brand Spark", "Brand Foundation Pro", "Brand Refresh", "Brand System\""]) { assert.ok(!offers.includes(gone), gone); assert.ok(!home.includes(gone), gone); }
  for (const p of ["$15\"", "$35\"", "$45\"", "$250\"", "$500\"", "$150\"", "$400\"", "$750\"", "$9/mo", "$15/mo", "$29/mo"]) assert.ok(offers.includes(p), p);
  assert.ok(!/retainer/i.test(home) && !/retainer/i.test(offers));
});

test("Calculator and FAQ use the package deposit rules", () => {
  assert.match(home, /id="calculator-due-label">Due in full</);
  assert.match(home, /id="calculator-deposit">\$150</);
  assert.doesNotMatch(home, /25% project deposit/);
  assert.doesNotMatch(faq, /under \$150/);
  assert.match(faq, /Logo Starter is \$250, paid in full/);
  assert.match(faq, /Brand Starter Kit is \$500, paid in full/);
  assert.match(faq, /Launch Package is \$750, with a 50% deposit/);
});

test("SI brand workshops are archived and off the public site", () => {
  for (const p of ["$97 ($79 early)", "$297", "$1,800", "$3,200"]) assert.ok(archivedWorkshops.includes(p), p);
  assert.match(archivedWorkshops, /SI Brand Workshop seat/);
  assert.doesNotMatch(offers, /workshops\s*:/);
  assert.doesNotMatch(home, /Teach the Process/);
  assert.doesNotMatch(home, /id="teach"/);
  assert.doesNotMatch(home, /SI Brand Workshop/);
  assert.doesNotMatch(home, /offers-workshop/);
});

test("Intake requires the exact deposit agreement and texts 267 473 0397", () => {
  const sentence = "I understand that by submitting this form or texting, Logo Starter and Brand Starter Kit are paid in full before any work begins, and the Launch Package requires a 50% deposit before work begins, with the remaining 50% due before final files.";
  assert.ok(home.includes(sentence));
  assert.match(home, /name="depositAgreement" value="agreed" required/);
  const ok = { firstName: "A", lastName: "B", serviceType: "Brand design", details: "x", budget: "$500 to $1,500", delivery: "Not sure", depositAgreement: "agreed" };
  assert.deepEqual(intake.validateDetails(ok), {});
  assert.ok(intake.validateDetails({ ...ok, depositAgreement: undefined }).depositAgreement);
  assert.match(intake.buildSmsHref(intake.buildMessage(ok)), /^sms:\+12674730397\?&body=/);
});

test("Site copy avoids AI wording, em dashes, and emoji glyphs", async () => {
  const files = ["index.html", "faq.html", "reviews.html", "prompts.html", "dashboard/index.html", "offers.js", "brand-home.js", "brand-intake.mjs", "brand-home.css"];
  for (const f of files) {
    const t = await readFile(new URL("./" + f, import.meta.url), "utf8");
    assert.doesNotMatch(t, /\bAI\b/, f);
    assert.doesNotMatch(t, /\u2014/, f);
    assert.doesNotMatch(t, /[\u2190-\u21FF\u2600-\u27BF]|[\u{1F300}-\u{1FAFF}]/u, f);
  }
});

test("How I work headline can wrap and packages use dropdowns", () => {
  assert.match(home, /id="how-title">I direct the work\. SI carries the repetition\.</);
  assert.match(home, /<details class="soft-details"><summary><b>01<\/b> Strategy<\/summary>/);
  assert.match(home, /id="package-details"/);
  assert.match(home, /<details class="soft-details calculator-terms"><summary>Payment terms<\/summary>/);
});

test("FAQ package anchors point at the live home sections", () => {
  assert.match(faq, /href="index.html#services"/);
  assert.match(faq, /href="index.html#how"/);
  assert.match(faq, /href="index.html#start"/);
  assert.doesNotMatch(faq, /index.html#packages/);
  assert.doesNotMatch(faq, /index.html#process/);
  assert.doesNotMatch(faq, /index.html#quote/);
});

test("Discuss this project opens a prefilled SMS to 267 473 0397", async () => {
  const pricing = await readFile(new URL("./pricing.js", import.meta.url), "utf8");
  assert.match(home, /id="calculator-continue"/);
  assert.match(home, /sms:\+12674730397\?&body=/);
  assert.match(home, /1%20%C3%97%20Logo%20Starter/);
  assert.match(home, /Due%20in%20full%3A%20%24150/);
  assert.match(pricing, /smsHref/);
  assert.match(pricing, /\?&body=/);
  assert.match(pricing, /\?body=/);
  assert.match(pricing, /encodeURIComponent/);
  assert.match(pricing, /\+12674730397/);
});

test("Package examples open PDFs in a new tab", async () => {
  const { stat } = await import("node:fs/promises");
  const pricing = await readFile(new URL("./pricing.js", import.meta.url), "utf8");
  const paths = [
    "/examples/logo-starter.pdf",
    "/examples/brand-starter-kit.pdf",
    "/examples/launch-package.pdf",
  ];
  for (const href of paths) {
    const escaped = href.replaceAll("/", "\\/");
    assert.match(offers, new RegExp(`example: "${escaped}"`));
    assert.match(faq, new RegExp(`href="${escaped}"`));
    const info = await stat(new URL("." + href, import.meta.url));
    assert.ok(info.size > 1000, href);
    assert.ok(info.size < 3 * 1024 * 1024, href);
  }
  assert.match(pricing, /target="_blank" rel="noopener noreferrer">See example</);
  assert.match(faq, /target="_blank" rel="noopener noreferrer">See example</);
  assert.match(offers, /demo: "https:\/\/ownyourweb\.xyz\/demos\/omni-global-solutions\.html"/);
  assert.match(pricing, /View live demo</);
  assert.match(faq, /href="https:\/\/ownyourweb\.xyz\/demos\/omni-global-solutions\.html"[^>]*>View live demo</);
});

test("Launch Package example PDF has a clickable live demo link", async () => {
  const { execFile } = await import("node:child_process");
  const { promisify } = await import("node:util");
  const exec = promisify(execFile);
  const { stdout } = await exec("python3", ["-c", "from pypdf import PdfReader\nuris=[]\nfor p in PdfReader('examples/launch-package.pdf').pages:\n    for a in (p.annotations or []):\n        act=a.get_object().get('/A')\n        if act and act.get('/URI'): uris.append(str(act['/URI']))\nprint('\\n'.join(uris))"]);
  assert.match(stdout, /https:\/\/ownyourweb\.xyz\/demos\/omni-global-solutions\.html/);
});

test("Quick Designs page is gone and nothing links to it", async () => {
  const { readdir } = await import("node:fs/promises");
  const { existsSync } = await import("node:fs");
  assert.ok(!existsSync(new URL("./quick-designs/index.html", import.meta.url)));
  const pages = ["index.html", "faq.html", "reviews.html", "prompts.html", "brand-home.js", "v2/index.html", "v2/home.js"];
  for (const f of pages) {
    const t = await readFile(new URL("./" + f, import.meta.url), "utf8");
    assert.doesNotMatch(t, /quick-designs/i, f);
  }
});

test("SI Design File Fix page is gone and nothing links to it", async () => {
  const { existsSync } = await import("node:fs");
  for (const f of ["si-design-file-fix.html", "ai-design-file-fix.html"]) assert.ok(!existsSync(new URL("./" + f, import.meta.url)), f);
  for (const f of ["index.html", "faq.html", "reviews.html", "prompts.html", "v2/index.html", "v2/home.js"]) {
    const t = await readFile(new URL("./" + f, import.meta.url), "utf8");
    assert.doesNotMatch(t, /design-file-fix\.html/, f);
  }
});
