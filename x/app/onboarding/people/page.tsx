import { add, submit, User } from "@/app/onboarding/people/actions";
import { DeleteButton } from "@/app/onboarding/people/delete-button";
import { SubmitButton } from "@/components/submit-button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Check, ChevronRight } from "lucide-react";
import lz from "lz-string";
import { Upload } from "./upload";

export default async function Onboarding(props: {
  searchParams: Promise<{ c?: string }>;
}) {
  const searchParams = await props.searchParams;
  const d = searchParams.c
    ? lz.decompressFromEncodedURIComponent(searchParams.c)
    : "[]";

  const people = JSON.parse(d) as User[];

  return (
    <main className="mt-4 flex h-full flex-col justify-between md:container">
      <div className="mb-5 text-center">
        <Upload />
      </div>

      <form>
        <Table className="mx-auto mb-10 w-3/4">
          <TableHeader>
            <TableRow>
              <TableHead className="text-foreground w-10 px-3 text-right">
                #
              </TableHead>

              <TableHead className="text-foreground px-3">name</TableHead>
              <TableHead className="text-foreground px-3">role</TableHead>
              <TableHead className="text-foreground px-3">team</TableHead>
              <TableHead className="text-foreground px-3 text-right">
                email
              </TableHead>
              <TableHead className="text-foreground w-10 px-3 text-right"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {people.map(({ email, name, role, team }, index) => (
              <TableRow className="group" key={index}>
                <TableCell className="px-3 py-0 text-right">
                  {index + 1}.
                </TableCell>

                <TableCell className="px-0 py-0 font-medium">
                  <Input
                    required
                    type="text"
                    name={`name[]`}
                    className="border-0 bg-transparent py-6 ring-inset"
                    defaultValue={name}
                  />
                </TableCell>
                <TableCell className="px-0 py-0">
                  <Input
                    required
                    type="text"
                    name={`role[]`}
                    className="border-0 bg-transparent py-6 ring-inset"
                    defaultValue={role}
                  />
                </TableCell>
                <TableCell className="px-0 py-0">
                  <Input
                    required
                    type="text"
                    name={`team[]`}
                    className="border-0 bg-transparent py-6 ring-inset"
                    defaultValue={team}
                  />
                </TableCell>
                <TableCell className="px-0 py-0 font-medium">
                  <Input
                    required
                    type="email"
                    name={`email[]`}
                    className="border-0 bg-transparent py-6 text-right ring-inset"
                    defaultValue={email}
                  />
                </TableCell>
                <TableCell>
                  <div className="invisible group-hover:visible">
                    <DeleteButton index={index} />
                  </div>
                </TableCell>
              </TableRow>
            ))}
            <TableRow className="group">
              <TableCell className="px-3 py-0 text-right">
                {people.length + 1}.
              </TableCell>

              <TableCell className="px-0 py-0 font-medium">
                <Input
                  type="text"
                  name={`name[]`}
                  className="border-0 bg-transparent py-6 ring-inset"
                  placeholder="name"
                  autoFocus
                />
              </TableCell>
              <TableCell className="px-0 py-0">
                <Input
                  type="text"
                  name={`role[]`}
                  className="border-0 bg-transparent py-6 ring-inset"
                  placeholder="role"
                />
              </TableCell>
              <TableCell className="px-0 py-0">
                <Input
                  type="text"
                  name={`team[]`}
                  className="border-0 bg-transparent py-6 ring-inset"
                  placeholder="team"
                />
              </TableCell>
              <TableCell className="px-0 py-0 font-medium">
                <Input
                  type="email"
                  name={`email[]`}
                  className="border-0 bg-transparent py-6 text-right ring-inset"
                  placeholder="email"
                />
              </TableCell>
              <TableCell>
                <div className="invisible group-hover:visible">
                  <SubmitButton formAction={add} size="icon" variant="ghost">
                    <Check size={16} />
                  </SubmitButton>
                </div>
              </TableCell>
            </TableRow>
          </TableBody>
        </Table>

        {searchParams.c && (
          <footer className="bg-linear-to-b fixed bottom-0 left-0 right-0 mt-auto flex items-center justify-center gap-2 from-[#f9f9f90f] to-[#f9f9f9] py-10 text-center dark:from-[#04061200] dark:to-[#040612E6]">
            <SubmitButton
              formAction={submit.bind(null, searchParams.c)}
              size="lg"
              className="rounded-full"
            >
              review <ChevronRight size={20} />
            </SubmitButton>
          </footer>
        )}
      </form>
    </main>
  );
}
