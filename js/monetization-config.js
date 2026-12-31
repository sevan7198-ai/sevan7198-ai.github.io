// Centralized 24/7 Monetization Configuration for MarginCraft.
// Paste your Payhip / Gumroad product checkout URL and optional affiliate URLs here once,
// commit/push, and every page across the entire site updates automatically.

export const MONETIZATION = {
  brandName: "MarginCraft",
  siteOrigin: "https://sevan7198-ai.github.io",
  proKit: {
    name: "MarginCraft Pro Reseller & 2026/2027 Tax Kit",
    priceLabel: "$14",
    compareAtPrice: "$29",
    // Replace with your live Payhip or Gumroad checkout link once uploaded:
    // Example: "https://payhip.com/b/YOURCODE" or "https://yourname.gumroad.com/l/margincraft-pro"
    checkoutUrl: "",
    highlights: [
      "5-Tab Excel & Google Sheets P&L + Auto-Fee Inventory Workbook (.xlsx)",
      "2026 Split-Rate IRS Mileage Tax Log ($0.725/mi H1 & $0.760/mi H2 auto-formulas)",
      "Cross-Platform Break-Even & Target-Profit Pricing Matrix (All 7 Marketplaces)",
      "Printable Customer Packing Slips, Mileage Receipts & 1099-K Schedule-C Checklist (PDF)",
    ],
  },
  // Optional 24/7 affiliate partner links (replace href with your personal affiliate tracking links)
  recommendedTools: [
    {
      name: "Shopify Storefront",
      badge: "Own Your Traffic",
      desc: "Keep ~97% of every sale instead of paying 13%–20% marketplace commissions once you build repeat buyers.",
      cta: "Explore Shopify Plans",
      href: "https://www.shopify.com/",
    },
    {
      name: "Pirate Ship",
      badge: "Free Shipping Labels",
      desc: "Free commercial USPS & UPS shipping discounts up to 89% off retail counter rates — zero monthly fee.",
      cta: "Check Commercial Rates",
      href: "https://www.pirateship.com/",
    },
    {
      name: "QuickBooks Solopreneur",
      badge: "1099-K Tax Ready",
      desc: "Automatically track bank feeds, receipts, mileage, and quarterly estimated Schedule-C taxes.",
      cta: "View Tax Tracking",
      href: "https://quickbooks.intuit.com/solopreneur/",
    },
  ],
};
