// Deterministic 2026/2027 Multi-Marketplace Reseller Fee & Profit Engine.
// Covers eBay, Etsy, Poshmark, Mercari, Depop, Whatnot, and Shopify.

export const PLATFORMS = {
  ebay: {
    id: "ebay",
    name: "eBay",
    shortName: "eBay",
    slug: "ebay-fee-calculator",
    color: "#0064d2",
    headline: "13.6% final value + $0.40/order (on total incl. shipping & tax)",
    feeSummary: "Standard US categories: 13.6% FVF on (item + buyer shipping + sales tax) + $0.40 per order ($0.30 if total <= $10). Store subscribers ~12.7%.",
    options: [
      { id: "store", label: "eBay Store Discount (~12.7% FVF)", type: "boolean", default: false },
      { id: "promotedPct", label: "Promoted Listings Ad Rate (%)", type: "number", min: 0, max: 30, step: 0.5, default: 0 },
    ],
    calc(input, opts = {}) {
      const price = Math.max(0, Number(input.salePrice) || 0);
      const buyerShip = Math.max(0, Number(input.buyerShipping) || 0);
      const sellerShip = Math.max(0, Number(input.sellerShipping) || 0);
      const cogs = Math.max(0, Number(input.itemCost) || 0);
      const otherCost = Math.max(0, Number(input.otherCosts) || 0);
      const taxRate = Math.max(0, Number(input.salesTaxPct) || 0) / 100;

      const grossCollected = price + buyerShip;
      const estimatedTax = grossCollected * taxRate;
      const feeBase = grossCollected + estimatedTax;
      const fvfRate = opts.store ? 0.127 : 0.136;
      const fixedOrderFee = price > 0 ? (feeBase <= 10 ? 0.30 : 0.40) : 0;
      const finalValueFee = feeBase * fvfRate;
      const adRate = Math.max(0, Number(opts.promotedPct) || 0) / 100;
      const adFee = feeBase * adRate;
      const totalFees = finalValueFee + fixedOrderFee + adFee;

      return finalizeMetrics({
        platformId: "ebay",
        price,
        buyerShip,
        sellerShip,
        cogs,
        otherCost,
        totalFees,
        breakdown: [
          { label: `Final Value Fee (${(fvfRate * 100).toFixed(1)}% of $${feeBase.toFixed(2)})`, amount: finalValueFee },
          { label: "Per-Order Fixed Fee", amount: fixedOrderFee },
          ...(adFee > 0 ? [{ label: `Promoted Listings (${(adRate * 100).toFixed(1)}%)`, amount: adFee }] : []),
        ],
      });
    },
  },

  etsy: {
    id: "etsy",
    name: "Etsy",
    shortName: "Etsy",
    slug: "etsy-fee-calculator",
    color: "#d5641c",
    headline: "$0.20 listing + 6.5% transaction + 3% + $0.25 processing",
    feeSummary: "US Etsy sellers: $0.20 listing fee, 6.5% transaction fee on (item + buyer shipping), 3.0% + $0.25 payment processing on total incl. tax, plus optional 12%/15% Offsite Ads.",
    options: [
      { id: "offsiteAdPct", label: "Offsite Ads Rate (0%, 12%, or 15%)", type: "select", choices: [
        { value: 0, label: "No Offsite Ad (0%)" },
        { value: 12, label: "Offsite Ad — $10k+ Shop (12%)" },
        { value: 15, label: "Offsite Ad — Standard (15%)" },
      ], default: 0 },
    ],
    calc(input, opts = {}) {
      const price = Math.max(0, Number(input.salePrice) || 0);
      const buyerShip = Math.max(0, Number(input.buyerShipping) || 0);
      const sellerShip = Math.max(0, Number(input.sellerShipping) || 0);
      const cogs = Math.max(0, Number(input.itemCost) || 0);
      const otherCost = Math.max(0, Number(input.otherCosts) || 0);
      const taxRate = Math.max(0, Number(input.salesTaxPct) || 0) / 100;

      const grossCollected = price + buyerShip;
      const estimatedTax = grossCollected * taxRate;
      const listingFee = price > 0 ? 0.20 : 0;
      const txFee = grossCollected * 0.065;
      const procFee = price > 0 ? (grossCollected + estimatedTax) * 0.03 + 0.25 : 0;
      const offsitePct = Math.max(0, Number(opts.offsiteAdPct) || 0) / 100;
      const offsiteFee = Math.min(100, grossCollected * offsitePct);
      const totalFees = listingFee + txFee + procFee + offsiteFee;

      return finalizeMetrics({
        platformId: "etsy",
        price,
        buyerShip,
        sellerShip,
        cogs,
        otherCost,
        totalFees,
        breakdown: [
          { label: "Listing Fee", amount: listingFee },
          { label: "Transaction Fee (6.5%)", amount: txFee },
          { label: "Payment Processing (3% + $0.25)", amount: procFee },
          ...(offsiteFee > 0 ? [{ label: `Offsite Ads (${(offsitePct * 100).toFixed(0)}%, $100 cap)`, amount: offsiteFee }] : []),
        ],
      });
    },
  },

  poshmark: {
    id: "poshmark",
    name: "Poshmark",
    shortName: "Poshmark",
    slug: "poshmark-fee-calculator",
    color: "#8b1d3d",
    headline: "$2.95 flat under $15 • straight 20% on $15+ ($0 processing)",
    feeSummary: "US Poshmark sellers pay a flat $2.95 for sales under $15, or 20% commission on sales of $15 or more. Zero listing or payment fees. Buyer pays standard shipping unless you offer a shipping discount.",
    options: [
      { id: "shipDiscount", label: "Seller Offer Shipping Discount ($)", type: "select", choices: [
        { value: 0, label: "No shipping discount ($0)" },
        { value: 2.00, label: "$2.00 shipping discount" },
        { value: 3.00, label: "$3.00 shipping discount" },
        { value: 6.49, label: "Free shipping offered ($6.49)" },
      ], default: 0 },
    ],
    calc(input, opts = {}) {
      const price = Math.max(0, Number(input.salePrice) || 0);
      const cogs = Math.max(0, Number(input.itemCost) || 0);
      const otherCost = Math.max(0, Number(input.otherCosts) || 0);
      const shipDiscount = Math.max(0, Number(opts.shipDiscount) || 0);
      // On Poshmark buyer pays label directly to Poshmark unless seller offers shipping discount
      const commission = price <= 0 ? 0 : (price < 15 ? 2.95 : price * 0.20);
      const totalFees = commission;

      return finalizeMetrics({
        platformId: "poshmark",
        price,
        buyerShip: 0,
        sellerShip: shipDiscount,
        cogs,
        otherCost,
        totalFees,
        breakdown: [
          { label: price < 15 ? "Poshmark Flat Fee (< $15)" : "Poshmark Commission (20%)", amount: commission },
          ...(shipDiscount > 0 ? [{ label: "Seller Shipping Discount (counted in shipping)", amount: 0 }] : []),
        ],
      });
    },
  },

  mercari: {
    id: "mercari",
    name: "Mercari",
    shortName: "Mercari",
    slug: "mercari-fee-calculator",
    color: "#4a43c9",
    headline: "10% flat selling fee • 0% payment processing fee",
    feeSummary: "US Mercari sellers pay a straight 10% selling fee on item price plus buyer-paid shipping. Payment processing is $0; standard ACH deposit is free ($3 for instant cashout).",
    options: [
      { id: "instantPay", label: "Include $3.00 Instant Pay Cashout Fee", type: "boolean", default: false },
    ],
    calc(input, opts = {}) {
      const price = Math.max(0, Number(input.salePrice) || 0);
      const buyerShip = Math.max(0, Number(input.buyerShipping) || 0);
      const sellerShip = Math.max(0, Number(input.sellerShipping) || 0);
      const cogs = Math.max(0, Number(input.itemCost) || 0);
      const otherCost = Math.max(0, Number(input.otherCosts) || 0);

      const sellingFee = (price + buyerShip) * 0.10;
      const instantFee = opts.instantPay && price > 0 ? 3.00 : 0;
      const totalFees = sellingFee + instantFee;

      return finalizeMetrics({
        platformId: "mercari",
        price,
        buyerShip,
        sellerShip,
        cogs,
        otherCost,
        totalFees,
        breakdown: [
          { label: "Mercari Selling Fee (10%)", amount: sellingFee },
          ...(instantFee > 0 ? [{ label: "Instant Pay Withdrawal Fee", amount: instantFee }] : []),
        ],
      });
    },
  },

  depop: {
    id: "depop",
    name: "Depop",
    shortName: "Depop",
    slug: "depop-fee-calculator",
    color: "#d92b2b",
    headline: "0% selling fee (US/UK) + 3.3% + $0.45 processing",
    feeSummary: "Depop dropped its 10% seller commission in the US/UK. Sellers only pay US payment processing of 3.3% + $0.45 on the total transaction (plus 12% if sold via Boosted Listings).",
    options: [
      { id: "boosted", label: "Sold via Depop Boosted Listing (+12%)", type: "boolean", default: false },
    ],
    calc(input, opts = {}) {
      const price = Math.max(0, Number(input.salePrice) || 0);
      const buyerShip = Math.max(0, Number(input.buyerShipping) || 0);
      const sellerShip = Math.max(0, Number(input.sellerShipping) || 0);
      const cogs = Math.max(0, Number(input.itemCost) || 0);
      const otherCost = Math.max(0, Number(input.otherCosts) || 0);
      const taxRate = Math.max(0, Number(input.salesTaxPct) || 0) / 100;

      const grossCollected = price + buyerShip;
      const feeBase = grossCollected + grossCollected * taxRate;
      const procFee = price > 0 ? feeBase * 0.033 + 0.45 : 0;
      const boostFee = opts.boosted ? grossCollected * 0.12 : 0;
      const totalFees = procFee + boostFee;

      return finalizeMetrics({
        platformId: "depop",
        price,
        buyerShip,
        sellerShip,
        cogs,
        otherCost,
        totalFees,
        breakdown: [
          { label: "Selling Commission (0% US/UK)", amount: 0 },
          { label: "Payment Processing (3.3% + $0.45)", amount: procFee },
          ...(boostFee > 0 ? [{ label: "Boosted Listing Fee (12%)", amount: boostFee }] : []),
        ],
      });
    },
  },

  whatnot: {
    id: "whatnot",
    name: "Whatnot",
    shortName: "Whatnot",
    slug: "whatnot-fee-calculator",
    color: "#c88a00",
    headline: "8% commission (4% coins) + 2.9% + $0.30 processing",
    feeSummary: "US Whatnot sellers pay 8% commission on item price (4% for Coins & Money) plus 2.9% + $0.30 payment processing on the full buyer order total (item + shipping + tax).",
    options: [
      { id: "coinsCategory", label: "Coins & Bullion Category (4% commission)", type: "boolean", default: false },
    ],
    calc(input, opts = {}) {
      const price = Math.max(0, Number(input.salePrice) || 0);
      const buyerShip = Math.max(0, Number(input.buyerShipping) || 0);
      const sellerShip = Math.max(0, Number(input.sellerShipping) || 0);
      const cogs = Math.max(0, Number(input.itemCost) || 0);
      const otherCost = Math.max(0, Number(input.otherCosts) || 0);
      const taxRate = Math.max(0, Number(input.salesTaxPct) || 0) / 100;

      const grossCollected = price + buyerShip;
      const feeBase = grossCollected + grossCollected * taxRate;
      const commRate = opts.coinsCategory ? 0.04 : 0.08;
      const commission = price * commRate;
      const procFee = price > 0 ? feeBase * 0.029 + 0.30 : 0;
      const totalFees = commission + procFee;

      return finalizeMetrics({
        platformId: "whatnot",
        price,
        buyerShip,
        sellerShip,
        cogs,
        otherCost,
        totalFees,
        breakdown: [
          { label: `Whatnot Commission (${(commRate * 100).toFixed(0)}%)`, amount: commission },
          { label: "Payment Processing (2.9% + $0.30)", amount: procFee },
        ],
      });
    },
  },

  shopify: {
    id: "shopify",
    name: "Shopify",
    shortName: "Shopify",
    slug: "shopify-fee-calculator",
    color: "#1b7a4b",
    headline: "2.9% + $0.30 Basic Shopify Payments (0% marketplace cut)",
    feeSummary: "Independent storefront with Shopify Payments: 2.9% + $0.30 (Basic), 2.7% + $0.30 (Grow), or 2.5% + $0.30 (Advanced). Third-party payment gateways add 0.6%–2.0%.",
    options: [
      { id: "tier", label: "Shopify Plan Tier", type: "select", choices: [
        { value: "basic", label: "Basic (2.9% + $0.30)" },
        { value: "grow", label: "Grow / Shopify (2.7% + $0.30)" },
        { value: "advanced", label: "Advanced (2.5% + $0.30)" },
      ], default: "basic" },
      { id: "externalGateway", label: "Using External Payment Gateway (adds surcharge)", type: "boolean", default: false },
    ],
    calc(input, opts = {}) {
      const price = Math.max(0, Number(input.salePrice) || 0);
      const buyerShip = Math.max(0, Number(input.buyerShipping) || 0);
      const sellerShip = Math.max(0, Number(input.sellerShipping) || 0);
      const cogs = Math.max(0, Number(input.itemCost) || 0);
      const otherCost = Math.max(0, Number(input.otherCosts) || 0);
      const taxRate = Math.max(0, Number(input.salesTaxPct) || 0) / 100;

      const grossCollected = price + buyerShip;
      const feeBase = grossCollected + grossCollected * taxRate;
      const tierRates = { basic: [0.029, 0.02], grow: [0.027, 0.01], advanced: [0.025, 0.006] };
      const [cardRate, extRate] = tierRates[opts.tier || "basic"] || tierRates.basic;
      const procFee = price > 0 ? feeBase * cardRate + 0.30 : 0;
      const extFee = opts.externalGateway ? feeBase * extRate : 0;
      const totalFees = procFee + extFee;

      return finalizeMetrics({
        platformId: "shopify",
        price,
        buyerShip,
        sellerShip,
        cogs,
        otherCost,
        totalFees,
        breakdown: [
          { label: `Shopify Payments (${(cardRate * 100).toFixed(1)}% + $0.30)`, amount: procFee },
          ...(extFee > 0 ? [{ label: `External Gateway Surcharge (${(extRate * 100).toFixed(1)}%)`, amount: extFee }] : []),
        ],
      });
    },
  },
};

