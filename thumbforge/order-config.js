// Centralized payout & booking configuration for ThumbForge Studio.
// Add your Payhip / Stripe Payment Link / PayPal.me / Fiverr / Contra URLs and email here once.

export const STUDIO_CONFIG = {
  studioName: "ThumbForge Studio",
  contactEmail: "", // Optional: add your business email for direct custom retainer inquiries
  fiverrUrl: "",    // Optional: paste your Fiverr gig URL once listed
  contraUrl: "",    // Optional: paste your Contra profile URL once listed
  packages: [
    {
      id: "single",
      name: "Single High-CTR Thumbnail",
      price: "$25",
      cadence: "per video",
      badge: "24h Turnaround",
      desc: "Ideal for testing a single upload or dropping into YouTube's built-in Test & Compare A/B slot.",
      features: [
        "1 custom 1280×720 high-CTR YouTube thumbnail (PNG + JPG <2MB)",
        "Mobile readability & YouTube dark/light feed contrast check",
        "2 title hook variations engineered to pair with the visual",
        "2 free revision rounds included",
      ],
      checkoutUrl: "", // Paste your Stripe / Payhip / Fiverr checkout URL here
      ctaLabel: "Order Single Thumbnail ($25)",
    },
    {
      id: "pack4",
      name: "Creator 4-Pack + A/B Variants",
      price: "$85",
      cadence: "4 videos ($21.25/ea)",
      badge: "Most Popular",
      featured: true,
      desc: "Built for weekly YouTubers using YouTube Test & Compare to lift channel-wide click-through rate.",
      features: [
        "4 primary custom thumbnails + 4 A/B split-test variants (8 files total)",
        "Custom color grading, face/subject pop & bold 3-word hooks",
        "Title & curiosity-gap packaging notes for every upload",
        "Priority 24-hour delivery + unlimited minor text tweaks",
      ],
      checkoutUrl: "",
      ctaLabel: "Order Creator 4-Pack ($85)",
    },
    {
      id: "retainer",
      name: "Monthly Channel Retainer",
      price: "$280",
      cadence: "per month (up to 12 uploads)",
      badge: "Best Value",
      desc: "Dedicated 24/7 thumbnail partner for growing channels posting 2–3× every week.",
      features: [
        "Up to 12 primary thumbnails + 12 A/B test variants per month",
        "Consistent visual brand style across your entire channel grid",
        "Back-catalog CTR audit: 2 free redesigns of older underperforming videos",
        "Direct Slack/Discord/email queue with same-day rush turnaround",
      ],
      checkoutUrl: "",
      ctaLabel: "Start Monthly Retainer ($280/mo)",
    },
  ],
};
