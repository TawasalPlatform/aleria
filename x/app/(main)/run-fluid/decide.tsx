import { Split } from "lucide-react";

export const decide = ({ branch }: { branch: string }) => {
  return (
    <div className="bg-muted/70 flex w-max flex-col gap-2 rounded-3xl p-3 px-4">
      <div className="flex items-center gap-2 text-lg font-semibold">
        <Split className="size-5 shrink-0 rotate-90" />
        decide
      </div>
      {branch}
    </div>
  );
};
