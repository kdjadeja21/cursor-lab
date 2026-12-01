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
  updated: "2026-12-01T19:46:00+05:30",
  tip: "When a refactor touches types, run the typechecker in the same Agent turn as the edit.",
  model: {
    name: "Gemini 4 Hydrogen",
    price: "$1.50 / $7.50",
    why: "Carbon is $4/$20 now; Hydrogen's $1.50/$7.50 did not move.",
  },
};
