"use client";

import { Button } from "@/components/ui/button";
import { Card, CardHeader } from "@/components/ui/card";
import { copyToClipboard } from "@/lib/utils";
import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";

const copy = () => {
  copyToClipboard(window.location.href);

  toast.success("link copied");
};

export default function WorkspaceBanner() {
  return (
    <section className="sticky bottom-4 flex flex-col items-center gap-2">
      <Card className="bg-background w-full max-w-[900px]">
        <CardHeader className="flex flex-col items-center justify-between gap-2 py-3 align-middle md:flex-row md:gap-0">
          <h1 className="text-2xl">
            This was built with <br className="block sm:hidden" />
            <span className="text-primary">Aleria Workspace</span>
          </h1>
          <div className="flex flex-col gap-2 sm:flex-row">
            <Button
              // className="bg-background text-primary border-primary hover:text-primary-foreground w-full border text-base"
              size="lg"
              variant="outline"
              onClick={() => copy()}
              type="button"
            >
              share workspace
            </Button>
            <Button
              // className="bg-background text-primary border-primary hover:text-primary-foreground w-full border text-base"
              size="lg"
              asChild
            >
              <Link href="/">
                try aleria <ChevronRight size={18} />
              </Link>
            </Button>
          </div>
        </CardHeader>
        {/* <CardContent>
    <ul className="text-muted-foreground flex list-inside list-decimal flex-col gap-1 text-base">
      {workspace.steps.map((step) => (
        <li key={step.id}>{step.name}</li>
      ))}
    </ul>
  </CardContent> */}
      </Card>
    </section>
  );
}
