import { getMe } from "@/app/actions";
import { LiteWorkspaceBanner } from "@/components/banners/try-workspaces";
import { getUserPlan } from "@aleria/db";
import { PropsWithChildren } from "react";

export default async function WorkpacesLayout({ children }: PropsWithChildren) {
  const user = await getMe();
  const sub = await getUserPlan(user.id);

  if (sub === "lite") {
    return <LiteWorkspaceBanner />;
  }

  return children;
}
