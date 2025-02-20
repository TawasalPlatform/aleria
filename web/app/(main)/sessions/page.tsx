import { api } from "@/api-client";
import { getMe } from "@/app/actions";
import { Button } from "@/components/ui/button";
import { db, sessions } from "@aleria/db";
import {
  SiFirefox,
  SiGooglechrome,
  SiOpera,
  SiSafari,
} from "@icons-pack/react-simple-icons";
import { formatRelative } from "date-fns";
import { eq } from "drizzle-orm";
import { GlobeIcon } from "lucide-react";
import { revalidatePath } from "next/cache";
import { UAParser } from "ua-parser-js";

const browserToIcons = {
  Chrome: SiGooglechrome,
  Chromium: SiGooglechrome,
  Safari: SiSafari,
  "Mobile Safari": SiSafari,
  Firefox: SiFirefox,
  Opera: SiOpera,
};

function isIpV4(ip: string | null) {
  const regex =
    /(([0-1]?[0-9]{1,2}\.)|(2[0-4][0-9]\.)|(25[0-5]\.)){3}(([0-1]?[0-9]{1,2})|(2[0-4][0-9])|(25[0-5]))/;
  return regex.test(ip);
}

export default async function Devices() {
  const user = await getMe();

  const sesions = await db.query.sessions.findMany({
    where: eq(sessions.userId, user.id),
  });

  async function terminate(formData: FormData) {
    "use server";
    const sessionId = formData.get("sessionId") as string;

    const res = await api().auth.terminate[":sessionId"].$delete({
      param: { sessionId },
    });

    if (res.ok) revalidatePath("/sessions");
  }

  return (
    <main className="md:container md:px-4">
      <h1 className="line-clamp-1 text-xl font-semibold md:text-2xl">
        sessions
      </h1>

      <div className="grid gap-4 md:grid-cols-3">
        {sesions.map((session) => {
          const { os, browser } = UAParser(session.userAgent ?? undefined);

          // @ts-ignore fuck this
          const BrowserIcon = browserToIcons[browser.name] || GlobeIcon;

          return (
            <form
              className="bg-background border-border/50 py-4 pr-0"
              key={session.id}
              action={terminate}
            >
              <input type="hidden" value={session.id} name="sessionId" />

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <BrowserIcon />

                  <div className="flex flex-col">
                    <span className="font-medium">
                      {browser?.name || "unknown browser"}{" "}
                      <span className="text-muted-foreground">
                        @ {os.name} {os.version}
                      </span>
                    </span>

                    {isIpV4(session.ipAddress) && (
                      <span className="text-muted-foreground text-sm">
                        {session.ipAddress}
                      </span>
                    )}
                  </div>
                </div>
                <div className="flex flex-col items-end">
                  <span className="text-muted-foreground text-sm">
                    {formatRelative(new Date(session.lastUsed), new Date())}
                  </span>
                  <Button
                    variant="ghost"
                    className="text-destructive hover:bg-background h-auto rounded-full p-0"
                    formAction={terminate}
                  >
                    terminate session
                  </Button>
                  {/* <Alert
                    btn={
                      <Button
                        variant="ghost"
                        size="icon"
                        className="hover:bg-background hover:text-destructive rounded-full"
                      >
                        <X className="h-4 w-4" />
                        <span className="sr-only">Destroy session</span>
                      </Button>
                    }
                    title={`Delete session from ${browser.name} on ${os.name}?`}
                    onAccept={async () => ({})}
                  /> */}
                </div>
              </div>
            </form>
          );
        })}
      </div>
    </main>
  );
}
