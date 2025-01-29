import { getMe } from "@/app/actions";
import { LiteWorkspaceBanner } from "@/components/banners/workspace-lite";
import { getUserSubscription } from "@aleria/db";
import { PropsWithChildren } from "react";

export default async function WorkpacesLayout({ children }: PropsWithChildren) {
  const user = await getMe();
  const sub = await getUserSubscription(user.id);

  if (sub === "lite") {
    return <LiteWorkspaceBanner />;
  }

  return children;
}
