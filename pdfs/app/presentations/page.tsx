import { PresentationsPage } from "@/components/Presentations/PresentationsPage";
import Sidebar from "@/components/Sidebar";
import { getPresentations, getUserData } from "@/app/actions";

export default async function Presentations() {
  const userData = await getUserData();
  const userEmail = userData?.data?.user?.email || '';
  const presentations = await getPresentations(userEmail) || [];
  console.log('got presentations as: ', presentations)

  return (
    <div className="grid grid-cols-[20%_80%]">
      <Sidebar />
      {/*<PresentationsPage presentations={presentations} userEmail={userEmail} />*/}
    </div>
  )
}