export const PLATFORM_ORDER = ["ebay", "etsy", "poshmark", "mercari", "depop", "whatnot", "shopify"];

function finalizeMetrics({ platformId, price, buyerShip, sellerShip, cogs, otherCost, totalFees, breakdown }) {
  const grossRevenue = price + buyerShip;
  const totalCosts = cogs + sellerShip + otherCost + totalFees;
  const netProfit = grossRevenue - totalCosts;
  const marginPct = grossRevenue > 0 ? (netProfit / grossRevenue) * 100 : 0;
  const cashInvested = cogs + sellerShip + otherCost;
  const roiPct = cashInvested > 0 ? (netProfit / cashInvested) * 100 : (netProfit > 0 ? 100 : 0);
  const effectiveFeePct = grossRevenue > 0 ? (totalFees / grossRevenue) * 100 : 0;

  return {
    platformId,
    grossRevenue: round2(grossRevenue),
    totalFees: round2(totalFees),
    effectiveFeePct: round1(effectiveFeePct),
    sellerShipping: round2(sellerShip),
    itemCost: round2(cogs),
    otherCosts: round2(otherCost),
    netProfit: round2(netProfit),
    marginPct: round1(marginPct),
    roiPct: round1(roiPct),
    breakdown: breakdown.map((b) => ({ label: b.label, amount: round2(b.amount) })),
  };
}

