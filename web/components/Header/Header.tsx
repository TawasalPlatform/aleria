import React from "react";
import Link from "next/link";

const Header = () => {
  return (
    <div className="w-full h-screen flex flex-col border-r py-6 px-4">
      <Link
        href="/"
        className="bg-card rounded-sm py-3 px-4 text-primary/70 mb-4"
      >
        Browse
      </Link>
      <Link
        href="/create"
        className="bg-card rounded-sm py-3 px-4 text-primary/70"
      >
        Create
      </Link>
    </div>
  );
};

export default Header;
