import { Dataroom } from "@/app/(main)/dataroom/dataroom";
import { getMe } from "@/app/actions";
import { getUserDocs } from "@aleria/db";

export default async function DataroomPage() {
  const user = await getMe();
  const docList = await getUserDocs(user.id);

  return (
    <main className="flex flex-col">
      <div className="flex flex-col px-4 pt-10 md:container md:h-full md:flex-row md:gap-4">
        <div className="max-w-1/3 h-max basis-1/3">
          <Dataroom docList={docList} user={user} />
        </div>
        <section className="flex flex-col text-center md:basis-2/3">
          {/* <h2 className="text-primary mt-1 line-clamp-1 text-xl font-semibold md:text-2xl">
            well, this is dataroom
          </h2> */}
        </section>
      </div>
    </main>
  );
}
