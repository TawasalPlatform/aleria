import { auth } from "@/auth";
import CustomDndProvider from "@/components/dnd-provider";
import { ThemeProvider } from "@/components/theme-provider";
import { ModelProvider } from "@/lib/model-context";
import { SocketProvider } from "@/lib/socket/client";
import { getUserSettings } from "@aleria/db";
import { SessionProvider } from "next-auth/react";
import { PropsWithChildren } from "react";
import { Toaster } from "sonner";

export default async function Providers({ children }: PropsWithChildren) {
  const session = await auth();
  const settings = await getUserSettings(session?.user.id);

  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="system"
      enableSystem
      disableTransitionOnChange
    >
      <CustomDndProvider>
        <SessionProvider session={session}>
          <SocketProvider session={session}>
            <ModelProvider savedModel={settings?.model}>
              {children}
            </ModelProvider>
          </SocketProvider>
        </SessionProvider>
        <Toaster />
      </CustomDndProvider>
    </ThemeProvider>
  );
}
