import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { queries } from "@aleria/drizzle";

export default async function Doc({
  params,
}: {
  params: { id: string; nodeId: string };
}) {
  const doc = await queries.findDoc(params.nodeId);

  return (
    <div className="w-full h-full flex items-center justify-center">
      <Card>
        <CardHeader>
          <CardTitle>{doc?.description}</CardTitle>
        </CardHeader>
        <CardContent className="font-semibold">{doc?.summary}</CardContent>
        <CardFooter className="text-xs text-muted-foreground">
          {doc?.id}
        </CardFooter>
      </Card>
    </div>
  );
}
