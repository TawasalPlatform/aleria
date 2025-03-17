import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { cn } from "@/lib/utils";
import { ReactNode } from "react";

interface Alert {
  btn: ReactNode;
  title: string;
  desc?: string;
  onAccept: () => void;
  acceptTitle?: string;
  acceptClassName?: string;
}

export const Alert = ({
  btn,
  title,
  desc,
  onAccept,
  acceptTitle = "continue",
  acceptClassName,
}: Alert) => {
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>{btn}</AlertDialogTrigger>
      <AlertDialogContent className="rounded-xl">
        <AlertDialogHeader className="text-center!">
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>{desc}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter className="flex flex-row justify-between gap-2">
          <AlertDialogCancel className="w-1/2">cancel</AlertDialogCancel>
          <AlertDialogAction
            className={cn("w-1/2", acceptClassName)}
            onClick={onAccept}
          >
            {acceptTitle}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};
