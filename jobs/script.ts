// import { generateCompletion } from "@aleria/jobs/src/jobs";
// import { generateEmbedding } from "@aleria/jobs/src/lib/embedding";
// import { db, docs } from "@aleria/drizzle";
// import { eq } from "drizzle-orm";

// // const pages = [
// //   "68 page of Arabic 6",
// //   "163 page of Arabic 6",
// //   "275 page of Arabic 8",
// //   "299 page of Arabic 8",
// //   "228 page of Arabic 9",
// //   "69 page of Book 3 - Arabic - E",
// //   "89 page of Book 3 - Arabic - E",
// //   "168 page of Book 3 - Arabic - E",
// //   "175 page of Book 3 - Arabic - E",
// //   "193 page of Book 3 - Arabic - E",
// //   "199 page of Book 3 - Arabic - E",
// //   "214 page of Book 3 - Arabic - E",
// //   "220 page of Book 3 - Arabic - E",
// //   "76 page of Book 7 Arabic",
// //   "197 page of Book 7 Arabic",
// // ];

// const pdfs = [
// //   "Arabic 11.pdf",
//     "Arabic 12.pdf",
// //   "Arabic 2.pdf",
// //   "Arabic 6.pdf",
// //   "Arabic 8.pdf",
// //   "Arabic 9.pdf",
// //   "Arabic book 4.pdf",
// //   "Arabic Book 5.pdf",
// //   "Book 3 - Arabic - E.pdf",
// //   "Book 7 Arabic.pdf",
// ];

// (async () => {
//   for (const pdf of pdfs) {
//     const doc = await db.query.docs.findFirst({
//       where: eq(docs.description, pdf),
//     });

//     const pdfPages = await db.query.docs.findMany({
//       where: eq(docs.parentDocId, doc?.id!),
//     });

//     let content = "";

//     for (const pdfPage of pdfPages) {
//       content += JSON.parse(pdfPage?.rawData || "")?.pageContent || "" + " ";
//     }

//     const messages = [
//       {
//         role: "system",
//         content:
//           "you are a summarizer of raw pdf files data. be extensive and detailed. summarize all pages OUTPUT STRICTLY IN ENGLISH.",
//       },
//       { role: "user", content: content },
//     ];

//     const emb = await generateEmbedding(content);
//     const summary = await generateCompletion(messages);

//     await db
//       .update(docs)
//       .set({ summary, embedding: emb.data })
//       .where(eq(docs.id, doc?.id!));

//     console.log({ emb, summary });
//   }
// })();

// // tb8MUxIZ
// // kOn-I1sZ
// // BaVjWX59
