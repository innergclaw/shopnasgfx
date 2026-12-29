// Logo packages and payment terms chosen by Mr G 2026-11-27:
// Logo Starter $125 paid in full; Brand Starter Kit $300 paid in full; Launch Package $750 with a 50% deposit ($375).
// Updated by Mr G 2026-12-12: Logo Starter (standard logo) $250, Brand Starter Kit $500, both paid in full.
// Year-end sale: $100 off each ($150 and $400) through 2026-12-31; it switches off by itself at midnight ET.
// Updated by Mr G 2026-12-29: Logo Starter with video $250, Brand Starter Kit with video $400; sale $150 and $300 until Dec 31.
// The graphic file fix is half the regular logo price.
// SI brand workshops were taken off the public site on 2026-11-27. The catalog is in /archived/workshops.js.
// Graphics and agents are unchanged from the 2026-10-23 catalog.
// Added 2026-12-29 at Mr G's ask: a logo reveal video is standard with logo design (Logo Starter and Brand Starter Kit; the Launch Package gets it through the Kit). Prices unchanged.
// 2026-12-29 Mr G: the Launch Package no longer includes a website (SHOPNASGFX is graphics only). It is off the FAQ until he says what it includes; price untouched.
// Edit prices here; the home page and calculator render from this file.
window.SHOPNASGFX_OFFERS = {
  pricesAreProposed: false,
  buyToday: [
    // Graphics and agents: existing live prices, unchanged. (The Quick Designs page was removed 2026-12-12.)
    { id: "single", name: "Single graphic", price: "$15", for: "Single piece", deliverables: ["One promotional graphic for a product, special, or event."] },
    { id: "pack", name: "Graphics pack", price: "$35", for: "Ongoing posts", deliverables: ["A set of social graphics for a business that publishes often."] },
    { id: "flyer", name: "Flyer + social", price: "$45", for: "Print and social", deliverables: ["A flyer and a social graphic for a local business or event."] },
    { id: "logo", name: "Logo Starter", price: "$250", salePrice: "$150", for: "Primary identity", deliverables: ["A primary logo and the production-ready files needed to begin use, plus a logo reveal video."], example: "/examples/logo-starter.pdf" },
    { id: "kit", name: "Brand Starter Kit", price: "$400", salePrice: "$300", for: "Identity system", deliverables: ["Main, secondary, and icon/mark, delivered as production-ready files, plus a logo reveal video."], example: "/examples/brand-starter-kit.pdf" },
    { id: "launch", name: "Launch Package", price: "$750", for: "Identity system", deliverables: ["Everything in the Brand Starter Kit."], example: "/examples/launch-package.pdf", demo: "https://ownyourweb.xyz/demos/omni-global-solutions.html" },
    { id: "flyer-agent", name: "Flyer Agent", price: "$9/mo", for: "Monthly system", deliverables: ["For barbers, beauty work, promoters, vendors, and neighborhood businesses. Pay per design is also available."] },
    { id: "brand-agent", name: "Brand Agent", price: "$15/mo", for: "Monthly system", deliverables: ["Color, type, logo use, and reusable social templates for one identity."] },
    { id: "creative-agent", name: "Creative Business Agent", price: "$29/mo", for: "Monthly system", deliverables: ["Flyers, social graphics, promotional copy, and campaign variations."] }
  ],
  buyTodayNote: "Introductory prices. I confirm the scope and deliverables before payment."
};

// Year-end sale. After the end time every page shows the regular price again.
window.SHOPNASGFX_SALE = { ends: "2027-01-01T00:00:00-05:00", note: "$100 off until December 31" };
window.SHOPNASGFX_SALE_ON = function () { return Date.now() < Date.parse(window.SHOPNASGFX_SALE.ends); };
window.SHOPNASGFX_PRICE = function (item) { return (item.salePrice && window.SHOPNASGFX_SALE_ON()) ? item.salePrice : item.price; };
