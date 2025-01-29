"use client";

import { Hints } from "@/components/chat/hints";
import { useTranslations } from "@/i18n/provider";
import { useSettings } from "@/lib/settings-provider";
import { StrippedDoc } from "@aleria/db";
import { Upload } from "../upload";

export function Init({
  docList,
  userId,
  basePath,
}: {
  docList: StrippedDoc[];
  userId: string;
  basePath?: string;
}) {
  const t = useTranslations();
  const { settings, storageLimit } = useSettings();
  const isStorageExceeded =
    Number(settings?.storageUsed) >= Number(storageLimit);

  return (
    <>
      {docList.length === 1 && (
        <Hints className="w-2/4">
          <h2 className="mb-2 text-center text-2xl font-semibold">
            {t.startWithSources}
          </h2>
          <div className="flex justify-center">
            {!isStorageExceeded && (
              <Upload userId={userId} basePath={basePath}>
                {t.uploadFiles}
              </Upload>
            )}
          </div>
        </Hints>
      )}
    </>
  );
}
