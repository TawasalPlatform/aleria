"use client";

import { buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { cn } from "@/lib/utils";

import parse from "csv-simple-parser";

import { UploadIcon } from "lucide-react";
import lz from "lz-string";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

export function Upload() {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const { replace } = useRouter();

  const c = searchParams.get("c");

  return (
    <section className="grid grid-cols-3">
      <div></div>
      <Label
        htmlFor="picture"
        className={cn(
          "flex items-center gap-1",
          buttonVariants({ variant: "secondary" }),
          "hover:text-primary hover:cursor-pointer hover:bg-transparent",
        )}
      >
        <UploadIcon size={18} /> upload list of your people
        <Input
          id="picture"
          type="file"
          className="hidden"
          accept=".csv"
          onChange={(e) => {
            const files = e.target.files;

            if (!files || files?.length < 1) {
              return "No files selected";
            }
            const reader = new FileReader();

            reader.onload = (e) => {
              const content = e.target!.result as string;

              const parsed = parse(content, {
                infer: true,
                delimiter: ";",
              }) as Record<string, string>[];

              const people = parsed.map((user) => ({
                name: user[0],
                role: user[1],
                team: user[2],
                email: user[3],
              }));

              const c = lz.compressToEncodedURIComponent(
                JSON.stringify(people),
              );

              const params = new URLSearchParams(searchParams);
              if (c) {
                params.set("c", c);
              } else {
                params.delete("c");
              }

              replace(`${pathname}?${params.toString()}`);
            };

            reader.readAsText(files![0]);
          }}
        />
      </Label>

      {c && c?.length > 0 && (
        <ToggleGroup type="single">
          <ToggleGroupItem value="semicolon" aria-label="Toggle semicolon">
            ;
          </ToggleGroupItem>
          <ToggleGroupItem value="comma" aria-label="Toggle comma">
            ,
          </ToggleGroupItem>
          <ToggleGroupItem value="bar" aria-label="Toggle bar">
            |
          </ToggleGroupItem>
        </ToggleGroup>
      )}
    </section>
  );
}
