const hintsContent = [
  { title: "what is aleria v6", description: "and her capabilities" },
  {
    title: "search online",
    description: "for latest news from uae",
  },
  { title: "retrieve from my docs", description: "info about deal price" },
  {
    title: "list all my employees",
    description: "and filter who have visa expiring",
  },
];

export const Hints = ({ setInput }: { setInput: (input: string) => void }) => {
  return (
    <div className="grid grid-cols-1 gap-2 md:grid-cols-2 xl:grid-cols-4 md:gap-4">
      {hintsContent.map((hint, index) => (
        <button
          key={index}
          className="p-3 md:p-4 text-left border dark:border-muted/50 hover:bg-muted/50 rounded-lg transform transition duration-400 cursor-pointer opacity-0 animate-fadeIn"
          onMouseDown={() => setInput(`${hint.title} ${hint.description}`)}
        >
          <h3>{hint.title}</h3>
          <p className="text-foreground font-light opacity-50 text-sm">
            {hint.description}
          </p>
        </button>
      ))}
    </div>
  );
};
