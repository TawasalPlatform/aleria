import { Button } from "@/components/ui/button";

import Link from "next/link";

export default function Waitlist() {
  return (
    <div className="w-full lg:p-8">
      <div className="mx-auto flex w-full max-w-[350px] flex-col justify-center">
        <h1 className="mb-2 text-center text-2xl font-semibold tracking-tight">
          we added you in waitlist
        </h1>
        <p className="mb-4 text-center">
          expect email with invitation in few days
        </p>
        <Button variant="link" asChild>
          <Link href="/">go back</Link>
        </Button>
      </div>
    </div>
  );
}
