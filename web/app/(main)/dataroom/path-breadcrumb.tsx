"use client";

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbList,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { useRouter, useSearchParams } from "next/navigation";
import React from "react";

export const PathBreadcrumb = () => {
  const searchParams = useSearchParams();
  const params = new URLSearchParams(searchParams);
  const path = params.get("path");
  const pathString = decodeURIComponent(path || "");
  const pathArr = pathString.split("/").filter((str) => str !== "");
  const { replace } = useRouter();

  return (
    <Breadcrumb>
      <BreadcrumbList>
        <BreadcrumbItem
          onClick={() => replace(`dataroom`)}
          className="cursor-pointer"
        >
          Root
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        {pathArr.map((path, index) => (
          <React.Fragment key={index}>
            <BreadcrumbItem
              onClick={() =>
                replace(
                  `dataroom?path=${pathArr.slice(0, index + 1).join("/")}/`,
                )
              }
              className="cursor-pointer"
            >
              {path}
            </BreadcrumbItem>
            <BreadcrumbSeparator />
          </React.Fragment>
        ))}
      </BreadcrumbList>
    </Breadcrumb>
  );
};
