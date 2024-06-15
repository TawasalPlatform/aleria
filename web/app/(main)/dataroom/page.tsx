import { auth } from "@/auth";

import Search from "@/app/(main)/dataroom/search";

import { PathBreadcrumb } from "@/app/(main)/dataroom/path-breadcrumb";
import { FileTable } from "@/app/(main)/dataroom/table";
import { Upload } from "@/app/(main)/dataroom/upload";

import { listObjects } from "@/app/minio";
import { Button } from "@/components/ui/button";
import "ag-grid-community/styles/ag-grid.css";
import "ag-grid-community/styles/ag-theme-quartz.css";
import { SidebarIcon } from "lucide-react";
import Link from "next/link";

export default async function Dataroom({
  searchParams: { path },
}: {
  searchParams: { path?: string };
}) {
  const user = (await auth())?.user;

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
    <div className="bg-background absolute bottom-0 left-0 right-0 top-0 z-40 h-screen w-full md:static md:z-0 md:flex md:flex-col">
      <header className="border-border/50 dark:border-border/30 flex w-full flex-row items-center justify-between border-b px-4 py-1.5 backdrop-blur-md">
        <div className="flex items-center justify-end gap-2">
          <Button
            asChild
            size="icon"
            variant="ghost"
            className="-ml-2 flex md:hidden"
          >
            <Link href={"/agents"}>
              <SidebarIcon size={20} />
            </Link>
          </Button>
          <h1 className="max-w-36 overflow-hidden text-ellipsis whitespace-nowrap text-lg font-bold md:max-w-max md:overflow-auto md:text-2xl">
            Dataroom
          </h1>
        </div>
      </header>
      <section className="flex flex-col gap-3 px-4 py-2">
        <div className="flex items-center justify-between gap-2">
          <Search />
          <Upload />
        </div>
        <div className="px-2">
          <PathBreadcrumb />
        </div>
      </section>
      <main className="h-full w-full grow overflow-y-auto px-4 py-2 pb-4">
        <FileTable files={objectList} />
      </main>
    </div>
  );
}
