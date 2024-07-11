import Search from "@/app/(main)/dataroom/search";

import { PathBreadcrumb } from "@/app/(main)/dataroom/path-breadcrumb";
import { FileTable } from "@/app/(main)/dataroom/table";
import { Upload } from "@/app/(main)/dataroom/upload";

import { getMe } from "@/app/actions";
import { listObjects } from "@/app/minio";

export default async function Dataroom({
  searchParams: { path },
}: {
  searchParams: { path?: string; search?: string };
}) {
  const user = await getMe();

  const objectList = await listObjects({
    bucket: "docs",
    prefix: `${user.id}/${path ? path : ""}`,
  });

  // const fileList = compact(objectList.map(({ name }) => name));

  // const docInfo =
  //   fileList.length > 0
  //     ? await db.query.docs.findMany({
  //         where: inArray(docs.filePath, fileList),
  //       })
  //     : [];

  return (
    <div className="flex h-screen flex-col pt-14">
      <header className="container flex flex-col gap-3">
        <div className="flex items-center justify-between gap-2">
          <Search />
          <Upload userId={user.id} />
        </div>
      </header>
      <div className="container py-3">
        <PathBreadcrumb />
      </div>
      <main className="container grow overflow-y-auto">
        <FileTable files={objectList} />
      </main>
    </div>
  );
}
