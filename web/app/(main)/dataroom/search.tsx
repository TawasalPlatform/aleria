"use client";

import { Input, InputProps } from "@/components/ui/input";
import { debounce } from "lodash";
import { SearchIcon } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { PropsWithChildren } from "react";

export default function Search({
  placeholder = "Search",
  ...inputProps
}: PropsWithChildren<
  {
    placeholder?: string;
  } & InputProps
>) {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const { replace } = useRouter();

  const debouncedHandleSearch = debounce((term: string) => {
    replace(`${pathname}?search=${term}`);
  }, 300);

  return (
    <div className="bg-background border-input flex w-full items-center rounded-sm border px-3 focus-visible:ring-0 focus-visible:ring-transparent focus-visible:ring-offset-0">
      <SearchIcon size={16} className="text-muted-foreground" />
      <Input
        onChange={(e) => {
          debouncedHandleSearch(e.target.value);
        }}
        defaultValue={searchParams.get("search")?.toString()}
        placeholder={placeholder}
        className="rounded-xl border-none text-base focus-visible:ring-0 focus-visible:ring-offset-0"
        {...inputProps}
      />
    </div>
  );
}
