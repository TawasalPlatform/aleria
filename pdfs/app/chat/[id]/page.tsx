import bg from "@/public/aleria.png";
import { MainPage } from "@/components/MainPage/MainPage";
import { get } from "@/app/actions";

export default async function Chat({ params }: { params: { id: string } }) {
  const agent = await get(params.id);

  return (
    <div className="flex flex-col items-center justify-center h-[100vh]">
      <MainPage agent={agent} />
    </div>
  );
}