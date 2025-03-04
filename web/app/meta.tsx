"use client";
import { usePathname } from "next/navigation";

export const AppleMetaTag = () => {
  const pathname = usePathname();

  return (
    <meta
      name="apple-itunes-app"
      content={`app-id=6738992687, app-argument=aleria://${pathname}`}
    ></meta>
  );
};
