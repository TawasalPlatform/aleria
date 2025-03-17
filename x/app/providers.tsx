"use client";

import CustomDndProvider from "@/components/dnd-provider";
import { ThemeProvider } from "@/components/theme-provider";
import { Translations, UserLanguage } from "@/i18n";
import { LangProvider } from "@/i18n/provider";
import { ModelProvider } from "@/lib/model-context";
import { SocketProvider } from "@/lib/socket/client";
import { SessionValidationResult, UserSettings } from "@aleria/db";
import { DirectionProvider } from "@radix-ui/react-direction";
import { ReactNode } from "react";
import { Toaster } from "sonner";

export default function Providers({
  children,
  auth,
  settings,
  translations,
}: {
  children: ReactNode;
  translations: Translations;
  auth: SessionValidationResult | null;
  settings: UserSettings | null | undefined;
}) {
  return (
    <LangProvider
      translations={translations}
      language={(settings?.lang as UserLanguage) ?? "en"}
    >
      <ThemeProvider
        attribute="class"
        defaultTheme="system"
        enableSystem
        disableTransitionOnChange
      >
        <DirectionProvider dir={settings?.lang == "ar" ? "rtl" : "ltr"}>
          <CustomDndProvider>
            <SocketProvider session={auth?.session}>
              <ModelProvider savedModel={settings?.model}>
                {children}
              </ModelProvider>
            </SocketProvider>
            <Toaster />
          </CustomDndProvider>
        </DirectionProvider>
      </ThemeProvider>
    </LangProvider>
  );
}
