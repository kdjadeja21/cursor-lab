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
  updated: "2026-12-08T10:44:00+05:30",
  tip: "Split big Agent jobs into separate chats so one thread does not burn the whole context window.",
  model: {
    name: "Gemini 4 Hydrogen",
    price: "$1.50 / $7.50",
    why: "Still $1.50 / $7.50 list price with a free tier; Carbon lists $4 / $20.",
  },
};
