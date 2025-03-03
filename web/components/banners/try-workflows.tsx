"use client";

import { useTranslations } from "@/i18n/provider";
import { useSettings } from "@/lib/settings-provider";
import { useSocket } from "@/lib/socket/client";
import { cn } from "@/lib/utils";
import { User } from "@aleria/db";
import { Check } from "lucide-react";
import { useTheme } from "next-themes";
import { Button } from "../ui/button";

export function LiteWorkflowBanner({ user }: { user: User }) {
  const t = useTranslations();
  const { theme, systemTheme } = useTheme();
  const { socket } = useSocket();
  const { subscription } = useSettings();

  const isOwner = user?.email === subscription?.email;

  function requestUpgrade() {
    socket?.emit("upgrade_requested", {
      owner: subscription?.email,
      plan: "pro",
      feature: "workspaces",
    });
  }

  const requested = !!subscription?.upgradeRequested;

  return (
    <main className="flex flex-1 flex-col items-center justify-around">
      <div
        className={cn(
          "flex flex-col gap-7 rounded-3xl bg-cover bg-center bg-no-repeat px-20 py-10 sm:px-24 sm:py-12 md:px-28 md:py-14 lg:px-32 lg:py-16",
          (theme === "dark" ||
            (theme === "system" && systemTheme === "dark")) &&
            "bg-[url('/banner-bg.svg')]",
        )}
      >
        <h1 className="mb-2 text-4xl font-semibold">
          <span className="text-primary">{t.workflows}</span>{" "}
          {t.workflowsNotIncluded} <br /> {t.inCurrentPlan}
        </h1>

        <div className="flex flex-col gap-4">
          <h2 className="text-primary text-4xl font-semibold">
            {t.workflows}?
          </h2>

          <ul className="mb-4 flex flex-col gap-2">
            <li className="flex items-center gap-3 align-middle">
              <Check size={20} className="text-primary" />
              {t.automaticCreation}
            </li>
            <li className="flex items-center gap-3 align-middle">
              <Check size={20} className="text-primary" />
              {t.automaticExecution}
            </li>
            <li className="flex items-center gap-3 align-middle">
              <Check size={20} className="text-primary" />
              {t.realtimeCollaboration}
            </li>
            <li className="flex items-center gap-3 align-middle">
              <Check size={20} className="text-primary" />
              {t.strategiesManagement}
            </li>
            <li className="flex items-center gap-3 align-middle">
              <Check size={20} className="text-primary" />
              {t.tablesHandling}
            </li>
          </ul>
          {isOwner ? (
            <Button
              className="mr-auto rounded-full"
              disabled={requested}
              onClick={requestUpgrade}
            >
              {requested ? t.upgradeRequested : t.requestUpgradeFromE}
            </Button>
          ) : (
            <Button
              className="mr-auto rounded-full"
              onClick={requestUpgrade}
              disabled={requested}
            >
              {requested ? t.upgradeRequested : t.requestUpgradeFromOwner}
            </Button>
          )}
        </div>
      </div>
    </main>
  );
}
