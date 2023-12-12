import { kv } from "@vercel/kv";

import React from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";

async function Header() {
  const links = await kv.lrange<{ name: string; id: string }>("agents", 0, 100);

  console.log(links);

  return (
    <div className="w-full sticky top-0 h-screen flex flex-col border-r py-6 px-4">
      <Link
        href="/create"
        className="rounded-sm py-3 px-4 mb-6 flex justify-between border"
      >
        Create
        <ChevronRight />
      </Link>

      {links.map(({ name, id }) => (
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
}

export default Header;
