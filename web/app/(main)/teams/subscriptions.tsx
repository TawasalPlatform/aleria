"use client";

import { HeaderTitle } from "@/components/header-title";
import { useTranslations } from "@/i18n/provider";
import { Subscription } from "@aleria/db";
import { formatRelative } from "date-fns";
import { ChevronRight } from "lucide-react";
import Link from "next/link";

export function Subscriptions({
  subscriptions,
}: {
  subscriptions: Subscription[];
}) {
  const t = useTranslations();

  return (
    <section>
      <HeaderTitle
        paths={[
          {
            title: t.subscriptions,
          },
        ]}
        className="mb-2"
      />

      <div className="grid gap-12 md:grid-cols-3">
        {subscriptions?.map((sub) => {
          return (
            <Link
              href={`onboarding/welcome/${sub.id}`}
              key={sub.id}
              className="ring-primary group rounded-sm px-2 py-2 ring"
            >
              <h2 className="group-hover:text-primary mb-2 flex items-center rounded-sm text-xl font-semibold">
                convert&nbsp;<span className="text-primary">{sub.planId}</span>
                &nbsp;subscription to new team <ChevronRight size={20} />
              </h2>

              <footer className="text-sm">
                <p>{sub.quantity} seats</p>
                <p className="text-muted-foreground">
                  created {formatRelative(sub.createdAt, new Date())}
                </p>
              </footer>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
