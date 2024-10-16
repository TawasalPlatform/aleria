"use client";
import { useTranslations } from "@/i18n/provider";
import { Check } from "lucide-react";
import Link from "next/link";

export default function TryFeedBanner() {
  const t = useTranslations();
  return (
    <section className="-ms-2 mb-6 rounded-sm px-3 py-2">
      <h1 className="mb-2 text-2xl font-semibold">
        {t.format(t.notes.tryFeed.title, {
          link: (
            <Link href="/feed" className="text-primary">
              {t.notes.tryFeed.titleLink}
            </Link>
          ),
        })}
      </h1>
      <div className="grid grid-cols-2 text-xs">
        <ul className="flex flex-col gap-2">
          <p className="text-muted-foreground font-semibold">
            {t.notes.tryFeed.feed}
          </p>
          <li className="flex items-center gap-1 align-middle">
            <Check size={14} className="text-primary" />
            {t.notes.tryFeed.justChat}
          </li>
          <li className="flex items-center gap-1 align-middle">
            <Check size={14} className="text-primary" />
            {t.notes.tryFeed.searchOnline}
          </li>
          <li className="flex items-center gap-1 align-middle">
            <Check size={14} className="text-primary" />
            {t.notes.tryFeed.fluidInterfaceForAllActions}
          </li>
          <li className="flex items-center gap-1 align-middle">
            <Check size={14} className="text-primary" />
            {t.notes.tryFeed.generateImageVideo}
          </li>
          <li className="flex items-center gap-1 align-middle">
            <Check size={14} className="text-primary" />
            {t.notes.tryFeed.retrieveFromDataroom}
          </li>
          <li className="flex items-center gap-1 align-middle">
            <Check size={14} className="text-primary" />
            {t.notes.tryFeed.calendarManagement}
          </li>
          <li className="flex items-center gap-1 align-middle">
            <Check size={14} className="text-primary" />
            {t.notes.tryFeed.tablesViewerAndEditor}
          </li>
          <li className="flex items-center gap-1 align-middle">
            <Check size={14} className="text-primary" />
            {t.notes.tryFeed.richAndInteractiveCharts}
          </li>
          <li className="flex items-center gap-1 align-middle">
            <Check size={14} className="text-primary" />
            {t.notes.tryFeed.eventsFromAllAleria}
          </li>
          <li className="flex items-center gap-1 align-middle">
            <Check size={14} className="text-primary" />
            {t.notes.tryFeed.unifiedFeedForAllApps}
          </li>
          <li className="flex items-center gap-1 align-middle">
            <Check size={14} className="text-primary" />
            {t.notes.tryFeed.learnsCaresAboutYou}
          </li>
        </ul>
        <ul className="flex flex-col gap-2">
          <p className="text-muted-foreground font-semibold">
            {t.notes.tryFeed.notes}
          </p>
          <li className="flex items-center gap-1 align-middle">
            <Check size={14} className="text-primary" />
            {t.notes.tryFeed.justChat}
          </li>
          <li className="flex items-center gap-1 align-middle">
            <Check size={14} className="text-primary" />
            {t.notes.tryFeed.searchOnline}
          </li>
          <li className="flex items-center gap-1 align-middle">
            <Check size={14} className="text-primary" />
            {t.notes.tryFeed.fluidInterfaceOnlyForSearch}
          </li>
          <li className="flex items-center gap-1 align-middle">
            <Check size={14} className="text-primary" />
            {t.notes.tryFeed.generateImage}
          </li>
          <li className="flex items-center gap-1 align-middle">
            <Check size={14} className="text-primary" />
            {t.notes.tryFeed.pinnedNotes}
          </li>
        </ul>
      </div>
    </section>
  );
}
