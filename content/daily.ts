type Daily = {
  updated: string;
  tip: string;
  model: {
    name: string;
    price: string;
    why: string;
  };
};

export const daily: Daily = {
  updated: "2026-12-15T10:47:00+05:30",
  tip: "Use Plan mode for multi-file refactors, then switch to Agent only for the agreed edits.",
  model: {
    name: "Gemini 4 Hydrogen",
    price: "$1.50 / $7.50",
    why: "$1.50 / $7.50 on Google's page; cheapest Gemini 4 tier for coding agents.",
  },
};
