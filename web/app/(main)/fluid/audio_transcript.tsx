type AudioChunk = {
  text: string;
  speaker: string;
};

export function audio_transcript({ text, speaker }: AudioChunk) {
  return (
    <div className="bg-muted/50 group flex w-full max-w-[665px] flex-col justify-between gap-1.5 rounded-lg p-3 transition-all">
      <p className="text-muted-foreground text-xs font-medium">{speaker}</p>
      <p className="text-foreground text-sm">{text}</p>
    </div>
  );
}
