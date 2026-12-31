import { STUDIO_CONFIG } from "./order-config.js";

const PORTFOLIO = [
  {
    id: "finance",
    niche: "Finance",
    img: "./assets/thumb-finance.jpg",
    title: "How I Built a $10,000/mo Side Income Starting From $0 (Step-by-Step)",
    channel: "Modern Wealth Lab",
    stats: "High-contrast emerald + bold 3-word mobile-readable hook",
    duration: "14:22",
  },
  {
    id: "fitness",
    niche: "Fitness",
    img: "./assets/thumb-fitness.jpg",
    title: "30-Minute Daily Calisthenics Routine That Actually Builds Muscle",
    channel: "IronMinimal",
    stats: "Crisp dark-gym cyan/gold rim light & clean negative space",
    duration: "12:54",
  },
  {
    id: "auto",
    niche: "Automotive",
    img: "./assets/thumb-auto.jpg",
    title: "Abandoned 1969 Muscle Car Barn Find — Full 30-Day Restoration!",
    channel: "Garage Revival",
    stats: "Dramatic before-and-after contrast split + bold yellow hook",
    duration: "24:45",
  },
];

let activeNiche = "All";
let selectedPkg = STUDIO_CONFIG.packages[1];

function renderFilters() {
  const wrap = document.getElementById("niche-filters");
  const niches = ["All", ...PORTFOLIO.map((p) => p.niche)];
  wrap.replaceChildren();
  for (const n of niches) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = n === activeNiche ? "filter-btn active" : "filter-btn";
    btn.textContent = n;
    btn.addEventListener("click", () => {
      activeNiche = n;
      renderFilters();
      renderPortfolio();
    });
    wrap.append(btn);
  }
}

function renderPortfolio() {
  const grid = document.getElementById("portfolio-grid");
  const items = activeNiche === "All" ? PORTFOLIO : PORTFOLIO.filter((p) => p.niche === activeNiche);
  grid.replaceChildren();
  for (const item of items) {
    const card = document.createElement("article");
    card.className = "thumb-card";
    const frame = document.createElement("div");
    frame.className = "thumb-frame";
    const img = document.createElement("img");
    img.src = item.img;
    img.alt = `${item.niche} YouTube thumbnail sample`;
    img.loading = "lazy";
    const dur = document.createElement("span");
    dur.className = "yt-duration";
    dur.textContent = item.duration;
    frame.append(img, dur);

    const meta = document.createElement("div");
    meta.className = "thumb-meta";
    const niche = document.createElement("span");
    niche.className = "thumb-niche";
    niche.textContent = item.niche;
    const h3 = document.createElement("h3");
    h3.className = "thumb-title";
    h3.textContent = item.title;
    const stats = document.createElement("div");
    stats.className = "thumb-stats";
    stats.textContent = `${item.channel} · ${item.stats}`;
    meta.append(niche, h3, stats);

    card.append(frame, meta);
    grid.append(card);
  }
}

function setupSimulator() {
  const sel = document.getElementById("sim-select");
  const grid = document.getElementById("sim-grid");
  const box = document.getElementById("sim-box");
  const themeBtn = document.getElementById("sim-theme-btn");

  for (const p of PORTFOLIO) {
    sel.append(new Option(`${p.niche} — ${p.channel}`, p.id));
  }

  function renderSim() {
    const chosen = PORTFOLIO.find((p) => p.id === sel.value) || PORTFOLIO[0];
    const others = PORTFOLIO.filter((p) => p.id !== chosen.id).slice(0, 2);
    const feed = [others[0], chosen, others[1]];
    grid.replaceChildren();
    for (const v of feed) {
      const card = document.createElement("div");
      card.className = "sim-video";
      const wrap = document.createElement("div");
      wrap.className = "sim-thumb-wrap";
      const img = document.createElement("img");
      img.src = v.img;
      img.alt = v.title;
      const dur = document.createElement("span");
      dur.className = "yt-duration";
      dur.textContent = v.duration;
      wrap.append(img, dur);
      if (v.id === chosen.id) {
        const badge = document.createElement("span");
        badge.className = "sim-badge-yours";
        badge.textContent = "SELECTED";
        wrap.append(badge);
      }
      const t = document.createElement("div");
      t.className = "sim-video-title";
      t.textContent = v.title;
      const m = document.createElement("div");
      m.className = "sim-video-meta";
      m.textContent = `${v.channel} · ${v.stats.split("·").slice(0, 2).join("·")}`;
      card.append(wrap, t, m);
      grid.append(card);
    }
  }

  sel.addEventListener("change", renderSim);
  themeBtn.addEventListener("click", () => {
    const isLight = box.classList.toggle("light-mode");
    themeBtn.textContent = isLight ? "Switch to YouTube Dark Mode" : "Switch to YouTube Light Mode";
  });
  renderSim();
}

