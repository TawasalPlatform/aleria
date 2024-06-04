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
    <div className="w-full h-screen absolute md:static bg-background md:flex md:flex-col z-40 md:z-0 top-0 bottom-0 right-0 left-0">
      <header className="flex justify-between items-center flex-row px-4 py-1.5 border-b border-border/50 dark:border-border/30 backdrop-blur-md w-full">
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
          <h1 className="text-lg md:text-2xl text-ellipsis overflow-hidden md:overflow-auto max-w-36 md:max-w-max whitespace-nowrap font-bold">
            Dataroom
          </h1>
        </div>
      </header>
      <section className="px-4 py-2 flex gap-3 flex-col">
        <div className="flex items-center justify-between gap-2">
          <Search disabled />
          <Upload />
        </div>
        <div className="px-2">
          <PathBreadcrumb />
        </div>
      </section>
      <main className="grow w-full h-full px-4 py-2 pb-4 overflow-y-auto">
        <FileTable files={objectList} />
      </main>
    </div>
  );
}
