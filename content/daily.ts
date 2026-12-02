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
  updated: "2026-12-02T17:51:00+05:30",
  tip: "Put shared Cursor rules in the repo so cloud agents follow the same guardrails as local.",
  model: {
    name: "Gemini 4 Hydrogen",
    price: "$1.50 / $7.50",
    why: "Still half Carbon's new rate, with free-tier access on Google's page.",
  },
};
