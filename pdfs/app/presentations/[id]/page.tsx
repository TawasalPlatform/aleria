import EditPresentation from "@/components/Presentations/EditPresentation";
import { Presentation } from "@/types/common";

const presentation: Presentation = {
  title: 'Presentation 1',
  author: 'Kiryl Kirzha',
  id: '1',
  slides: [
    {
      content: 'Wonderful slide number 1' +
        'Wonderful slide number 1' +
        'Wonderful slide number 1' +
        'Wonderful slide number 1' +
        'Wonderful slide number 1' +
        'Wonderful slide number 1' +
        'Wonderful slide number 1'
    },
    {
      content: 'Wonderful slide number 2'
    },
    {
      content: 'Wonderful slide number 3'
    },
  ]
}

export default async function Presentation({ params }: { params: { id: string } }) {
  // here get presentation from kv
  return(
    <EditPresentation presentation={presentation} />
  )
}