import initApi from "@/api-client";
import { Run } from "@/app/(main)/[team]/runs/[id]/run";
import { getMe } from "@/app/actions";

async function getRun({ id }: { id: string; team: string }) {
  const api = await initApi();

  const res = await api.workflows.runs[":id"].$get({
    param: { id },
  });

  if (res.ok) return await res.json();
  return [];
}

export default async function RunPage({
  params,
}: {
  params: Promise<{ id: string; team: string }>;
}) {
  const { id, team } = await params;
  const user = await getMe();

  const messages = await getRun({
    id: id,
    team,
  });

  return (
    <Run rights="read" runId={id} user={user} initialMessages={messages} />
  );
}
