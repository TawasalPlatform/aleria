import { Dataroom } from "@/app/(main)/dataroom/dataroom";
import { getMe } from "@/app/actions";
import { getUserDocs } from "@aleria/db";

export default async function DataroomPage() {
  const user = await getMe();
  const docList = await getUserDocs(user.id);

  return (
    <main className="px-4 md:container">
      <Dataroom docList={docList} userId={user.id} />
    </main>
  );
}
