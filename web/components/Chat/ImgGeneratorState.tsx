import { Loader2 } from "lucide-react";

export const ImgGeneratorState = ({ children }: {
  children?: React.ReactNode;
}) => {
  return (
    <div className="flex items-center align-middle gap-1 font-medium">
      <Loader2 className="animate-spin text-primary" />
      <p className="text-green-600 dark:text-primary m-0">{children}</p>
    </div>
  );
};