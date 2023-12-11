import React from "react";
import { Button } from "../ui/button";
import Link from "next/link";

const Header = () => {
  return (
    <div className="w-full h-[40px] border-b-[1px]">
      <Button variant="link">
        <Link href="/">Browse</Link>
      </Button>
      <Button variant="link" asChild>
        <Link href="/create">Create</Link>
      </Button>
    </div>
  );
};

export default Header;
