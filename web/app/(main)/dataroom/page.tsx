import { getMe } from "@/app/actions";
// import { cn } from "@/lib/utils";
import { getUserDocs } from "@aleria/db";
// import { ChevronRight } from "lucide-react";
// import Link from "next/link";
import { Sidebar } from "./sidebar";

export default async function DataroomPage() {
  const user = await getMe();
  const docList = await getUserDocs(user.id);

  return (
    <main className="flex flex-col px-4 pt-10 md:container md:h-full md:flex-row md:gap-4 md:px-4">
      <div className="h-max md:w-1/3">
        <Sidebar docList={docList} user={user} />
      </div>
      {/* <section className="grid w-full grid-cols-1 grid-rows-[repeat(3,_1fr)] flex-col gap-4 pt-14 text-center sm:grid-rows-1 md:w-2/3 md:basis-2/3 md:grid-cols-3 lg:grid-cols-6">
        <Link
          href="#"
          className={cn(
            "flex flex-col rounded-xl text-left",
            "col-span-1 row-span-1 sm:col-span-2 lg:col-span-4",
          )}
        >
          <h3 className="text-primary flex items-center text-left text-xl font-semibold">
            take all data
            <ChevronRight />
          </h3>

          <p className="text-muted-foreground">
            ingest really big data from any source — csv files, databases, cloud
            storage services, bringing all your organization's information
            together
          </p>
        </Link>

        <Link
          href="#"
          className={cn(
            "flex flex-col rounded-xl text-left",
            "col-span-1 row-span-1 sm:col-span-2 lg:col-span-2",
          )}
        >
          <h3 className="text-primary flex items-center text-left text-xl font-semibold">
            automatic insights <ChevronRight />
          </h3>

          <p className="text-muted-foreground">
            executive-level summaries generated automatically, highlighting key
            trends your c-level needs to see
          </p>
        </Link>

        <Link
          href="#"
          className={cn(
            "flex flex-col rounded-xl text-left",
            "col-span-1 row-span-1 sm:col-span-2 lg:col-span-2",
          )}
        >
          <h3 className="text-primary flex items-center text-left text-xl font-semibold">
            collaborative working <ChevronRight />
          </h3>

          <p className="text-muted-foreground">
            your whole team works on datasets simultaneously, with real-time
            updates visible to everyone — not limited to one user
          </p>
        </Link>

        <Link
          href="#"
          className={cn(
            "flex flex-col rounded-xl text-left",
            "col-span-1 row-span-2 sm:col-span-3 lg:col-span-4",
          )}
        >
          <h3 className="text-primary flex items-center text-left text-xl font-semibold">
            operational system
            <ChevronRight />
          </h3>
          <p className="text-muted-foreground">
            advanced operations including sql queries, rich grids, filters,
            grouping, and charting — designed to be whole layer of your
            organisation
          </p>
        </Link>

        <Link
          href="#"
          className={cn(
            "flex flex-col rounded-xl text-left",
            "col-span-4 row-span-1 sm:col-span-4 lg:col-span-3",
          )}
        >
          <h3 className="text-primary flex items-center text-left text-xl font-semibold">
            data validation
            <ChevronRight />
          </h3>
          <p className="text-muted-foreground">
            built-in validation and error checking — to be sure your data is
            perfect and ready for c-level decisions
          </p>
        </Link>
      </section> */}
    </main>
  );
}
