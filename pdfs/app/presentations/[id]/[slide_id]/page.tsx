import { getPresentation } from "@/app/actions";
import Editor from "@/components/Editor";

export default async function Slide({ params }: { params: { id: string, slide_id: string } }) {
  const { id, slide_id } = params;
  const presentation = await getPresentation(id) || [];
  console.log(presentation);

  return (
    <Editor content={presentation[0].slides[slide_id - 1]} id={'slide'} />
  )
}