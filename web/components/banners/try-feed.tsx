"use client";
import { useTranslations } from "@/i18n/provider";
import { Check } from "lucide-react";
import Link from "next/link";

export function TryFeedBanner() {
  const t = useTranslations();
  return (
    <section className="-ms-2 mb-6 rounded-sm px-3 py-2">
      <h1 className="mb-2 text-2xl font-semibold">
        {t.format(t.tryFeed, {
          link: (
            <Link href="/feed" className="text-primary">
              {t.tryFeedTitle}
            </Link>
          ),
        })}
      </h1>
      <div className="grid grid-cols-2 text-xs">
        <ul className="flex flex-col gap-2">
          <p className="text-muted-foreground font-semibold">{t.feed}</p>
          <li className="flex items-center gap-1 align-middle">
            <Check size={14} className="text-primary" />
            {t.justChat}
          </li>
          <li className="flex items-center gap-1 align-middle">
            <Check size={14} className="text-primary" />
            {t.searchOnline}
          </li>
          <li className="flex items-center gap-1 align-middle">
            <Check size={14} className="text-primary" />
            {t.fluidInterfaceForAllActions}
          </li>
          <li className="flex items-center gap-1 align-middle">
            <Check size={14} className="text-primary" />
            {t.generateImageVideo}
          </li>
          <li className="flex items-center gap-1 align-middle">
            <Check size={14} className="text-primary" />
            {t.retrieveFromDataroom}
          </li>
          <li className="flex items-center gap-1 align-middle">
            <Check size={14} className="text-primary" />
            {t.calendarManagement}
          </li>
          <li className="flex items-center gap-1 align-middle">
            <Check size={14} className="text-primary" />
            {t.tablesViewerAndEditor}
          </li>
          <li className="flex items-center gap-1 align-middle">
            <Check size={14} className="text-primary" />
            {t.richAndInteractiveCharts}
          </li>
          <li className="flex items-center gap-1 align-middle">
            <Check size={14} className="text-primary" />
            {t.eventsFromAllAleria}
          </li>
          <li className="flex items-center gap-1 align-middle">
            <Check size={14} className="text-primary" />
            {t.unifiedFeedForAllApps}
          </li>
          <li className="flex items-center gap-1 align-middle">
            <Check size={14} className="text-primary" />
            {t.learnsCaresAboutYou}
          </li>
        </ul>
        <ul className="flex flex-col gap-2">
          <p className="text-muted-foreground font-semibold">{t.notes}</p>
          <li className="flex items-center gap-1 align-middle">
            <Check size={14} className="text-primary" />
            {t.justChat}
          </li>
          <li className="flex items-center gap-1 align-middle">
            <Check size={14} className="text-primary" />
            {t.searchOnline}
          </li>
          <li className="flex items-center gap-1 align-middle">
            <Check size={14} className="text-primary" />
            {t.fluidInterfaceOnlyForSearch}
          </li>
          <li className="flex items-center gap-1 align-middle">
            <Check size={14} className="text-primary" />
            {t.generateImage}
          </li>
          <li className="flex items-center gap-1 align-middle">
            <Check size={14} className="text-primary" />
            {t.pinnedNotes}
          </li>
        </ul>
      </div>
    </section>
  );
}
