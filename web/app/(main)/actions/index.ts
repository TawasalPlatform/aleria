// export { RenderChart as generate_chart } from "./chart";
export { Email as send_email } from "./email";
export { ImageChunk as generate_image } from "./image";
export { LoadUrl as load_url } from "./load-url";
export { RetrieveDocs as retrieve } from "./retrieve";
export { SearchSource as search } from "./search-source";
export { Grid as sql_query } from "./sql-query/grid";
export { VideoChunk as generate_video } from "./video";
export { WolframAlpha as wolfram } from "./wolfram";

// guideline
// each action have props: { params: Params, result: Result }
