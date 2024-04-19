"use server";

export async function uploadDataset(formData: FormData, agentId: string) {
  try {
    const response = await fetch(
      `${process.env.NEXT_PUBLIC_JOBS_API_URL}/ingest/${agentId}`,
      {
        method: "POST",
        body: formData,
        headers: {
          Accept: "application/json",
        },
      },
    );

    const res = await response.json();

    console.log({ res });

    return res;
  } catch (err) {
    console.error(`uploading file: ${err}`);

    throw err;
  }
}
