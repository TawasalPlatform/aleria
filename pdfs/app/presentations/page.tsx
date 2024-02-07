import { PresentationsPage } from "@/components/Presentations/PresentationsPage";
import Sidebar from "@/components/Sidebar";
import { createPresentation, getPresentations, getUserData } from "@/app/actions";
import { nanoid } from "ai";

export default async function Presentations() {
  const userData = await getUserData();
  const userEmail = userData?.data?.user?.email || '';
  const presentations = await getPresentations(userEmail) || [];
  const id = nanoid();

  const onSubmit = async () => {
    try {
      await createPresentation(id, 'untitled', userEmail, '')
    } catch (err) {
      console.log(err);
      throw err;
    }
  }

  return (
    <div className="grid grid-cols-[20%_80%]">
      <Sidebar />
      <PresentationsPage presentations={presentations} onSubmit={onSubmit} />
    </div>
  )
}