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
  updated: "2026-12-16T10:35:00+05:30",
  tip: "Paste a minimal repro into the chat instead of describing the bug in prose.",
  model: {
    name: "Gemini 4 Hydrogen",
    price: "$1.50 / $7.50",
    why: "Google list price still $1.50 / $7.50 with free tier; under Carbon at $4 / $20.",
  },
};
