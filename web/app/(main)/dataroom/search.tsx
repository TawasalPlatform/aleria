"use client";

import { Input, inputClassName, InputProps } from "@/components/ui/input";
import { useTranslations } from "@/i18n/provider";
import { cn } from "@/lib/utils";
import { debounce } from "lodash";
import { SearchIcon } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { PropsWithChildren } from "react";

export default function Search({
  placeholder,
  ...inputProps
}: PropsWithChildren<
  {
    placeholder?: string;
  } & InputProps
>) {
  const t = useTranslations();
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const { replace } = useRouter();

  const debouncedHandleSearch = debounce((term: string) => {
    replace(`${pathname}?search=${term}`, { scroll: false });
  }, 300);

  return (
    <div className={cn(inputClassName, "items-center", inputProps.className)}>
      <SearchIcon size={16} className="text-muted-foreground" />
      <Input
        onChange={(e) => {
          debouncedHandleSearch(e.target.value);
        }}
        defaultValue={searchParams.get("search")?.toString()}
        placeholder={placeholder ?? t.dataroom.search}
        className="rounded-xl border-none bg-transparent text-base focus-visible:ring-0 focus-visible:ring-offset-0"
        {...inputProps}
      />
    </div>
  );
}
