const hintsContent = [
  { title: "what is aleria v6", description: "and her capabilities" },
  {
    title: "search online",
    description: "for news from uae",
  },
  { title: "retrieve from my docs", description: "info about deal price" },
  {
    title: "list all my employees",
    description: "and filter who have visa expiring",
  },
];

export const Hints = ({ setInput }: { setInput: (input: string) => void }) => {
  return (
    <div className="grid grid-cols-1 gap-2 md:grid-cols-2 md:gap-4 xl:grid-cols-4">
      {hintsContent.map((hint, index) => (
        <button
          key={index}
          className="dark:border-muted/50 hover:bg-muted/50 duration-400 animate-fadeIn transform cursor-pointer rounded-lg border p-3 text-left opacity-0 transition md:p-4"
          onMouseDown={() => setInput(`${hint.title} ${hint.description}`)}
        >
          <h3>{hint.title}</h3>
          <p className="text-foreground truncate text-sm font-light opacity-50">
            {hint.description}
          </p>
        </button>
      ))}
    </div>
  );
};
