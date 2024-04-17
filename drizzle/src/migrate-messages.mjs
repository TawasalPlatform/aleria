import { format } from "date-fns";
import fs from "fs";
import { nanoid } from "nanoid";

const messages = [];

messages.forEach(({ role, content }, i) => {
  fs.appendFileSync(
    "./web/migrate-messages.sql",
    `INSERT INTO public.messages (id, agent_id, role, content, timestamp) VALUES ('${nanoid()}', 'HzvMyJ8', '${role}', '${content.replaceAll("'", "''")}', '${format(addMinutes(new Date(), i + 1), "yyyy-MM-dd HH:mm:ss.SSSSSS")}'); \n`,
    (err) => {
      if (err) throw err;
      console.log('The "data to append" was appended to file!');
    },
  );
});

function addMinutes(date, minutes) {
  date.setMinutes(date.getMinutes() + minutes);
  return date;
}
