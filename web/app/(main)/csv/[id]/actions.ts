import { getMe } from "@/app/actions";

export async function convertCsvToTable(formData: FormData) {
  const user = await getMe();
  const header = Boolean(formData.get("header") as string | null);
  const tableName = formData.get("tableName") as string;
  const docId = formData.get("docId") as string;
  const columns = formData.get("columns") as string;
  const delimiter = formData.get("delimiter") as string;

  const baseUrl = localStorage.getItem("baseIp")
    ? `http://${localStorage.getItem("baseIp")}:4444/transform-csv`
    : `${process.env.NEXT_PUBLIC_JOBS_API_URL}/transform-csv`;

  await fetch(baseUrl!, {
    method: "POST",
    body: JSON.stringify({
      userId: user.id,
      header,
      tableName,
      docId,
      columns,
      delimiter,
    }),
    headers: {
      Accept: "application/json",
    },
  });
}
