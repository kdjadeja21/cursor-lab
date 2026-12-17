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
  updated: "2026-12-17T17:39:00+05:30",
  tip: "Ask Agent to cite file paths when it claims something exists so you can spot hallucinations fast.",
  model: {
    name: "Gemini 4 Hydrogen",
    price: "$1.50 / $7.50",
    why: "Official rate $1.50 / $7.50 unchanged; free tier and 1M context for agents.",
  },
};
