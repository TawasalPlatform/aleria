import { User } from "@/app/onboarding/people/actions";
import { AutoTextarea } from "@/components/chat/auto-textarea";
import { SubmitButton } from "@/components/submit-button";
import { Button } from "@/components/ui/button";
import { groupBy } from "lodash";
import { ChevronLeft, ChevronRight } from "lucide-react";
import lz from "lz-string";
import Link from "next/link";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function PeopleReview(props: {
  searchParams: Promise<{ c: string }>;
}) {
  const searchParams = await props.searchParams;
  const d = lz.decompressFromEncodedURIComponent(searchParams.c);

  if (!d) redirect("/onboarding/people");

  const parsed = JSON.parse(d) as User[];
  const people = parsed;

  const teams = groupBy(people, "team");

  return (
    <form className="mt-4 flex h-full flex-col justify-between md:container">
      <h4 className="text-primary text-center text-xl font-semibold">
        aleria will create your teams and invite people to
      </h4>
      <AutoTextarea
        required
        name="companyName"
        className="mb-12 min-h-24 w-full border-none px-0 text-center text-4xl font-semibold focus-visible:ring-transparent md:min-h-[50px]"
        autoFocus
        rows={1}
        rowLimit={20}
        placeholder="your company name"
      />
      <section className="flex flex-wrap justify-center gap-8">
        {Object.entries(teams).map(([team, users]) => (
          <div className="h-max max-w-64 basis-64" key={team}>
            <h6 className="mb-1.5 ml-3 font-semibold">{team}</h6>
            <div
              className="bg-muted/50 min-h-32 space-y-2 rounded-xl p-3"
              key={team}
            >
              {users.map(({ email, name, role }) => (
                <div className="" key={name + email}>
                  <p>{name}</p>
                  <p className="text-muted-foreground/50 text-xs leading-3">
                    {role}
                  </p>
                </div>
              ))}
            </div>
          </div>
        ))}
      </section>
      <footer className="bg-linear-to-b fixed bottom-0 left-0 right-0 mt-auto flex items-center justify-center gap-2 from-[#f9f9f90f] to-[#f9f9f9] py-10 text-center dark:from-[#04061200] dark:to-[#040612E6]">
        <Button asChild size="lg" variant="ghost" className="rounded-full">
          <Link href={`/onboarding/people?c=${searchParams.c}`}>
            <ChevronLeft size={20} />
          </Link>
        </Button>
        <SubmitButton size="lg" className="rounded-full">
          confirm <ChevronRight size={20} />
        </SubmitButton>
      </footer>
      {/* <Flow initNodes={nodes} initEdges={edges} /> */}
    </form>
  );
}
