"use client";

import React from "react";
import Link from "next/link";
import { useConfigs } from "@/store/configContext";

const Header = () => {
  const { configs } = useConfigs();

  return (
    <div className="w-full h-screen flex flex-col border-r py-6 px-4">
      <Link href="/create" className="bg-card rounded-sm py-3 px-4 mb-2">
        Create
      </Link>

      {configs.map(({ name, id }) => (
        <Link
          href={`/chat/${id}`}
          className="rounded-sm py-3 px-4 mb-2"
          key={id}
        >
          {name}
        </Link>
      ))}
    </div>
  );
};

export default Header;
