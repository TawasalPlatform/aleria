import { auth } from "@/auth";
import CustomDndProvider from "@/components/dnd-provider";
import { ThemeProvider } from "@/components/theme-provider";
import { ModelProvider } from "@/lib/model-context";
import { SocketProvider } from "@/lib/socket/client";
import { TriggerProvider } from "@trigger.dev/react";
import { SessionProvider } from "next-auth/react";
import { PropsWithChildren } from "react";
import { Toaster } from "sonner";

export default async function Providers({ children }: PropsWithChildren) {
  const session = await auth();

  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="system"
      enableSystem
      disableTransitionOnChange
    >
      <TriggerProvider
        publicApiKey={process.env.NEXT_PUBLIC_TRIGGER_PUBLIC_API_KEY!}
        apiUrl={process.env.NEXT_PUBLIC_TRIGGER_API_URL!}
      >
        <CustomDndProvider>
          <SessionProvider session={session}>
            <SocketProvider session={session}>
              <ModelProvider>{children}</ModelProvider>
            </SocketProvider>
          </SessionProvider>
          <Toaster />
        </CustomDndProvider>
      </TriggerProvider>
    </ThemeProvider>
  );
}
