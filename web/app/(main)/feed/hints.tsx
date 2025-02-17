"use client";

import OneIhc from "@/app/(main)/fluid/oneihc";
import { Button } from "@/components/ui/button";
import { useSocket } from "@/lib/socket/client";
import { UserWithRoles } from "@aleria/db";

const questions = [
  "who are you?",
  "what can be done?",
  "why dataroom?",
  "what is workspaces?",
];

export function Hints({ user }: { user: UserWithRoles }) {
  const { socket } = useSocket();

  if (user.roles.includes("1ihc")) {
    return (
      <section className="max-w-[97vw]">
        <h1 className="leading-12 mb-4 flex basis-1/3 flex-col justify-end px-3 text-4xl font-light">
          Find everything
          <br /> you need within
          <br /> <span className="font-semibold">the IHC universe</span>
        </h1>
        <OneIhc />
      </section>
    );
  }

  function submit(content: string) {
    const payload = {
      feed: true,
      content,
      role: "user",
    };

    socket?.emit("message_send", payload);
  }

  return (
    <section className="m-auto text-center">
      <h2 className="text-primary text-2xl font-semibold">hi, i'm aleria</h2>

      <section className="mt-4 flex gap-2">
        {questions.map((question) => (
          <Button
            key={question}
            variant="outline"
            onClick={() => submit(question)}
            className="hover:text-primary text-muted-foreground/80 rounded-full"
          >
            {question}
          </Button>
        ))}
      </section>
      <Button
        variant="outline"
        size="lg"
        onClick={() => submit("why are you c-level ai?")}
        className="hover:text-primary mt-2 rounded-full"
      >
        why are you c-level ai?
      </Button>
    </section>
  );
}
