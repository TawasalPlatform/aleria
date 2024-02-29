import { ChevronRight, FileIcon, Loader2 } from "lucide-react";
import Link from "next/link";
import _ from "lodash";
import { Button } from "@/components/ui/button";

interface RetrieveDocs {
  result?: any;
}

export const RetrieveDocs = ({ result }: RetrieveDocs) => {
  if (result?.error) {
    return (
      <p className="text-red-700 font-semibold flex items-center">
        <ChevronRight size={20} /> Retrieval tool returned error: {result.error}
      </p>
    );
  }

  if (!result?.file_names) {
    return (
      <p className="flex text-primary items-center align-middle">
        <Loader2 size={20} className="mr-1 animate-spin" /> retrieving files
      </p>
    );
  }

  const fileNames = _.uniq(result?.file_names);

  return (
    <div className="flex flex-col gap-2">
      <p className="text-primary">Info found in files:</p>
      <div className="grid grid-cols-[1fr_1fr_1fr] gap-2">
        {fileNames.map((name, index) => (
          <Button variant="outline" asChild key={index}>
            <Link
              key={index}
              href={`${process.env.NEXT_PUBLIC_API_URL}/data/docs/${name}`}
            >
              <FileIcon size={16} />
              <p className="text-sm ml-1">{name as string}</p>
            </Link>
          </Button>
        ))}
      </div>
    </div>
  );
};