function renderPricing() {
  const grid = document.getElementById("pricing-grid");
  grid.replaceChildren();
  for (const pkg of STUDIO_CONFIG.packages) {
    const card = document.createElement("article");
    card.className = pkg.featured ? "price-card featured" : "price-card";
    const top = document.createElement("div");
    const badge = document.createElement("span");
    badge.className = "price-badge";
    badge.textContent = pkg.badge;
    const h3 = document.createElement("h3");
    h3.textContent = pkg.name;
    const fig = document.createElement("div");
    fig.className = "price-figure";
    fig.textContent = pkg.price;
    const cad = document.createElement("div");
    cad.className = "price-cadence";
    cad.textContent = pkg.cadence;
    const desc = document.createElement("p");
    desc.className = "price-desc";
    desc.textContent = pkg.desc;
    const ul = document.createElement("ul");
    ul.className = "price-features";
    for (const f of pkg.features) {
      const li = document.createElement("li");
      li.textContent = f;
      ul.append(li);
    }
    top.append(badge, h3, fig, cad, desc, ul);

    const cta = document.createElement("a");
    cta.className = pkg.featured ? "btn btn-red" : "btn btn-ghost";
    cta.textContent = pkg.ctaLabel;
    if (pkg.checkoutUrl) {
      cta.href = pkg.checkoutUrl;
      cta.target = "_blank";
      cta.rel = "noopener noreferrer";
    } else {
      cta.href = "#order";
      cta.addEventListener("click", (ev) => {
        ev.preventDefault();
        openBriefModal(pkg);
      });
    }
    card.append(top, cta);
    grid.append(card);
  }
}

function updateBriefPreview() {
  const ch = document.getElementById("brief-channel").value.trim() || "[Channel URL]";
  const title = document.getElementById("brief-title").value.trim() || "[Working Video Title]";
  const txt = document.getElementById("brief-text").value.trim() || "[2–4 Word Hook]";
  const notes = document.getElementById("brief-notes").value.trim() || "[Style notes / reference links]";
  document.getElementById("brief-output").textContent =
    `PACKAGE: ${selectedPkg.name} (${selectedPkg.price})\nCHANNEL: ${ch}\nVIDEO TITLE: ${title}\nTHUMBNAIL TEXT: ${txt}\nDIRECTION: ${notes}`;
}

function openBriefModal(pkg) {
  selectedPkg = pkg;
  document.getElementById("modal-pkg-title").textContent = `Order Brief — ${pkg.name} (${pkg.price})`;
  updateBriefPreview();
  document.getElementById("order-modal").showModal();
}

for (const id of ["brief-channel", "brief-title", "brief-text", "brief-notes"]) {
  document.getElementById(id)?.addEventListener("input", updateBriefPreview);
}
document.getElementById("copy-brief-btn")?.addEventListener("click", async () => {
  const text = document.getElementById("brief-output").textContent;
  try {
    await navigator.clipboard.writeText(text);
    document.getElementById("copy-brief-btn").textContent = "Copied! Paste Into Email / Fiverr / DM";
    setTimeout(() => { document.getElementById("copy-brief-btn").textContent = "Copy Production Brief"; }, 2500);
  } catch {}
});
document.getElementById("close-modal-btn")?.addEventListener("click", () => {
  document.getElementById("order-modal").close();
});

renderFilters();
renderPortfolio();
setupSimulator();
renderPricing();
