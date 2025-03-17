import UserButtons from "@/app/(main)/teams/user-buttons";
import { cn } from "@/lib/utils";
import { User as UserType } from "@aleria/db";

export async function User({
  email,
  name,
  active,
  role,
  token,
}: UserType & {
  active: boolean;
  role: string;
  manage?: boolean;
  token: string | null;
}) {
  return (
    <div className="bg-muted/50 group flex h-max max-w-96 grow items-center justify-between rounded-xl p-2 px-3 md:-ml-3">
      <div
        className={cn(!active && "text-muted-foreground/40")}
        key={name + email}
      >
        <p>{name || email}</p>
        <p
          className={cn(
            "text-muted-foreground/50 text-xs leading-3",
            !active && "text-muted-foreground/40",
          )}
        >
          {role}
        </p>
      </div>
      <UserButtons token={token} />
    </div>
  );
}
