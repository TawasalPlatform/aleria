import { PresentationsPage } from "@/components/Presentations/PresentationsPage";
import Sidebar from "@/components/Sidebar";
import { Presentation } from "@/types/common";

export default async function Presentations() {
  // here get pres from kv
  const presentations: Presentation[] = [
    {
      title: 'Presentation 1',
      author: 'Kiryl Kirzha',
      id: '1',
      slides: [
        {
          content: '1'
        },
        {
          content: '2'
        },
        {
          content: '3'
        },
      ]
    },
    {
      title: 'Presentation 2',
      author: 'Kiryl Kirzha',
      id: '2',
      slides: [
        {
          content: '1'
        },
        {
          content: '2'
        },
        {
          content: '3'
        },
      ]
    },
    {
      title: 'Presentation 3',
      author: 'Kiryl Kirzha',
      id: '3',
      slides: [
        {
          content: '1'
        },
        {
          content: '2'
        },
        {
          content: '3'
        },
      ]
    }
  ]
  return (
    <div className="grid grid-cols-[20%_80%]">
      <Sidebar />
      <PresentationsPage presentations={presentations} />
    </div>
  )
}