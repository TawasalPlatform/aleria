import { createWorkspace } from "@/app/(main)/workspaces/actions";
import { getMe } from "@/app/actions";
import { AutoTextarea } from "@/components/chat/auto-textarea";
import { SubmitButton } from "@/components/submit-button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { translations } from "@/i18n/settings";
import { db, workspaceStrategies } from "@aleria/db";
import { eq, isNull, or } from "drizzle-orm";
import { ChevronRight } from "lucide-react";

export default async function CreateWorkspace({
  searchParams,
}: {
  searchParams: { templateId?: string };
}) {
  const t = await translations();
  const user = await getMe();
  const availableWorkspaces = await db.query.workspaceStrategies.findMany({
    where: or(
      eq(workspaceStrategies.userId, user.id),
      isNull(workspaceStrategies.userId),
    ),
  });

  return (
    <form
      action={createWorkspace}
      className="flex h-screen flex-col items-center justify-center"
    >
      <section className="px-4 md:container">
        <div className="mx-auto flex w-full flex-col items-center gap-1 align-middle">
          {availableWorkspaces.length > 0 && (
            <Select
              name="strategyId"
              defaultValue={searchParams.templateId || "generic"}
            >
              <SelectTrigger className="text-muted-foreground w-auto max-w-96 gap-1 border-none text-left focus:shadow-none focus:ring-0">
                <SelectValue placeholder={t.withStrategy} />
              </SelectTrigger>
              <SelectContent className="bg-background" align="center">
                <SelectItem
                  value="generic"
                  className="focus:bg-muted/50 focus:text-accent-foreground"
                >
                  {t.withStrategy}
                </SelectItem>
                {availableWorkspaces.map((workspace) => (
                  <SelectItem
                    key={workspace.id}
                    value={workspace.id}
                    className="focus:bg-muted/50 focus:text-accent-foreground"
                  >
                    {workspace.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
          <AutoTextarea
            required
            name="prompt"
            className="text-primary min-h-24 w-full border-none px-0 text-center text-4xl font-semibold focus-visible:ring-transparent md:min-h-[50px]"
            autoFocus
            rows={1}
            rowLimit={20}
            placeholder={t.slogan}
          />
        </div>
        <footer className="sticky bottom-0 left-0 right-0 mt-auto flex flex-col items-center justify-center gap-4 pb-16 pt-4">
          <SubmitButton size="lg" className="rounded-full">
            {t.button} <ChevronRight size={18} />
          </SubmitButton>
        </footer>
      </section>
    </form>
  );
}
