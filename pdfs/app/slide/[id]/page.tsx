import { get } from "@/app/actions";
import SliderPage from "@/components/Slide/SlidePage";

export default async function Slide({ params }: { params: { id: string } }) {
  const agent = await get(params.id);

  return(
    <SliderPage agent={agent} />
  )
}