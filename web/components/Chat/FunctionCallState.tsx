import { ChevronRight } from "lucide-react";

export const FunctionCallState = ({
  children,
}: {
  children?: React.ReactNode;
}) => {
  return (
    <div className="flex items-center align-middle gap-1 font-medium">
      <ChevronRight size={18} className="text-green-600 dark:text-primary" />
      <p className="text-green-600 dark:text-primary m-0">{children}</p>
    </div>
  );
};
