"use client";

import CustomDndProvider from "@/components/dnd-provider";
import { ThemeProvider } from "@/components/theme-provider";
import { Translations, UserLanguage } from "@/i18n";
import { LangProvider } from "@/i18n/provider";
import { ModelProvider } from "@/lib/model-context";
import { SocketProvider } from "@/lib/socket/client";
import { UserSettings } from "@aleria/db";
import { DirectionProvider } from "@radix-ui/react-direction";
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
      </ThemeProvider>
    </LangProvider>
  );
}
