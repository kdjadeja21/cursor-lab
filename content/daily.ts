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
  updated: "2026-12-11T15:09:00+05:30",
  tip: "Revert one bad Agent file from the diff before you accept the rest of the batch.",
  model: {
    name: "Gemini 4 Hydrogen",
    price: "$1.50 / $7.50",
    why: "Pricing unchanged at $1.50 / $7.50; still beats Carbon at $4 / $20 on Google.",
  },
};
