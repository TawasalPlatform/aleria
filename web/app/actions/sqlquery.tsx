import { JsonToTable } from "@/app/actions/custom-table";
import { ChevronRight } from "lucide-react";

export const prompt = `Request to docs in database:
    \`{function_name:"get_with_params",params:{url:'${process.env.NEXT_PUBLIC_URL}/api/sql', query: "sql query"}}\`
`;

export const SqlQuery = ({
  data,
  query,
}: {
  data: unknown;
  query: string | undefined;
}) => {
  return (
    <div className="flex flex-col gap-3 max-w-[600px]">
      <p className="text-primary mb-1 flex align-middle items-center">
        <ChevronRight size={20} className="mr-.5" /> Retrieved from database by
        SQL query:
      </p>
      <JsonToTable obj={data} />

      <p className="text-muted-foreground text-xs mb-2">&quot;{query}&quot;</p>
    </div>
  );
};