/**
 * Binary-search reverse pricing solver: finds the minimum listing price needed to achieve
 * a target net profit (e.g., $0 for break-even or $25 for target profit) on any marketplace.
 */
export function solveTargetPrice(platformId, baseInput, opts, targetProfit = 0) {
  const platform = PLATFORMS[platformId];
  if (!platform) return 0;
  let lo = 0;
  let hi = Math.max(200, (Number(baseInput.itemCost) || 0) * 6 + (Number(baseInput.sellerShipping) || 0) * 4 + targetProfit * 3 + 100);
  for (let i = 0; i < 40; i++) {
    const mid = (lo + hi) / 2;
    const res = platform.calc({ ...baseInput, salePrice: mid }, opts);
    if (res.netProfit < targetProfit) {
      lo = mid;
    } else {
      hi = mid;
    }
  }
  return round2(Math.ceil(hi * 100) / 100);
}

/**
 * Compare ALL 7 marketplaces simultaneously for one item, ranked highest-to-lowest net profit.
 */
export function compareAllPlatforms(input) {
  const rows = PLATFORM_ORDER.map((id) => {
    const p = PLATFORMS[id];
    const metrics = p.calc(input, {});
    const breakEvenPrice = solveTargetPrice(id, input, {}, 0);
    return {
      ...metrics,
      name: p.name,
      slug: p.slug,
      color: p.color,
      headline: p.headline,
      breakEvenPrice,
    };
  });
  rows.sort((a, b) => b.netProfit - a.netProfit);
  return rows;
}

export function round2(n) { return Math.round((Number(n) || 0) * 100) / 100; }
export function round1(n) { return Math.round((Number(n) || 0) * 10) / 10; }
export function fmtMoney(n) {
  const v = Number(n) || 0;
  const sign = v < 0 ? "-" : "";
  return `${sign}$${Math.abs(v).toFixed(2)}`;
}
