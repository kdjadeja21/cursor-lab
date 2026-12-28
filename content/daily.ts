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
  updated: "2026-12-28T21:00:00+05:30",
  tip: "Lock generated lockfiles out of Agent scope unless you explicitly asked for dependency changes.",
  model: {
    name: "Gemini 4 Hydrogen",
    price: "$1.50 / $7.50",
    why: "Flat $1.50 / $7.50 list price; no Dec 31 promo cliff unlike Gemini Flash.",
  },
};
