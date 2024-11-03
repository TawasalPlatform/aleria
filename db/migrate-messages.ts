//@ts-nocheck
import { eq } from "drizzle-orm";
import { db, messages } from ".";

const roles = [
  // nothing in DB to migrate
  // "rename_file",
  // "move_file",
  // "delete_file",
  // "create_folder",
  // "copy_file",

  // all stuff to migrate
  "retrieve_by_page",
  "retrieve_by_page_summarized",
  "start_recording",
  "load_url",
  "load_url_summarized",
  "search",
  "search_summarized",
  "sql_query",
  "sql_query_summarized",
  "create_workspace",
  "create_workspace_summarized",
  "draft_email",
  "draft_email_summarized",
  "retrieve",
  "retrieve_summarized",
  "get_current_precise_time",
  "get_calendar_events",
  "get_calendar_events_summarized",
  "new_calendar_event",
  "new_calendar_event_summarized",
  "update_calendar_event",
  "update_calendar_event_summarized",
  "list_files",
  "list_files_summarized",
  "generate_chart",
  "generate_chart_summarized",
  "generate_image",
  "generate_image_summarized",
  "generate_video",
  "generate_video_summarized",
  "vision",
  "vision_summarized",
  "workspace_completed",
  "workspace_completed_summarized",
  "wolfram",
  "wolfram_summarized",
];

function transformMessageContent(role, content) {
  const transformers = {
    retrieve_by_page: (data) => {
      if (data.result && data.result.error) {
        return { ...data, error: data.result.error, result: undefined };
      } else if (data.result && data.result.data) {
        return { ...data, result: data.result.data };
      }
    },
    retrieve_by_page_summarized: (data) => {
      if (data.result && data.result.error) {
        return { ...data, error: data.result.error, result: undefined };
      } else if (data.result && data.result.data) {
        return { ...data, result: data.result.data };
      }
    },

    start_recording: (data) => data,

    load_url: (data) => data,
    load_url_summarized: (data) => data,

    search: (data) => data,
    search_summarized: (data) => data,

    sql_query: (data) => {
      if (data.result && data.result.error) {
        return { ...data, error: data.result.error, result: undefined };
      } else if (data.result && data.result.data) {
        return { ...data, result: data.result.data };
      }
      return data;
    },

    sql_query_summarized: (data) => {
      if (data.result && data.result.error) {
        return { ...data, error: data.result.error, result: undefined };
      } else if (data.result && data.result.data) {
        return { ...data, result: data.result.data };
      }
      return data;
    },

    retrieve: (data) => {
      if (data.result && data.result.data) {
        return {
          ...data,
          result: {
            message: `Retrieved ${data.result.data.length} files matching "${data.params.query}"`,
            files: data.result.data,
          },
        };
      } else if (data.result && data.result.error) {
        return { ...data, error: data.result.error, result: undefined };
      }
      return data;
    },

    retrieve_summarized: (data) => {
      if (data.result && data.result.data) {
        return {
          ...data,
          result: {
            message: `Retrieved ${data.result.data.length} files matching "${data.params.query}"`,
            files: data.result.data,
          },
        };
      } else if (data.result && data.result.error) {
        return { ...data, error: data.result.error, result: undefined };
      }
      return data;
    },

    draft_email: (data) => {
      if (data.result && data.result.error) {
        return { ...data, error: data.result.error, result: undefined };
      } else {
        return {
          params: {},
          result: {
            ...data.result,
            toEmail: data.params.to_email,
            fromEmail: data.params.from_email,
            subject: data.params.subject,
            bodyMarkdown: data.params.body_markdown,
          },
          requestId: data.requestId,
        };
      }
    },

    draft_email_summarized: (data) => {
      if (data.result && data.result.error) {
        return { ...data, error: data.result.error, result: undefined };
      } else {
        return {
          params: {},
          result: {
            ...data.result,
            toEmail: data.params.to_email,
            fromEmail: data.params.from_email,
            subject: data.params.subject,
            bodyMarkdown: data.params.body_markdown,
          },
          requestId: data.requestId,
        };
      }
    },

    create_workspace: (data) => {
      if (data.result && data.result.error) {
        return { ...data, error: data.result.error, result: undefined };
      }
      return data;
    },

    create_workspace_summarized: (data) => {
      if (data.result && data.result.error) {
        return { ...data, error: data.result.error, result: undefined };
      }
      return data;
    },

    update_calendar_event: (data) => {
      if (data.result && data.result.message) {
        return data;
      } else if (data.result && data.result.error) {
        return { ...data, error: data.result.error, result: undefined };
      }
      return data;
    },

    update_calendar_event_summarized: (data) => {
      if (data.result && data.result.message) {
        return { ...data, result: data.result.message };
      } else if (data.result && data.result.error) {
        return { ...data, error: data.result.error, result: undefined };
      }
      return data;
    },

    new_calendar_event: (data) => {
      if (data.result && data.result.id) {
        return data;
      } else if (data.result && data.result.error) {
        return { ...data, error: data.result.error, result: undefined };
      } else if (data.result && data.result?.data?.error) {
        return { ...data, error: data.result.data.error, result: undefined };
      }
    },

    new_calendar_event_summarized: (data) => {
      if (data.result && data.result.id) {
        return data;
      } else if (data.result && data.result.error) {
        return { ...data, error: data.result.error, result: undefined };
      } else if (data.result && data.result?.data?.error) {
        return { ...data, error: data.result.data.error, result: undefined };
      }
    },

    get_calendar_events: (data) => {
      if (data.result && Array.isArray(data.result)) {
        return { ...data, result: [...data.result] };
      } else if (data.result && data.result.error) {
        return { ...data, error: data.result.error, result: undefined };
      }
      return data;
    },

    get_calendar_events_summarized: (data) => {
      if (data.result && Array.isArray(data.result)) {
        return { ...data, result: [...data.result] };
      } else if (data.result && data.result.error) {
        return { ...data, error: data.result.error, result: undefined };
      }
      return data;
    },

    get_current_precise_time: (data) => {
      if (data.result && data.result.datetime) {
        return { ...data, params: {}, result: data.result.datetime };
      }
      return data;
    },

    get_current_precise_time_summarized: (data) => {
      if (data.result && data.result.datetime) {
        return { ...data, params: {}, result: data.result.datetime };
      }
      return data;
    },

    list_files: (data) => {
      if (data.result && data.result.error) {
        return { ...data, error: data.result.error, result: undefined };
      } else if (data.result && data.result.data) {
        return { ...data, result: data.result.data };
      }
      return data;
    },

    list_files_summarized: (data) => {
      if (data.result && data.result.error) {
        return { ...data, error: data.result.error, result: undefined };
      } else if (data.result && data.result.data) {
        return { ...data, result: data.result.data };
      }
      return data;
    },

    generate_image: (data) => {
      if (data.result && data.result.error) {
        return { ...data, error: data.result.error, result: undefined };
      } else if (data.result && data.result.imageURL) {
        return { ...data, result: data.result.imageURL };
      }
      return data;
    },

    generate_image_summarized: (data) => {
      if (data.result && data.result.error) {
        return { ...data, error: data.result.error, result: undefined };
      } else if (data.result && data.result.imageURL) {
        return { ...data, result: data.result.imageURL };
      }
      return data;
    },

    generate_chart: (data) => data,
    generate_chart_summarized: (data) => data,

    generate_video: (data) => {
      if (data.result && data.result.error) {
        return { ...data, error: data.result.error, result: undefined };
      } else if (data.result && data.result.videoURL) {
        return { ...data, result: data.result.videoURL };
      }
      return data;
    },

    generate_video_summarized: (data) => {
      if (data.result && data.result.error) {
        return { ...data, error: data.result.error, result: undefined };
      } else if (data.result && data.result.videoURL) {
        return { ...data, result: data.result.videoURL };
      }
      return data;
    },

    vision: (data) => data,
    vision_summarized: (data) => data,

    workspace_completed: (data) => {
      if (!data.result) return data;
      else {
        const {
          content,
          title,
          message,
          elapsedSeconds,
          chatId,
          plan,
          ...rest
        } = data.result;

        return {
          ...data,
          params: {},
          result: {
            message: message || "workspace completed successfully",
            name: title || data.result?.name,
            summary: content || "",
            chatId: data.params?.chatId,
            plan: data.params?.plan,
            elapsedSeconds,
          },
        };
      }
    },

    workspace_completed_summarized: (data) => {
      if (!data.result) return data;
      else {
        const {
          content,
          title,
          message,
          elapsedSeconds,
          chatId,
          plan,
          ...rest
        } = data.result;

        return {
          ...data,
          params: {},
          result: {
            message: message || "workspace completed successfully",
            name: title || data.result?.name,
            summary: content || "",
            chatId: data.params?.chatId,
            plan: data.params?.plan,
            elapsedSeconds,
          },
        };
      }
    },

    wolfram: (data) => {
      if (data.result && data.result.result) {
        data.result = data.result.result;
      }
      return data;
    },

    wolfram_summarized: (data) => {
      if (data.result && data.result.result) {
        data.result = data.result.result;
      }
      return data;
    },
  };

  const transformer = transformers[role];
  if (transformer) {
    return transformer(content);
  }

  const { params, instructions, requestId, ...rest } = content;
  const result = rest?.result?.data || rest?.result || rest;
  const error = rest?.error || rest?.result?.error;

  return {
    ...(params && { params }),
    ...(error && { error }),
    ...(instructions && { instructions }),
    ...(requestId && { requestId }),
    ...(result && { result }),
  };
}

