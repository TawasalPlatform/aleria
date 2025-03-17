export const actionsDef = {
  completion: {
    definition: "completion",
    schema: { prompt: "prompt" },
  },

  draft_email: {
    definition:
      '– Draft email requests in markdown. Dont use if email not provided. You cannot send emails, user will accept sending email manually:\n  {"name":"draft_email","params":{"to_email":"recipient address","from_email":"sender address","subject":"subject","body_markdown":"content in markdown"}}',
    schema: {
      to_email: "recipient address",
      from_email: "sender address",
      subject: "subject",
      body_markdown: "content in markdown",
    },
    shots: [
      {
        role: "user",
        content: "draft an email with this info for support@aleria.cloud",
      },
      {
        role: "assistant",
        content:
          '<functioncall>{"name":"form_email","params":{"to_email":"support@aleria.cloud","subject":"LLM updates","body_markdown":"# Latest LLM updates\\n\\n* [aleria](https://aleria.com) released v7 version\\n* [New paper](https://arxiv.org/abs/2301.13142) on arXiv discovering self-compressing neural networks"}}</functioncall>',
      },
    ],
  },

  generate_image: {
    definition:
      '– Image generation. Don\'t use if not explicitly asked:\n  {"name":"generate_image","params":{"prompt":"prompt"}}',
    schema: { prompt: "prompt" },
  },

  get_calendar_events: {
    definition:
      '– list all events in my calendar:\n  {"name":"get_calendar_events","params":{}}',
    schema: {},
  },

  get_current_precise_time: {
    schema: {},
    definition:
      '– get current precise time with timezone. use separately from other actions. never use with multiple function calls at once.:\n  {"name":"get_current_precise_time"}',
  },

  list_files: {
    definition:
      '– Use this function to list all files of user:\n  {"name":"list_files","params":{}}',
    schema: {},
  },

  load_url: {
    definition:
      '– Load page content by url:\n  {"name":"load_url","params":{"url":"full url"}}',
    schema: { url: "full url" },
  },

  retrieve_by_pages: {
    definition:
      '– Use this function if user asks you retrieve exact pages:\n  {"name":"retrieve_by_pages","params":{"docId":"string (remember: it is doc id, not doc name)","docName":"string (you can pass either doc exact id or doc name)","pageNumbers":"string, x-y (can be one page or multiple by x-y format. if you want one page, specify as x-x)"}}',
    schema: {
      docId: "string (remember: it is doc id, not doc name)",
      docName: "string (you can pass either doc exact id or doc name)",
      pageNumbers:
        "string, x-y (can be one page or multiple by x-y format. if you want one page, specify as x-x)",
    },
    shots: [
      {
        role: "system",
        content:
          "– you have document Towards a uniqueness theorem for static black holes in Kaluza-Klein theory with small circle size with docId rE4Bfmt7a",
      },
      {
        role: "user",
        content:
          "retrieve from my document about kaluza klein theory pages 2-40",
      },
      {
        role: "assistant",
        content:
          '<functioncall>{"name":"retrieve_by_pages","params":{"docId":"rE4Bfmt7a","pageNumbers":"2-40"}}</functioncall>',
      },
    ],
  },

  retrieve: {
    definition:
      '– Use this function if user asks anything about contents in files or documents, this is function of search in them:\n  {"name":"retrieve","params":{"query":"(required) query, just plain query for search","fileName":"(optional) name of file if you want to narrow search into"}}',
    schema: {
      query: "(required) query, just plain query for search",
      fileName: "(optional) name of file if you want to narrow search into",
    },
    shots: [
      { role: "user", content: "do we have anything related in files?" },
      {
        role: "assistant",
        content:
          '<functioncall>{"name":"retrieve","params":{"query":"recent LLM updates"}}</functioncall>',
      },
    ],
  },

  search: {
    definition:
      '– Online search. Use it when you need to retrieve data from internet.:\n  {"name":"search","params":{"query":"query"}}',
    schema: { query: "query" },
    shots: [
      {
        role: "user",
        content: "search online about recent arxiv papers on thermodynamic",
      },
      {
        role: "assistant",
        content:
          '<functioncall>{"name":"search","params":{"query":"updates on arxiv \'thermodynamic\'"}}</functioncall>',
      },
    ],
  },

  send_email: {
    definition:
      '– send an email:\n  {"name":"send_email","params":{"to_email":"recipient address","from_email":"sender address","subject":"subject","body_markdown":"content in markdown","chatId":"chat id"}}',
    schema: {
      to_email: "recipient address",
      from_email: "sender address",
      subject: "subject",
      body_markdown: "content in markdown",
      chatId: "chat id",
    },
  },

  // sql_query: {
  //   definition:
  //     '– Use this action when you have sql table. If user asks something relative dates, you must reason based on current date: 24 February 2025. If not asked about dates – don\'t use it. The query must be in clickhouse acceptable format:\n  {"name":"sql_query","params":{"connectionId":"id of database connection","query":"your sql query"}}',
  //   schema: {
  //     connectionId: "id of database connection",
  //     query: "your sql query",
  //   },
  // },

  vision: {
    definition:
      '– Vision capabilites, When you encounter user_attachments role call this function with images array, up to 5 images, alternatively if some url contains image also call this function:\n  {"name":"vision","params":{"query":"query","images":["image_url"]}}',
    schema: { query: "query", images: ["image_url"] },
  },

  wolfram: {
    definition:
      '– For any and every math, science or chemistry questions. Use when you encounter any numbers or equations:\n  {"name":"wolfram","params":{"query":"query"}}',
    schema: { query: "query" },
  },
} as const;

export const triggersDef = {
  trigger_webhook: {
    definition: "trigger from webhook",
    schema: { any: "can be any json" },
  },

  trigger_cron: {
    definition: "trigger on schedule like cron",
    schema: { prompt: "describe scheduling in natural language" },
  },

  trigger_outlook: {
    definition: "trigger from outlook mail",
    schema: {},
  },
} as const;
