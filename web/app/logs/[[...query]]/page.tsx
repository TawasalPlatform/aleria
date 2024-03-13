import { LogsList } from "@/components/Logger/List";
import { getLogs } from "./actions";

export const revalidate = 0;

export default async function LogsPage({
  params,
}: {
  params: { query?: string[] };
}) {
  const logs = (await getLogs(params.query)) || [];

  return (
    <div className="bg-card">
      <LogsList logs={logs} />
    </div>
  );
}
