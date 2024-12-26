import { db, workspaces } from "@aleria/db";
import { generateCompletion } from "@aleria/web/lib/generate-completion";
import { eq } from "drizzle-orm";

function getContentWithoutFunctionCall(content: string) {
  const pattern = /<func[\s\S]*/;
  return content.replace(pattern, "");
}

const getTldrSystemPrompt = (
  summary: string,
) => `Create a summary for the following workspace result: ${summary}

- Summarize the result in 2-3 sentences
- Only focus on the most important and actionable points
- Avoid introductions, explanations, or unnecessary details
- Present the summary as a single paragraph
`;

export async function up() {
  const completedWorkspaces = await db.query.workspaces.findMany({
    where: eq(workspaces.status, "completed"),
  });

  console.log(`found ${completedWorkspaces.length} completed workspaces.`);

  let updatedCount = 0;

  for (const workspace of completedWorkspaces) {
    if (workspace.result) {
      const tldr = await generateCompletion(
        [
          {
            role: "system",
            content: getTldrSystemPrompt(
              getContentWithoutFunctionCall(workspace.result),
            ),
          },
        ],
        0.1,
      );

      await db
        .update(workspaces)
        .set({
          tldr: getContentWithoutFunctionCall(tldr!),
        })
        .where(eq(workspaces.id, workspace.id))
        .returning();

      console.log(`updated workspace ${workspace.name} with TLDR.`);
      updatedCount++;
    } else {
      console.log(
        `workspace with ID: ${workspace.id} has no result to process`,
      );
    }
  }

  console.log(
    `all done captain, ${updatedCount} workspaces from total of ${completedWorkspaces.length} were updated.`,
  );
  process.exit();
}

up().catch((error) => {
  console.error("Migration failed:", error);
  process.exit(1);
});
