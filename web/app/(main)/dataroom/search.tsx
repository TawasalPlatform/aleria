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
    const params = new URLSearchParams(searchParams);
    if (term) {
      params.set("search", term);
    } else {
      params.delete("search");
    }
    replace(`${pathname}?${params.toString()}`);
  }, 300);

  return (
    <div className="flex items-center border bg-background rounded-2xl border-input px-3  w-full focus-visible:ring-transparent focus-visible:ring-0 focus-visible:ring-offset-0">
      <SearchIcon size={16} className="text-muted-foreground" />
      <Input
        onChange={(e) => {
          debouncedHandleSearch(e.target.value);
        }}
        defaultValue={searchParams.get("search")?.toString()}
        placeholder={placeholder}
        className="border-none text-base rounded-xl focus-visible:ring-0 focus-visible:ring-offset-0"
        {...inputProps}
      />
    </div>
  );
}
