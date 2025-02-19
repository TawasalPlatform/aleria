import { Button } from "@/components/ui/button";
import { ChevronRight } from "lucide-react";
import Link from "next/link";

export const csv_uploaded = ({
  fileName,
  docId,
  chatId,
  subscription,
}: {
  fileName: string;
  docId: string;
  chatId?: string;
  subscription?: string;
}) => {
  const href = chatId ? `/csv/${docId}?chatId=${chatId}` : `/csv/${docId}`;

  return (
    <div className="ring-primary max-w-[665px] rounded-sm px-3 pb-4 pt-1 ring-2">
      <div className="-mr-4 mb-1 flex items-center justify-between gap-2">
        <h3 className="text-2xl font-semibold">
          csv is cool, but aleria table better
        </h3>

        {subscription === "lite" ? (
          <Button asChild variant="ghost-primary" className="text-primary">
            <span>
              upgrade to pro <ChevronRight size={20} />
            </span>
          </Button>
        ) : (
          <Button asChild variant="ghost-primary" className="text-primary">
            <Link href={href}>
              convert into aleria table <ChevronRight size={20} />
            </Link>
          </Button>
        )}
      </div>

      <p className="text-muted-foreground text-balance text-base">
        convert {fileName} into aleria table to be able query it
      </p>
    </div>
  );
};
