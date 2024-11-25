import { disableDownloadLink } from "@/app/(main)/dataroom/actions";
import { LoaderOrTitle } from "@/app/(main)/fluid/loader-or-title";
import { revalidateDataroomApp } from "@/app/(main)/notes/actions";
import { Button } from "@/components/ui/button";
import logger from "@/lib/logger";
import { useSocketOn } from "@/lib/socket/client";
import { FileArchive } from "lucide-react";
import Link from "next/link";

type Result = {
  url: string;
  fileName: string;
  active: boolean;
  error?: string;
};

export const DownloadFile = ({
  content: { result, userId, id, chatId },
}: {
  content: {
    result: Result;
    userId: string;
    id: string;
    chatId: string | null;
  };
}) => {
  try {
    const isLoading = !result;
    const loadingTitle = `Preparing your file ${result?.fileName}`;
    const resultTitle = `File ${result?.fileName} is ready for download`;

    useSocketOn("file_download", () => {
      if (chatId) {
        revalidateDataroomApp(chatId);
      }
    });

    return (
      <div className="flex max-w-[655px] flex-col gap-1">
        <LoaderOrTitle
          isLoading={isLoading}
          loadingTitle={loadingTitle}
          error={result?.error}
          resultTitle={resultTitle}
        />
        {result?.url && result.active && (
          <Link
            href={result?.url}
            key={result?.url}
            onClick={() => disableDownloadLink(userId, result?.url, id)}
          >
            <Button
              title={result?.fileName}
              variant="outline"
              key={result?.fileName}
            >
              <FileArchive size={20} className="shrink-0" />
              <p className="ml-1 truncate text-sm">
                Download {result?.fileName as string}
              </p>
            </Button>
          </Link>
        )}
        {result?.url && !result.active && <p>The download link has expired</p>}
      </div>
    );
  } catch (e) {
    logger.error("download-file error", { e });

    return null;
  }
};
