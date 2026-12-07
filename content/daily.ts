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
  updated: "2026-12-07T18:31:00+05:30",
  tip: "Keep long system prompts in a rule file and @-mention it instead of pasting each chat.",
  model: {
    name: "Gemini 4 Hydrogen",
    price: "$1.50 / $7.50",
    why: "Cheapest Gemini 4 coding tier on Google's page, still with a free API tier.",
  },
};
