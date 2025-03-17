import initApi from "@/api-client";
import { format } from "date-fns";
import Link from "next/link";

async function getRuns({ team }: { team: string }) {
  const api = await initApi();

  const res = await api.workflows.runs.$get({
    param: { team },
  });

  return await res.json();
}

export default async function RunsPage({
  params,
}: {
  params: Promise<{ team: string }>;
}) {
  const { team } = await params;
  const runs = await getRuns({ team });

  return (
    <main className="min-h-screen px-4 md:container md:px-5">
      <ol className="flex flex-col gap-2">
        {runs.map(({ id, status, name, createdAt }) => (
          <Link key={id} href={`/${team}/runs/${id}`}>
            <li className="bg-muted/50 flex justify-between gap-2 rounded-2xl px-2 py-2">
              <div>
                <p className="font-semibold">{name}</p> {status}
              </div>
              {format(createdAt, "EEEE, MMM d, h:mm a")}
            </li>
          </Link>
        ))}
      </ol>
    </main>
  );
}
