"use server";

export async function getCompletion(
  previousState: { status: string; message: string },
  formData: FormData,
) {
  const content = formData.get("content");

  try {
    const res = await fetch("http://localhost:4445/chat", {
      method: "POST",
      body: JSON.stringify({ content }),
    });
    const resJson = (await res.json()) as { result: string };

    return { status: "success", message: resJson.result };
  } catch (error: any) {
    return { status: "error", message: error.message };
  }
}
