import { getPresentation } from "@/app/actions";
import Editor from "@/components/Editor";

export default async function Slide({
  params,
}: {
  params: { id: string; slide_id: string };
}) {
  const { id, slide_id } = params;
  const presentation = (await getPresentation(id)) || [];

  return <Editor presentation={presentation[0]} id={slide_id} />;
}
