"use client";

import React from "react";
import Link from "next/link";
import { useConfigs } from "@/store/configContext";
import { ChevronRight } from "lucide-react";

const Header = () => {
  const { configs } = useConfigs();

  return (
    <div className="w-full sticky top-0 h-screen flex flex-col border-r py-6 px-4">
      <Link
        href="/create"
        className="rounded-sm py-3 px-4 mb-6 flex justify-between border"
      >
        Create
        <ChevronRight />
      </Link>

      {configs.map(({ name, id }) => (
        <Link
          href={`/chat/${id}`}
          className="rounded-sm py-3 px-4 mb-2 bg-card"
          key={id}
        >
          {name}
        </Link>
      ))}
    </div>
  );
};

export default Header;
