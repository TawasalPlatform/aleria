import { Receipt } from "lucide-react";

interface SearchRelated {
  sources: string[];
}

export const Related = ({ sources }: SearchRelated) => {
  return (
    <div className="flex flex-col gap-3">
      <p className="text-primary flex items-center gap-2">
        <Receipt size={16} />
        Related:
      </p>
      {sources.map((content, index) => (
        <p
          key={content}
          className="w-full rounded-sm px-4 py-2 flex items-center justify-between bg-card text-sm text-muted-foreground border cursor-pointer"
        >
          {index + 1}. {content}
        </p>
      ))}
    </div>
  );
};
