export const generateEmbedding = async (
  content: string | string[],
): Promise<{ data: number[][] }> => {
  try {
    const res = await fetch(
      `${process.env.TOOLS_API_URL!}/api/v1/generate-embedding`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ content }),
      },
    );

    return await res.json();
  } catch (e) {
    console.error("error generating embedding: ", e);
    throw e;
  }
};
