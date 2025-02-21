import { PropsWithChildren } from "react";

import { getMe, getWorkflowsList } from "@/app/actions";
import { Header } from "@/components/header";
import { cn } from "@/lib/utils";
import { setDefaultOptions } from "date-fns";
import { enGB } from "date-fns/locale";

setDefaultOptions({ locale: enGB });

// import { Container } from "@/components/orb/drag-container";
// import { DragLayer } from "@/components/orb/drag-layer";

export default async function MainLayout({ children }: PropsWithChildren) {
  const user = await getMe();
  const workflows = await getWorkflowsList();

  return (
    <div
      className={cn(
        "bg-background flex min-h-screen flex-col justify-between px-0 pt-10",
        user.roles.includes("1ihc") && "oneihc",
      )}
    >
      <Header user={user} workflows={workflows} />
      {/* {user.roles.includes("orb") && (
        <>
          <Container />
          <DragLayer />
        </>
      )} */}
      {children}
    </div>
  );
}
