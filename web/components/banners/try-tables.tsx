"use client";

import { useTranslations } from "@/i18n/provider";
import { cn } from "@/lib/utils";
import { Check } from "lucide-react";
import { useTheme } from "next-themes";
import { Button } from "../ui/button";

export function LiteTablesBanner() {
  const t = useTranslations();
  const { theme, systemTheme } = useTheme();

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
          <span className="text-primary">{t.aleriaTables}</span>{" "}
          {t.workspacesNotIncluded} <br /> {t.inCurrentPlan}
        </h1>
        <div className="flex flex-col gap-4">
          <p className="text-primary text-4xl font-semibold">
            {t.aleriaTables}?
          </p>
          <ul className="flex flex-col gap-2">
            <li className="flex items-center gap-3 align-middle">
              <Check size={20} className="text-primary" />
              {t.oneTouchParsing}
            </li>
            <li className="flex items-center gap-3 align-middle">
              <Check size={20} className="text-primary" />
              {t.sqlQueries}
            </li>
            <li className="flex items-center gap-3 align-middle">
              <Check size={20} className="text-primary" />
              {t.dataVisualization}
            </li>
            <li className="flex items-center gap-3 align-middle">
              <Check size={20} className="text-primary" />
              {t.seamlessIntegration}
            </li>
            <li className="flex items-center gap-3 align-middle">
              <Check size={20} className="text-primary" />
              {t.realtimeCollaboration}
            </li>
          </ul>
          <Button className="mr-auto mt-4 h-9 rounded-3xl py-1">
            {t.upgradeToPro}
          </Button>
        </div>
      </div>
    </main>
  );
}
