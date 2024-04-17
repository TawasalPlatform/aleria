import { LogsList } from "@/app/logs/[[...query]]/List";
import { getLogs } from "@/app/logs/[[...query]]/actions";

export const revalidate = 0;

export default async function LogsPage({
  params,
}: {
  params: { query?: string[] };
}) {
  const {
    logs,
    columns,
    // graph
  } = (await getLogs(params.query)) || [];
  return (
    <LogsList
      // graph={graph}
      logs={logs}
      columns={columns}
    />
  );
}
