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
  updated: "2026-12-09T11:05:00+05:30",
  tip: "Tell Agent which files are off limits so it does not rewrite unrelated modules.",
  model: {
    name: "Gemini 4 Hydrogen",
    price: "$1.50 / $7.50",
    why: "Still the lowest-priced Gemini 4 coding model on Google's official rate card.",
  },
};
