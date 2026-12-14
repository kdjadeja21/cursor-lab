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
  updated: "2026-12-14T14:30:00+05:30",
  tip: "After Agent edits env config, restart the dev server before you judge whether it worked.",
  model: {
    name: "Gemini 4 Hydrogen",
    price: "$1.50 / $7.50",
    why: "Still $1.50 / $7.50 on Google AI Studio; free tier with 1M context for agents.",
  },
};
