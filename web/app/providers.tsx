"use client";

import { useLocalStorage } from "@/components/connecting";
import CustomDndProvider from "@/components/dnd-provider";
import { OrbProvider } from "@/components/orb";
import { ThemeProvider } from "@/components/theme-provider";
import { Translations, UserLanguage } from "@/i18n";
import { LangProvider } from "@/i18n/provider";
import { ModelProvider } from "@/lib/model-context";
import { UserSettingsProvider } from "@/lib/settings-provider";
import { SocketProvider } from "@/lib/socket/client";
import {
  SessionValidationResult,
  Subscription,
  UserSettings,
} from "@aleria/db";
import { DirectionProvider } from "@radix-ui/react-direction";
import { TriggerProvider } from "@trigger.dev/react";
import { ReactNode } from "react";
import { Toaster } from "sonner";

import { TooltipProvider } from "@/components/ui/tooltip";

export default function Providers({
  children,
  auth,
  settings,
  translations,
  subscription,
}: {
  children: ReactNode;
  translations: Translations;
  auth: SessionValidationResult | null;
  settings: UserSettings | null | undefined;
  subscription?: Subscription | null;
}) {
  const localStorage = useLocalStorage();
  const baseIp = localStorage?.getItem("baseIp");
  const triggerUrl = baseIp
    ? `http://${baseIp}:3030`
    : process.env.NEXT_PUBLIC_TRIGGER_API_URL!;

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
        <TriggerProvider
          publicApiKey={process.env.NEXT_PUBLIC_TRIGGER_PUBLIC_API_KEY!}
          apiUrl={triggerUrl}
        >
          <DirectionProvider dir={settings?.lang == "ar" ? "rtl" : "ltr"}>
            <TooltipProvider>
              <CustomDndProvider>
                <SocketProvider session={auth?.session}>
                  <OrbProvider session={auth?.session}>
                    <ModelProvider savedModel={settings?.model}>
                      <UserSettingsProvider
                        savedSettings={settings}
                        subscription={subscription}
                      >
                        {children}
                      </UserSettingsProvider>
                    </ModelProvider>
                  </OrbProvider>
                </SocketProvider>
                <Toaster />
              </CustomDndProvider>
            </TooltipProvider>
          </DirectionProvider>
        </TriggerProvider>
      </ThemeProvider>
    </LangProvider>
  );
}
