import { LogsViewer } from "@/app/logs/LogsViewer";
import { getLogs } from "@/app/actions";

export const revalidate = 0;

export default async function LogsPage() {
  const logs = (await getLogs()) || [];

  return (
    <div className="bg-card">
      <LogsViewer logs={logs} />
    </div>
  );
}
