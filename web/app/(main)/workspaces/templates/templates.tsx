"use client";

import { getLinks } from "@/components/collab";
import { HeaderTitle } from "@/components/header-title";
import { Button } from "@/components/ui/button";
import { useTranslations } from "@/i18n/provider";
import { copyToClipboard } from "@/lib/utils";
import { Message, Step, Workspace, WorkspaceStrategy } from "@aleria/db";
import { groupBy } from "lodash";
import { Link as LinkIcon, Plus, Star, StarOff, X } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Fragment } from "react";
import { toast } from "sonner";
import { deleteStrategy, pinStrategy } from "../actions";
import { PinnedWorkspaces } from "../pinned-workspaces";

export function Templates({
  templates,
  workspaces,
}: {
  templates: WorkspaceStrategy[];
  workspaces: (Workspace &
    Partial<Message> & { steps: Step[]; isPinned: boolean | null })[];
}) {
  const router = useRouter();
  const t = useTranslations();

  const groupedTemplates = groupBy(
    templates.filter(({ isPinned }) => !isPinned),
    (template) => t.formatDate(template.createdAt ?? "", "EEEE, MMMM d"),
  );

  const pinnedWorkspaces = workspaces.filter(({ isPinned }) => !!isPinned);
  const pinnedTemplates = templates.filter(({ isPinned }) => !!isPinned);

  const handleCreateWorkspace = () => {
    router.push("/workspaces/create");
  };

  return (
    <div className="flex h-[calc(100vh-40px)] flex-col md:container md:gap-2 md:px-4">
      <main className="flex grow flex-col gap-2 overflow-visible md:flex-row md:overflow-auto">
        <div className="bg-background z-0 flex grow flex-col px-4 md:basis-2/3 md:px-0">
          <header className="bg-background fixed top-[40px] z-10 flex flex-row items-center justify-between md:sticky md:top-0">
            <HeaderTitle
              paths={[
                {
                  title: t.workspaces,
                  href: "/workspaces",
                  className: "text-foreground inline-block mr-2 md:mr-0",
                },
                {
                  title: t.templates,
                  href: "/workspaces/templates",
                  className: "inline-block",
                },
              ]}
            />
            <Button
              variant="ghost-primary"
              onClick={handleCreateWorkspace}
              className="gap-1"
            >
              <Plus size={20} />
              {t.addNewWorkspace}
            </Button>
          </header>
          <div className="flex flex-col gap-2 overflow-y-auto pb-10 pt-2 md:pt-0">
            {pinnedTemplates.length > 0 && (
              <>
                <p className="text-muted-foreground mb-1 flex items-center gap-1 align-middle font-semibold text-yellow-500 md:flex md:px-0">
                  <Star size={18} /> {t.pinned}
                </p>
                <div className="mb-6 flex-col gap-px px-4 md:flex md:px-2">
                  {pinnedTemplates.map((template) => (
                    <TemplateItem key={template.id} template={template} />
                  ))}
                </div>
              </>
            )}

            {Object.entries(groupedTemplates).map(([date, templates]) => (
              <Fragment key={date}>
                <p className="text-muted-foreground mb-1 px-4 font-semibold md:flex md:px-0">
                  {date}
                </p>
                <div className="mb-6 flex-col gap-px px-4 md:flex md:px-2">
                  {templates.map((template) => (
                    <TemplateItem key={template.id} template={template} />
                  ))}
                </div>
              </Fragment>
            ))}
          </div>
        </div>

        <div className="bg-muted/50 hidden h-auto w-px md:block" />

        <PinnedWorkspaces workspaces={pinnedWorkspaces} />
      </main>
    </div>
  );
}

function TemplateItem({ template }: { template: WorkspaceStrategy }) {
  const router = useRouter();
  const t = useTranslations();

  return (
    <div className="hover:bg-muted/50 group -mx-2 flex flex-row items-center justify-between rounded-md md:px-2">
      <Link
        href={`/workspaces/create?templateId=${template.id}`}
        className="flex-1"
      >
        <div className="block grow py-1.5">
          <span className="text-sm">{template.name}</span>
        </div>
      </Link>

      <div className="text-muted-foreground/50 flex items-center align-middle group-hover:visible md:invisible">
        <Button
          variant="ghost"
          size="sm"
          className="opacity-0 hover:bg-transparent group-hover:opacity-100"
          onClick={() =>
            router.push(`/workspaces/create?templateId=${template.id}`)
          }
        >
          <Plus size={16} className="mr-2" />
          {t.useTemplate}
        </Button>
        <Button
          variant="ghost"
          size="icon"
          className="hover:text-primary h-6 w-7 rounded-full hover:bg-transparent"
          onClick={async () => {
            if (template.id) {
              const { joinLink } = getLinks(template.id);
              copyToClipboard(joinLink);
              toast.success(t.linkCopied);
            }
          }}
        >
          <LinkIcon size={14} />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          className="h-6 w-7 rounded-full hover:bg-transparent hover:text-yellow-500"
          onClick={async () =>
            await pinStrategy(template.id, !template.isPinned)
          }
        >
          {template.isPinned ? <StarOff size={14} /> : <Star size={14} />}
        </Button>

        <Button
          variant="ghost"
          size="icon"
          className="h-6 w-7 rounded-full hover:bg-transparent hover:text-red-500"
          onClick={async () => await deleteStrategy(template.id)}
        >
          <X size={14} />
        </Button>
      </div>
    </div>
  );
}
