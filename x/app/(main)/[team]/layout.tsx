import { getMe } from "@/app/actions";
import { PropsWithChildren } from "react";

export default async function Layout({ children }: PropsWithChildren) {
  const user = await getMe();

  return children;
}
