import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { format } from "date-fns";
import { ChevronLeft, Loader2 } from "lucide-react";
import Link from "next/link";
import LogsQueryInput from "./QueryInput";
import LogsCleanup from "./effects/CleanupListener";
import LogsRealtimeListener from "./effects/RealtimeListener";

export function LogsList(props: { logs: any[] }) {
  return (
    <div className="flex flex-col gap-5 p-10 max-h-[100vh] overflow-hidden">
      <LogsCleanup />
      <div className="flex gap-5 w-1/8 items-center">
        <Button variant="outline">
          <Link href={"/"} className="flex gap-2 items-center">
            <ChevronLeft size={16} />
            Back
          </Link>
        </Button>
        <LogsRealtimeListener />
        CMD+K to clean
      </div>
      <div>
        <LogsQueryInput />
      </div>
      <div className="max-h-[100vh] overflow-scroll">
        {props.logs.length ? (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>timestamp</TableHead>
                <TableHead>domain</TableHead>
                <TableHead>user</TableHead>
                <TableHead>message</TableHead>
                <TableHead>extra</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {props.logs.map((log, index) => (
                <TableRow key={log.id}>
                  <TableCell>{formatDate(log.timestamp)}</TableCell>
                  <TableCell>{log.domain}</TableCell>
                  <TableCell>{log.extra?.user_id}</TableCell>
                  <TableCell>
                    {log.message
                      .split("\n")
                      .map((chunk: string, index: number) => (
                        <div key={index}>{chunk}</div>
                      ))}
                  </TableCell>
                  <TableCell>
                    {log.extra && JSON.stringify(log.extra, null, 2)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        ) : (
          <div className="flex gap-2">
            <Loader2 className="animate-spin" /> Waiting for logs...
          </div>
        )}
      </div>
    </div>
  );
}

const formatDate = (date: string) => {
  const d = new Date(date);
  // if today, show time, else show date
  const today = new Date();
  if (
    d.getDate() === today.getDate() &&
    d.getMonth() === today.getMonth() &&
    d.getFullYear() === today.getFullYear()
  ) {
    return format(d, "HH:mm:ss:SSS");
  }
  return format(d, "yyyy-MM-dd HH:mm:ss");
};
