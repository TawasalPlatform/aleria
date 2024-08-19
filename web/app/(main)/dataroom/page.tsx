import { Dataroom } from "@/app/(main)/dataroom/dataroom";
import { getMe } from "@/app/actions";
import { client as clickhouse } from "@/lib/clickhouse";
import { getUserDocs } from "@aleria/db";

export default async function DataroomPage() {
  const user = await getMe();
  const docList = await getUserDocs(user.id);

  const chTablesQuery = await clickhouse.query({
    query: `SHOW TABLES`,
  });

  const chTables = (await chTablesQuery.json()).data as { name: string }[];

  const DDLs = await Promise.all(
    chTables.map(async (table) => {
      const schema = await clickhouse.query({
        query: `SHOW CREATE TABLE ${table.name}`,
      });
      return ((await schema.json()).data as any[])[0].statement;
    }),
  );

  return (
    <main className="flex flex-col">
      <div className="flex flex-col px-4 pt-12 md:container md:h-full md:flex-row md:gap-4">
        <div className="h-max basis-2/5">
          <Dataroom docList={docList} userId={user.id} />
        </div>
        <section className="flex flex-col md:h-full md:basis-3/5"></section>
      </div>
    </main>
  );
}
