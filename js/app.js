// MarginCraft Interactive Calculator Controller.
// Powers both the root Cross-Marketplace Comparator and all 7 dedicated marketplace SEO pages.

import { MONETIZATION } from "./monetization-config.js";
import { PLATFORMS, PLATFORM_ORDER, compareAllPlatforms, fmtMoney, solveTargetPrice } from "./fees.js";

const LEDGER_KEY = "margincraft_saved_ledger_v1";
const MAX_FREE_LEDGER = 10;

class MarginCraftApp {
  constructor() {
    this.rootEl = document.getElementById("mc-app");
    if (!this.rootEl) return;
    this.activePlatform = this.rootEl.dataset.defaultPlatform || "ebay";
    this.basePath = this.rootEl.dataset.basePath || "./";
    this.platformOpts = {};
    for (const id of PLATFORM_ORDER) {
      this.platformOpts[id] = {};
      for (const opt of PLATFORMS[id].options) {
        this.platformOpts[id][opt.id] = opt.default;
      }
    }
    this.ledger = this._loadLedger();
    this._bindTabs();
    this._bindInputs();
    this._bindPresets();
    this._bindLedger();
    this._renderMonetization();
    this._renderPlatformOptions();
    this.recalculate();
  }

  _loadLedger() {
    try {
      const raw = localStorage.getItem(LEDGER_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  _saveLedger() {
    try {
      localStorage.setItem(LEDGER_KEY, JSON.stringify(this.ledger));
    } catch {}
  }

  _getInput() {
    return {
      itemName: document.getElementById("in-item-name")?.value?.trim() || "Sample Item",
      salePrice: Number(document.getElementById("in-sale-price")?.value || 0),
      buyerShipping: Number(document.getElementById("in-buyer-ship")?.value || 0),
      sellerShipping: Number(document.getElementById("in-seller-ship")?.value || 0),
      itemCost: Number(document.getElementById("in-item-cost")?.value || 0),
      otherCosts: Number(document.getElementById("in-other-cost")?.value || 0),
      salesTaxPct: Number(document.getElementById("in-tax-pct")?.value || 0),
      targetProfit: Number(document.getElementById("in-target-profit")?.value || 25),
    };
  }

  _bindTabs() {
    const tabWrap = document.getElementById("platform-tabs");
    if (!tabWrap) return;
    tabWrap.replaceChildren();
    for (const id of PLATFORM_ORDER) {
      const p = PLATFORMS[id];
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = id === this.activePlatform ? "tab-btn active" : "tab-btn";
      btn.dataset.platform = id;
      btn.textContent = p.name;
      btn.addEventListener("click", () => {
        this.activePlatform = id;
        for (const el of tabWrap.querySelectorAll(".tab-btn")) {
          el.className = el.dataset.platform === id ? "tab-btn active" : "tab-btn";
        }
        this._renderPlatformOptions();
        this.recalculate();
      });
      tabWrap.append(btn);
    }
  }

  _bindInputs() {
    const ids = [
      "in-item-name", "in-sale-price", "in-buyer-ship",
      "in-seller-ship", "in-item-cost", "in-other-cost",
      "in-tax-pct", "in-target-profit",
    ];
    for (const id of ids) {
      const el = document.getElementById(id);
      if (el) el.addEventListener("input", () => this.recalculate());
    }
  }

  _bindPresets() {
    const presets = {
      "preset-sneakers": { name: "Nike Dunk Low (Used)", sale: 95, bShip: 12, sShip: 11.4, cost: 32, other: 1.5 },
      "preset-vintage": { name: "Vintage Carhartt Jacket", sale: 78, bShip: 0, sShip: 8.85, cost: 16, other: 1.0 },
      "preset-handmade": { name: "Handmade Soy Candle Set", sale: 34, bShip: 6, sShip: 6.2, cost: 9.5, other: 1.75 },
      "preset-electronics": { name: "Nintendo Switch Lite", sale: 145, bShip: 10, sShip: 9.2, cost: 75, other: 2.0 },
    };
    for (const [btnId, p] of Object.entries(presets)) {
      const btn = document.getElementById(btnId);
      if (!btn) continue;
      btn.addEventListener("click", () => {
        document.getElementById("in-item-name").value = p.name;
        document.getElementById("in-sale-price").value = String(p.sale);
        document.getElementById("in-buyer-ship").value = String(p.bShip);
        document.getElementById("in-seller-ship").value = String(p.sShip);
        document.getElementById("in-item-cost").value = String(p.cost);
        document.getElementById("in-other-cost").value = String(p.other);
        this.recalculate();
      });
    }
  }

  _renderPlatformOptions() {
    const box = document.getElementById("platform-options");
    if (!box) return;
    const platform = PLATFORMS[this.activePlatform];
    document.getElementById("active-platform-title").textContent = `${platform.name} Fee Breakdown (2026/2027)`;
    document.getElementById("platform-fee-note").textContent = platform.feeSummary;
    box.replaceChildren();

    for (const opt of platform.options) {
      if (opt.type === "boolean") {
        const lbl = document.createElement("label");
        lbl.className = "opt-check";
        const cb = document.createElement("input");
        cb.type = "checkbox";
        cb.checked = Boolean(this.platformOpts[this.activePlatform][opt.id]);
        cb.addEventListener("change", () => {
          this.platformOpts[this.activePlatform][opt.id] = cb.checked;
          this.recalculate();
        });
        lbl.append(cb, document.createTextNode(opt.label));
        box.append(lbl);
      } else if (opt.type === "number") {
        const wrap = document.createElement("div");
        wrap.className = "field";
        const lbl = document.createElement("label");
        lbl.textContent = opt.label;
        const inp = document.createElement("input");
        inp.type = "number";
        inp.min = String(opt.min ?? 0);
        inp.max = String(opt.max ?? 100);
        inp.step = String(opt.step ?? 0.5);
        inp.value = String(this.platformOpts[this.activePlatform][opt.id] ?? opt.default);
        inp.addEventListener("input", () => {
          this.platformOpts[this.activePlatform][opt.id] = Number(inp.value || 0);
          this.recalculate();
        });
        wrap.append(lbl, inp);
        box.append(wrap);
      } else if (opt.type === "select") {
        const wrap = document.createElement("div");
        wrap.className = "field";
        const lbl = document.createElement("label");
        lbl.textContent = opt.label;
        const sel = document.createElement("select");
        for (const ch of opt.choices) {
          const o = new Option(ch.label, String(ch.value));
          if (String(this.platformOpts[this.activePlatform][opt.id]) === String(ch.value)) {
            o.selected = true;
          }
          sel.append(o);
        }
        sel.addEventListener("change", () => {
          const raw = sel.value;
          this.platformOpts[this.activePlatform][opt.id] = isNaN(Number(raw)) ? raw : Number(raw);
          this.recalculate();
        });
        wrap.append(lbl, sel);
        box.append(wrap);
      }
    }
  }

  recalculate() {
    const input = this._getInput();
    const platform = PLATFORMS[this.activePlatform];
    const opts = this.platformOpts[this.activePlatform] || {};
    const res = platform.calc(input, opts);
    const breakEven = solveTargetPrice(this.activePlatform, input, opts, 0);
    const targetListPrice = solveTargetPrice(this.activePlatform, input, opts, input.targetProfit);

    // Profit Hero
    const hero = document.getElementById("profit-hero");
    hero.className = res.netProfit < 0 ? "profit-hero loss" : "profit-hero";
    document.getElementById("res-net-profit").textContent = fmtMoney(res.netProfit);
    document.getElementById("res-margin-pill").textContent = `${res.marginPct}% Margin · ${res.roiPct}% ROI`;

    // 4 mini KPIs
    document.getElementById("res-gross").textContent = fmtMoney(res.grossRevenue);
    document.getElementById("res-fees").textContent = `${fmtMoney(res.totalFees)} (${res.effectiveFeePct}%)`;
    document.getElementById("res-breakeven").textContent = fmtMoney(breakEven);
    document.getElementById("res-takehome").textContent = fmtMoney(res.grossRevenue - res.totalFees - res.sellerShipping);

    // Visual stacked bar
    const totalBase = Math.max(0.01, res.grossRevenue);
    const pProfit = Math.max(0, (res.netProfit / totalBase) * 100);
    const pFees = Math.max(0, (res.totalFees / totalBase) * 100);
    const pCogs = Math.max(0, ((res.itemCost + res.otherCosts) / totalBase) * 100);
    const pShip = Math.max(0, (res.sellerShipping / totalBase) * 100);
    const norm = Math.max(100, pProfit + pFees + pCogs + pShip);
    document.getElementById("seg-profit").style.width = `${(pProfit / norm) * 100}%`;
    document.getElementById("seg-fees").style.width = `${(pFees / norm) * 100}%`;
    document.getElementById("seg-cogs").style.width = `${(pCogs / norm) * 100}%`;
    document.getElementById("seg-ship").style.width = `${(pShip / norm) * 100}%`;

    // Detailed Fee Breakdown
    const list = document.getElementById("breakdown-list");
    list.replaceChildren();
    const rows = [
      { label: "Gross Order Total (Item + Buyer Shipping)", amount: res.grossRevenue, sign: "" },
      ...res.breakdown.map((b) => ({ label: b.label, amount: -b.amount, sign: "-" })),
      { label: "Seller Shipping Label Cost", amount: -res.sellerShipping, sign: "-" },
      { label: "Item Cost (COGS) + Supplies", amount: -(res.itemCost + res.otherCosts), sign: "-" },
      { label: "Net Profit After All Fees & Costs", amount: res.netProfit, total: true },
    ];
    for (const r of rows) {
      const div = document.createElement("div");
      div.className = r.total ? "breakdown-row total" : "breakdown-row";
      const l = document.createElement("span");
      l.textContent = r.label;
      const v = document.createElement("span");
      v.textContent = fmtMoney(r.amount);
      if (r.total) v.className = r.amount >= 0 ? "num-pos" : "num-neg";
      div.append(l, v);
      list.append(div);
    }

    // Reverse pricing solver
    document.getElementById("solver-answer").textContent =
      `List at ${fmtMoney(targetListPrice)} on ${platform.name} to net ${fmtMoney(input.targetProfit)}`;

    // 7-Marketplace Cross-Listing Comparison Table
    this._renderComparison(input);
  }

  _renderComparison(input) {
    const tbody = document.getElementById("compare-tbody");
    if (!tbody) return;
    const ranked = compareAllPlatforms(input);
    tbody.replaceChildren();
    const best = ranked[0];
    const worst = ranked[ranked.length - 1];
    const spreadEl = document.getElementById("compare-spread-note");
    if (spreadEl && best && worst) {
      const diff = best.netProfit - worst.netProfit;
      spreadEl.textContent = `Listing on ${best.name} keeps ${fmtMoney(diff)} more profit than ${worst.name} on this exact item.`;
    }

    ranked.forEach((row, idx) => {
      const tr = document.createElement("tr");
      if (idx === 0) tr.className = "best-row";

      const tdRank = document.createElement("td");
      const badge = document.createElement("span");
      badge.className = idx === 0 ? "rank-badge" : "rank-badge neutral";
      badge.textContent = idx === 0 ? "#1 Best" : `#${idx + 1}`;
      tdRank.append(badge);

      const tdName = document.createElement("td");
      const link = document.createElement("a");
      link.href = `${this.basePath}${row.slug}/`;
      link.textContent = row.name;
      tdName.append(link);

      const tdFees = document.createElement("td");
      tdFees.textContent = `${fmtMoney(row.totalFees)} (${row.effectiveFeePct}%)`;

      const tdNet = document.createElement("td");
      tdNet.className = row.netProfit >= 0 ? "num-pos" : "num-neg";
      tdNet.textContent = fmtMoney(row.netProfit);

      const tdMargin = document.createElement("td");
      tdMargin.textContent = `${row.marginPct}%`;

      const tdRoi = document.createElement("td");
      tdRoi.textContent = `${row.roiPct}%`;

      const tdBreak = document.createElement("td");
      tdBreak.textContent = fmtMoney(row.breakEvenPrice);

      tr.append(tdRank, tdName, tdFees, tdNet, tdMargin, tdRoi, tdBreak);
      tbody.append(tr);
    });
  }

  _bindLedger() {
    const saveBtn = document.getElementById("save-to-ledger-btn");
    const exportBtn = document.getElementById("export-csv-btn");
    const clearBtn = document.getElementById("clear-ledger-btn");

    if (saveBtn) {
      saveBtn.addEventListener("click", () => {
        const input = this._getInput();
        const opts = this.platformOpts[this.activePlatform] || {};
        const res = PLATFORMS[this.activePlatform].calc(input, opts);
        if (this.ledger.length >= MAX_FREE_LEDGER) {
          this._openProModal("You've reached the 10-item browser preview limit. Upgrade to the MarginCraft Pro Excel & Google Sheets Tracker for unlimited items, automated monthly P&L dashboards, and 2026 split-rate IRS mileage deductions!");
          return;
        }
        this.ledger.unshift({
          date: new Date().toISOString().slice(0, 10),
          item: input.itemName,
          platform: PLATFORMS[this.activePlatform].name,
          salePrice: input.salePrice,
          fees: res.totalFees,
          shipping: res.sellerShipping,
          cogs: res.itemCost + res.otherCosts,
          netProfit: res.netProfit,
          roiPct: res.roiPct,
        });
        this._saveLedger();
        this._renderLedger();
      });
    }

    if (exportBtn) {
      exportBtn.addEventListener("click", () => {
        if (!this.ledger.length) return;
        const header = ["Date", "Item", "Platform", "Sale Price", "Fees", "Seller Shipping", "COGS", "Net Profit", "ROI %"];
        const lines = [
          header.join(","),
          ...this.ledger.map((r) => [
            r.date,
            `"${String(r.item).replace(/"/g, '""')}"`,
            r.platform,
            r.salePrice.toFixed(2),
            r.fees.toFixed(2),
            r.shipping.toFixed(2),
            r.cogs.toFixed(2),
            r.netProfit.toFixed(2),
            r.roiPct.toFixed(1),
          ].join(",")),
        ];
        const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = "margincraft-profit-log.csv";
        document.body.append(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
      });
    }

    if (clearBtn) {
      clearBtn.addEventListener("click", () => {
        this.ledger = [];
        this._saveLedger();
        this._renderLedger();
      });
    }

    this._renderLedger();
  }

  _renderLedger() {
    const tbody = document.getElementById("ledger-tbody");
    const summary = document.getElementById("ledger-summary");
    if (!tbody || !summary) return;

    const totalNet = this.ledger.reduce((s, r) => s + r.netProfit, 0);
    summary.textContent = `${this.ledger.length} / ${MAX_FREE_LEDGER} free slots saved · Combined Net Profit: ${fmtMoney(totalNet)}`;
    tbody.replaceChildren();

    if (!this.ledger.length) {
      const tr = document.createElement("tr");
      const td = document.createElement("td");
      td.colSpan = 7;
      td.textContent = "Click 'Save to Profit Log' above to start tracking items locally in your browser (exportable to CSV anytime).";
      tr.append(td);
      tbody.append(tr);
      return;
    }

    for (const row of this.ledger) {
      const tr = document.createElement("tr");
      const vals = [
        row.date, row.item, row.platform,
        fmtMoney(row.salePrice), fmtMoney(row.fees),
        fmtMoney(row.netProfit), `${row.roiPct}%`,
      ];
      vals.forEach((txt, idx) => {
        const td = document.createElement("td");
        td.textContent = txt;
        if (idx === 5) td.className = row.netProfit >= 0 ? "num-pos" : "num-neg";
        tr.append(td);
      });
      tbody.append(tr);
    }
  }

  _renderMonetization() {
    // Wire all Pro Kit buttons across the page
    const checkout = MONETIZATION.proKit.checkoutUrl?.trim();
    for (const btn of document.querySelectorAll("[data-pro-cta]")) {
      if (checkout) {
        btn.href = checkout;
        btn.target = "_blank";
        btn.rel = "noopener noreferrer";
      } else {
        btn.addEventListener("click", (ev) => {
          ev.preventDefault();
          this._openProModal();
        });
      }
    }

    // Render recommended tools grid
    const toolsEl = document.getElementById("recommended-tools");
    if (toolsEl) {
      toolsEl.replaceChildren();
      for (const t of MONETIZATION.recommendedTools) {
        const card = document.createElement("div");
        card.className = "tool-card";
        const top = document.createElement("div");
        const badge = document.createElement("span");
        badge.className = "tool-badge";
        badge.textContent = t.badge;
        const h3 = document.createElement("h3");
        h3.textContent = t.name;
        const p = document.createElement("p");
        p.textContent = t.desc;
        top.append(badge, h3, p);

        const a = document.createElement("a");
        a.className = "btn btn-secondary btn-small";
        a.href = t.href;
        a.target = "_blank";
        a.rel = "noopener noreferrer sponsored";
        a.textContent = `${t.cta} →`;
        card.append(top, a);
        toolsEl.append(card);
      }
    }
  }

  _openProModal(customMsg) {
    const modal = document.getElementById("pro-modal");
    if (!modal) return;
    const msgEl = document.getElementById("pro-modal-msg");
    if (msgEl) {
      msgEl.textContent = customMsg || "Instant download bundle compatible with Microsoft Excel and Google Sheets. Built for 2026/2027 US resellers.";
    }
    const closeBtn = document.getElementById("pro-modal-close");
    if (closeBtn && !closeBtn.dataset.bound) {
      closeBtn.dataset.bound = "1";
      closeBtn.addEventListener("click", () => modal.close());
    }
    modal.showModal();
  }
}

new MarginCraftApp();
