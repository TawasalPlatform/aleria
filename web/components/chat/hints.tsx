const hintsContent = [
  {
    title: "Summarize file",
    description: "Define research paradigm of attached paper..",
  },
  { title: "Search online", description: "Latest news from UAE.." },
  { title: "Generate image", description: "Cute cats playing.." },
  { title: "Your own action", description: "e.g. Trade on Forex via API.." },
];

export const Hints = () => {
  return (
    <div className="grid grid-cols-1 gap-2 md:grid-cols-2 md:gap-4">
      {hintsContent.map((hint, index) => (
        <div
          key={index}
          className="bg-card p-3 md:p-4 border rounded-lg transform transition duration-400 cursor-pointer opacity-0 animate-fadeIn"
        >
          <h3>{hint.title}</h3>
          <p className="text-foreground font-light opacity-50 text-sm">
            {hint.description}
          </p>
        </div>
      ))}
    </div>
  );
};
