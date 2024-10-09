"use server";

export async function getCompletion(
  previousState: { status: string; message: string },
  formData: FormData,
) {
  const content = formData.get("content");

  try {
    const res = await fetch(`${process.env.WS_API_URL}/chat`, {
      method: "POST",
      body: JSON.stringify({ content }),
    });
    const resJson = (await res.json()) as { result: string };

    return { status: "success", message: resJson.result };
  } catch (error: any) {
    console.log(error);
    return { status: "error", message: error.message };
  }
}
