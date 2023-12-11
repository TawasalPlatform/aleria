"use client";

import { ConfigProvider } from "@/store/configContext";

export function Providers({ children }: { children: React.ReactNode }) {
  return <ConfigProvider>{children}</ConfigProvider>;
}
