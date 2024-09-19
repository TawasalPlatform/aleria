import { Dataroom } from "@/app/(main)/dataroom/dataroom";
import { getMe } from "@/app/actions";
import { getUserDocs } from "@aleria/db";

export default async function DataroomPage() {
  const user = await getMe();
  const docList = await getUserDocs(user.id);

  return (
    <main className="flex flex-col">
      <div className="flex flex-col px-4 pt-12 md:container md:h-full md:flex-row md:gap-4">
        <div className="max-w-[33%] h-max basis-1/3">
          <Dataroom docList={docList} userId={user.id} />
        </div>
        <section className="flex flex-col md:h-full md:basis-2/3"></section>
      </div>
    </main>
  );
}
