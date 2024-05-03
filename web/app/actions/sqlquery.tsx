import { JsonToTable } from "@/app/actions/custom-table";
import { ChevronRight } from "lucide-react";

export const prompt = `Request to docs in database:
    \`{function_name:"get_with_params",params:{url:'${process.env.NEXT_PUBLIC_URL}/api/sql', query: "sql query"}}\`
`;

export const SqlQuery = ({
  data,
  query,
}: {
  data: any;
  query: string | undefined;
}) => {
  return (
    <div className="flex flex-col gap-3 max-w-[600px]">
      <p className="text-primary mb-1">
        <ChevronRight size={20} className="mr-1" /> Retrieved from database by
        SQL query:
      </p>
      <p className="text-muted mb-2">&quot;{query}&quot;</p>
      <JsonToTable obj={data} />
    </div>
  );
};
