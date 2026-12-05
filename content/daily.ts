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
  updated: "2026-12-03T21:13:00+05:30",
  tip: "Add noisy build output paths to .cursorignore before Agent searches so context stays on source.",
  model: {
    name: "Gemini 4 Hydrogen",
    price: "$1.50 / $7.50",
    why: "List price still $1.50 / $7.50 while Carbon and Argon sit at $4 / $20.",
  },
};
