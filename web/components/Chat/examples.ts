type Message = {
  role: "user" | "assistant";
  content: string;
};

export const examplesForWebQueryFormatter: Message[] = [
  {
    role: "user",
    content: `Previous Questions:
- Who is the president of France?

Current Question: What about Mexico?
`,
  },
  {
    role: "assistant",
    content: "President of Mexico",
  },
  {
    role: "user",
    content: `Previous questions:
- When is the next formula 1 grand prix?

Current Question: Where is it being hosted ?`,
  },
  {
    role: "assistant",
    content: "location of next formula 1 grand prix",
  },
  {
    role: "user",
    content:
      "Current Question: What type of printhead does the Epson F2270 DTG printer use?",
  },
  {
    role: "assistant",
    content: "Epson F2270 DTG printer printhead",
  },
  { role: "user", content: "What were the news yesterday ?" },
  {
    role: "assistant",
    content: `news yesterday`,
  },
  { role: "user", content: "What is the current weather in Paris ?" },
  { role: "assistant", content: `weather in Paris today` },
  { role: "user", content: "ihc company" },
  { role: "assistant", content: "uae international holding company" },
];
