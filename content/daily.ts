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
  updated: "2026-11-30T21:33:00+05:30",
  tip: "Open Agent diffs file by file instead of trusting the chat summary alone.",
  model: {
    name: "Gemini 4 Hydrogen",
    price: "$1.50 / $7.50",
    why: "Carbon doubles tomorrow; Hydrogen's official rate stays $1.50 / $7.50.",
  },
};
