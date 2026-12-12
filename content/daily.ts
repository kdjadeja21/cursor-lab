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
  updated: "2026-12-12T12:45:00+05:30",
  tip: "Write the expected error message in your prompt so Agent knows when the fix actually landed.",
  model: {
    name: "Gemini 4 Hydrogen",
    price: "$1.50 / $7.50",
    why: "Google page today: $1.50 / $7.50, free tier; best Gemini 4 value for coding.",
  },
};
