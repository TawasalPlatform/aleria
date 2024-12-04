"use client";

import { useLocalStorage } from "@/components/connecting";
import CustomDndProvider from "@/components/dnd-provider";
import { ThemeProvider } from "@/components/theme-provider";
import { Translations, UserLanguage } from "@/i18n";
import { LangProvider } from "@/i18n/provider";
import { ModelProvider } from "@/lib/model-context";
import { SocketProvider } from "@/lib/socket/client";
import { UserSettings } from "@aleria/db";
import { DirectionProvider } from "@radix-ui/react-direction";
import { TriggerProvider } from "@trigger.dev/react";
import { Session } from "next-auth";
import { SessionProvider } from "next-auth/react";
import { ReactNode } from "react";
import { Toaster } from "sonner";

export default function Providers(props: {
  children: ReactNode;
  translations: Translations;
  session: Session | null;
  settings: UserSettings | null | undefined;
}) {
  const localStorage = useLocalStorage();
  const baseIp = localStorage?.getItem("baseIp");
  const triggerUrl = baseIp
    ? `http://${baseIp}:3030`
    : process.env.NEXT_PUBLIC_TRIGGER_API_URL!;

  return (
    <LangProvider
      translations={props.translations}
      language={(props.settings?.lang as UserLanguage) ?? "en"}
    >
      <ThemeProvider
        attribute="class"
        defaultTheme="system"
        enableSystem
        disableTransitionOnChange
      >
        <TriggerProvider
          publicApiKey={process.env.NEXT_PUBLIC_TRIGGER_PUBLIC_API_KEY!}
          apiUrl={triggerUrl}
        >
          <DirectionProvider dir={props.settings?.lang == "ar" ? "rtl" : "ltr"}>
            <CustomDndProvider>
              <SessionProvider session={props.session}>
                <SocketProvider session={props.session}>
                  <ModelProvider savedModel={props.settings?.model}>
                    {props.children}
                  </ModelProvider>
                </SocketProvider>
              </SessionProvider>
              <Toaster />
            </CustomDndProvider>
          </DirectionProvider>
        </TriggerProvider>
      </ThemeProvider>
    </LangProvider>
  );
}
