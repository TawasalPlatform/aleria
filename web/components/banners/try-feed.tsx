import { Check } from "lucide-react";
import Link from "next/link";

export default function TryFeedBanner() {
  return (
    <section className="-ml-2 mb-6 hidden rounded-sm border px-3 py-2 md:block">
      <h1 className="mb-2 text-2xl font-semibold">
        <Link href="/feed" className="text-primary">
          Feed
        </Link>{" "}
        is better than just chats
      </h1>
      <div className="grid grid-cols-2 text-xs">
        <ul className="flex flex-col gap-2">
          <p className="text-muted-foreground font-semibold">Feed</p>
          <li className="flex items-center gap-1 align-middle">
            <Check size={14} className="text-primary" /> just chat
          </li>
          <li className="flex items-center gap-1 align-middle">
            <Check size={14} className="text-primary" /> search online
          </li>
          <li className="flex items-center gap-1 align-middle">
            <Check size={14} className="text-primary" /> fluid interface for all
            actions
          </li>
          <li className="flex items-center gap-1 align-middle">
            <Check size={14} className="text-primary" /> generate image & video
          </li>
          <li className="flex items-center gap-1 align-middle">
            <Check size={14} className="text-primary" /> retrieve from data room
          </li>
          <li className="flex items-center gap-1 align-middle">
            <Check size={14} className="text-primary" /> calendar management
          </li>
          <li className="flex items-center gap-1 align-middle">
            <Check size={14} className="text-primary" /> tables viewer and
            editor
          </li>
          <li className="flex items-center gap-1 align-middle">
            <Check size={14} className="text-primary" /> rich and interactive
            charts
          </li>
          <li className="flex items-center gap-1 align-middle">
            <Check size={14} className="text-primary" /> events from all aleria
          </li>
          <li className="flex items-center gap-1 align-middle">
            <Check size={14} className="text-primary" /> unified feed for all
            apps
          </li>
          <li className="flex items-center gap-1 align-middle">
            <Check size={14} className="text-primary" /> learns & cares about
            you
          </li>
        </ul>
        <ul className="flex flex-col gap-2">
          <p className="text-muted-foreground font-semibold">Notes</p>
          <li className="flex items-center gap-1 align-middle">
            <Check size={14} className="text-primary" /> just chat
          </li>
          <li className="flex items-center gap-1 align-middle">
            <Check size={14} className="text-primary" /> search online
          </li>
          <li className="flex items-center gap-1 align-middle">
            <Check size={14} className="text-primary" /> fluid interface only
            for search
          </li>
          <li className="flex items-center gap-1 align-middle">
            <Check size={14} className="text-primary" /> generate image
          </li>
          <li className="flex items-center gap-1 align-middle">
            <Check size={14} className="text-primary" /> pinned notes
          </li>
        </ul>
      </div>
    </section>
  );
}
