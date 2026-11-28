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
  updated: "2026-11-28T22:38:00+05:30",
  tip: "Start an Agent task from a failing test name so the fix stays scoped to one behavior.",
  model: {
    name: "Gemini 4 Hydrogen",
    price: "$1.50 / $7.50",
    why: "Carbon's $2/$10 intro ends Nov 30; Hydrogen's $1.50/$7.50 does not.",
  },
};
