import Link from "next/link";

import { getPresentations, getUserData } from "@/app/actions";
import { Badge } from "@/components/ui/badge";
import { SidebarDropdown } from "@/components/Sidebar/SidebarDropdown";
import { SidebarLink } from "@/components/Sidebar/SidebarLink";
import { CreatePresentation } from "@/components/Presentations/CreatePresentation";
import { ScrollArea } from "@/components/ui/scroll-area";

async function Sidebar() {
  const userData = await getUserData();
  const userEmail = userData?.data?.user?.email || '';
  const presentations = await getPresentations(userEmail);

  return (
    <div className="w-full sticky top-0 h-screen flex flex-col py-4 px-4 pt-12">
      <div className="bg-slate-900 absolute top-0 left-0 right-0 -w-full text-white px-4 py-2 mb-4 text-sm">
        monitoring:{" "}
        <a href="/search_pipeline.html" className="text-blue-500">
          evals
        </a>{" "}
        /&nbsp;
        <a href="/keywords.html" className="text-blue-500">
          vectors
        </a>
      </div>
      <div className="flex flex-col gap-2">
        <div className="flex justify-between items-center mb-4">
          <Link
            href="/"
            className="text-xl font-bold flex items-center align-middle"
          >
            Aleria AI
            <Badge variant="destructive" className="text-xs ml-1">
              action-small-v1.2-alpha
            </Badge>
          </Link>
        </div>
      </div>

      <CreatePresentation userEmail={userEmail} />

      <ScrollArea>
        <div className="flex flex-col">
          {presentations &&
            presentations.map((pres, index) => (
              <SidebarLink
                href={`presentations/${pres.id}/1`}
                key={index}
              >
                {pres.title}
              </SidebarLink>
            ))
          }
        </div>
      </ScrollArea>

      <div className="flex grow items-end">
        <SidebarDropdown email={userEmail} />
      </div>
    </div>
  );
}

export default Sidebar;

