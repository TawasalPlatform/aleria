import { format } from "date-fns";

import { prompt as chart } from "@/app/actions/chart/prompt";
import { prompt as email } from "@/app/actions/email";
import { prompt as image } from "@/app/actions/image";
import { prompt as search } from "@/app/actions/search-source";
import { prompt as video } from "@/app/actions/video";
import { prompt as wolfram } from "@/app/actions/wolfram";

const currentDate = format(new Date(), "MMMM yyyy");

export const prompt = `Access API tools at ${process.env.NEXT_PUBLIC_API_URL}. Use get_with_params() or post_with_params() as needed.

${wolfram}
${email}
${image}
${search}
${video}
${chart}

Current date is ${currentDate}.
`;

console.log(prompt);
