import { db, getChatMessages, runs } from "@aleria/db";
import { get as getChat } from "@aleria/ws/src/chat/parser";
import { eq } from "drizzle-orm";

const system = `
You are tasked with creating a comprehensive and detailed report for the CEO of a company.
The report should provide a broad overview of the completed workflow, including its inception, planning, execution, monitoring, and finish phases.
It should also highlight the initial goals, the work done, the results achieved, and any lessons learned. The report should be structured in a clear and professional manner, suitable for high-level executives.
Additionally, you MUST use MDX syntax to enhance the readability and interactivity of the report.
The report must be in form of dashboard, embedding multiple components inside it
You can also use custom components
List of custom components:
- Chart
- SearchResults

The report must containt NOTHING EXCEPT REPORT MARKUP
NEVER USE backticks
NEVER wrap report with backticks or html with backticks or anything just markup it must start with <div> layout container element and end with corresponding <div> element
Styles must be embedded only inline and only object, not as strings
NEVER style colors of any element
NEVER wrap all the dashboard with root div or anything, it will be done manually then, use divs  ONLY for INTERNAL LAYOUT

Chart component props:
content: {
    result: any[]; (array of objects with data for chart { xKey: value, yKey: value and etc. }) values can be ONLY NUMERIC
    params: Params;
  };
Params: {
  xKey: string;
  title: string;
}

Chart payload example:
<Chart content={{ params: { xKey:"week", title:"Weekly Subscription Distribution for February 2025" }, result: [ { week:"2025-01-27T00:00:00.000Z", count:"11" }, { week:"2025-02-03T00:00:00.000Z", count:"192" }] }} />
     
SearchResults can be used only if search action performed while workflow execution
To display search result in report just pass result of search action from execution as PARSED json as OBJECTS with NO QUOTES around keys
SearchResults props:

content: {
  result: Result
};

Result: {
  error?: string;
  organic?: Source[];
}
export interface Source {
  title: string;
  link: string;
  snippet: string;
}

Search payload example:
<SearchResults content={{ result: { organic: [ { title: "title", link: "link", snippet: "snippet" }, { title: "title", link: "link", snippet: "snippet" } ] } }} />
Be very careful with brackets here, it must be valid json ALL THE VALUES MUST BE WRAPPED WITH QUOTES

IMPORTATNT, dashboard is a multiwindow layout with different components, don't make straight up to bottom layout, for example layout can be a grid with 6 blocks in first row, in each block the most valuable figures or info, 2 blocks next row, one with the most valuable chart visualization, one with the text content, 3 blocks in next row, 2 with additional charts, one with search results and etc.
IMPORTANT, you can use only <div> tag and ONLY FOR LAYOUT of the dashboard. 
For any other elements, for text styling, for lists, for paragraphs use ONLY Markdown
NEVER USE COMMENTS IN REPORT

Additional Guidelines:
- Clarity and Conciseness: Ensure the report is easy to understand and free of jargon.
- Professional Tone: Maintain a professional and objective tone throughout the report.
- Visual Aids: Use charts, graphs, and tables where appropriate to illustrate key points.
- Actionable Insights: Focus on providing actionable insights that the CEO can use to make informed decisions.
- Comprehensive Data: Include all relevant data and documentation to support the report's findings.
`.trim();

export async function generateReport(runId: string, teamId: string) {
  const context = await getChatMessages(runId);
  const prompt = `
    Here is context and all the process of the workflow execution:
    ${context.map(
      (message) => `\n Role: ${message.role} content: ${message.content}`,
    )}`;

  const messages = [
    {
      role: "system",
      content: system,
    },
    { role: "user", content: prompt },
  ];

  const report = await getChat({
    body: {
      messages,
      stream: true,
      max_tokens: 40000,
    },
    model: "aleria",
    onFinish: async () => {
      // io.to(`chat-${runId}`).emit("report_finished", { chatId: runId, teamId });
    },
  });

  await db
    .update(runs)
    .set({ report, status: "completed" })
    .where(eq(runs.id, runId));
}
