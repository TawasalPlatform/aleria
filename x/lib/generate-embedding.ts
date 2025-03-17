export const generateEmbedding = async (
  prefix: "passage" | "query",
  texts: string[],
): Promise<{ data: number[][] }> => {
  try {
    const content = texts.map((t: string) => `${prefix}: ${t}`);

    const res = await fetch(
      `${process.env.TOOLS_API_URL!}/api/v1/generate-embedding`,
      // `http://87.120.213.210:8888/api/v1/generate-embedding`,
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
