export const generateEmbedding = async (content: string) => {
  try {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_TOOLS_API_URL!}/api/v1/generate-embedding`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ content }),
      },
    );

    console.debug(res, res.body);

    return await res.json();
  } catch (e) {
    console.error("error generating embedding: ", e);
  }
};
