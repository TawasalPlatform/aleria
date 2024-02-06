import { Slide } from "@/components/Slide/Slide";
import { SlideNavigation } from "@/components/Slide/SlideNavigation";
import { get } from "@/app/actions";

export default async function SliderPage({ params }: { params: { id: number } }) {
  const agent = await get(String(params.id));

  return(
    <div className="flex flex-col gap-5 p-3">
      <Slide id={params.id} title={`slide with id ${params.id}`}/>
      <h3>Other slides:</h3>
      <SlideNavigation messages={agent?.history} />
    </div>
  )
}