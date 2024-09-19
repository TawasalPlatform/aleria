import { getMe } from "@/app/actions";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { accessTokens, db } from "@aleria/db";
import { format, isToday } from "date-fns";
import { eq } from "drizzle-orm";
import { X } from "lucide-react";
import { UAParser } from "ua-parser-js";

export default async function Devices() {
  const user = await getMe();

  const devices = await db.query.accessTokens.findMany({
    where: eq(accessTokens.userId, user.id),
  });

  return (
    <main className="px-4 pt-12 md:container">
      <h1 className="mb-4 text-4xl">Devices</h1>

      <div className="grid gap-4 md:grid-cols-2">
        {devices.map((device) => {
          const { os, browser } = UAParser(device.userAgent);

          return (
            <Card
              className="bg-background border-border/50 py-4 pl-4 pr-0"
              key={device.id}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="flex flex-col">
                    <span className="font-medium">
                      {browser?.name || "Undefined device"} {browser.version}
                    </span>
                    <span className="text-muted-foreground text-sm">
                      {os.name} {os.version}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-muted-foreground text-sm">
                    {format(
                      device.lastUsed,
                      !isToday(device.lastUsed) ? "HH:mm" : "d MMM, HH:mm",
                    )}
                  </span>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="hover:bg-background hover:text-destructive text-muted-foreground/50 rounded-full"
                  >
                    <X size={20} />
                    <span className="sr-only">Destroy session</span>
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
            </Card>
          );
        })}
      </div>
    </main>
  );
}
