import { cn } from "@/lib/utils";
import { DocWithoutEmbedding } from "@aleria/db/types";
import { groupBy } from "lodash";
import { Mail } from "lucide-react";
import Link from "next/link";
import React from "react";
import { LoaderOrTitle } from "./loader-or-title";

interface Props {
  result: Awaited<DocWithoutEmbedding[]>;
  userId: string;
  chatId: string | null;
}

function groupEmailsByDate(emails: any[]) {
  return groupBy(emails, (email) => {
    return new Date(email?.createdAt ?? "").toLocaleDateString("en-US", {
      month: "long",
      day: "numeric",
      weekday: "short",
    });
  });
}

function parseEmailName(emailString: string): string {
  const match = emailString.match(/^(.*?)</);
  return match && match[1].trim() ? match[1].trim() : "";
}

export const get_emails: React.FC<Props> = ({ result }) => {
  if (!result) {
    return;
  }
  const noEmails = result?.length === 0;
  const groupedEmails = groupEmailsByDate(result);
  const resultTitle = noEmails
    ? "no emails yet. connect your inbox!"
    : "our emails";
  const resultClassName = noEmails && "text-orange-500";

  return (
    <div className="flex w-full max-w-[655px] flex-col gap-1 px-3">
      <ul className="space-y-4">
        <LoaderOrTitle
          loadingTitle="Loading events"
          resultTitle={resultTitle}
          resultIcon={Mail}
          resultClassName={cn("mb-1", resultClassName)}
        />

        {Object.entries(groupedEmails).map(([date, emailsOnDate]) => (
          <li key={date}>
            <p className="text-muted-foreground text-sm font-semibold">
              {date}
            </p>
            <ul className="space-y-1">
              {emailsOnDate.map((email, index: number) => (
                <li
                  key={index}
                  className="flex flex-col gap-2 rounded-lg transition-all"
                >
                  <Link
                    href={`/mail/${email?.emailId}`}
                    className="group flex flex-col items-start justify-between gap-2"
                  >
                    <div className="flex w-full items-center justify-between gap-2">
                      <div className="flex max-w-[520px] items-center items-baseline gap-2">
                        <p className="group-hover:text-primary min-w-fit max-w-full overflow-hidden text-ellipsis whitespace-nowrap">
                          {parseEmailName(email.from)}
                        </p>
                        <p className="text-muted-foreground line-clamp-2 block text-ellipsis whitespace-nowrap text-xs">
                          {email.snippet.slice(0, 80)}
                        </p>
                      </div>

                      {/* <p className="text-muted-foreground flex min-w-fit gap-1 text-xs">
                                                {email.attachments.length > 0 && (
                                                    <Paperclip className="h-4 w-4" />
                                                )}
                                                {formatDistanceToNow(+email.date, {
                                                    addSuffix: true,
                                                })}
                                            </p> */}
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
    </div>
  );
};