async function migrateMessages() {
  let totalProcessed = 0;
  let totalUpdated = 0;
  let totalErrors = 0;
  let limit = 100;

  console.log("Starting migration...");

  for (const role of roles) {
    console.log(`\nProcessing role: ${role}`);
    let offset = 0;
    let hasMore = true;

    while (hasMore) {
      try {
        const messagesList = await db.query.messages.findMany({
          where: eq(messages.role, role),
          limit,
          offset,
        });

        if (messagesList.length < limit) hasMore = false;

        for (const message of messagesList) {
          totalProcessed++;
          try {
            const content = JSON.parse(message.content);
            const transformedContent = transformMessageContent(role, content);

            // console.log(JSON.stringify(transformedContent))

            await db
              .update(messages)
              .set({ content: JSON.stringify(transformedContent) })
              .where(eq(messages.id, message.id));
            totalUpdated++;
          } catch (error) {
            totalErrors++;
            console.error(`Error processing message ${message.id}:`, error);
            await logError(role, message.id, error);
          }
        }

        offset += limit;
      } catch (error) {
        console.error(`Error fetching messages for role ${role}:`, error);
        break;
      }
    }
  }

  console.log("Migration completed");
  console.log(`Total messages processed: ${totalProcessed}`);
  console.log(`Total messages updated: ${totalUpdated}`);
  console.log(`Total errors encountered: ${totalErrors}`);
}

async function logError(role, messageId, error) {
  const errorLog = {
    timestamp: new Date().toISOString(),
    role,
    messageId,
    error: error.message,
    stack: error.stack,
  };
  console.error("Error Log:", errorLog);
}

migrateMessages().catch((error) => {
  console.error("Migration failed:", error);
  process.exit(1);
});
