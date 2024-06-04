import { LogsTable } from "@/app/(main)/logs/[[...query]]//table";
import { getLogs } from "@/app/(main)/logs/[[...query]]/actions";

export default async function LogsPage({
  params,
}: {
  params: { query?: string[] };
}) {
  const { logs } = (await getLogs(params.query)) || [];

  return (
    <section className="w-full p-4">
      <LogsTable rows={logs} />
    </section>
  );
}
