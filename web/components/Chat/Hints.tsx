const hints = [
  { title: 'Summarize file', description: 'Define research paradigm of attached paper..' },
  { title: 'Search online', description: 'Latest news from UAE..' },
  { title: 'Generate image', description: 'Cute cats playing..' },
  { title: 'Your own action', description: 'e.g. Trade on binance via api..' },
];

export const Hints = () => {
  return (
    <div className="grid grid-cols-2 gap-4 p-4">
      {hints.map((hint, index) => (
        <div
          key={index}
          className="bg-card p-4 shadow-md rounded-lg transform transition duration-400 hover:scale-95 cursor-pointer opacity-0 animate-fadeIn"
        >
          <h3 className="text-lg">{hint.title}</h3>
          <p className="text-foreground font-light opacity-50">{hint.description}</p>
        </div>
      ))}
    </div>
  );
};