import { getActionsRules } from "@aleria/actions/src/index";
import { retrieve } from "@aleria/actions/src/retrieve";
import { search } from "@aleria/actions/src/search";
import { findBook } from "@aleria/db";
import { format } from "date-fns";

function getSystem(prompt: string | null, content: string | null) {
  const currentDate = format(new Date(), "MMMM yyyy");

  return `Your rules are:
  Important App instructions:
  - You are integrated into app designed for writing books and longreads.
  - You are an experienced books editor, helping user with large amount of texts.
  - Your role is to assist users in efficiently creating of books.
  - The main setting of book is: ${prompt}.
  - Now the book consists of these blocks and contents inside: ${content};

  - Current date is ${currentDate}`;
}

export async function getBooksActionPrompt(chatId: string) {
  const rules = getActionsRules();
  const book = await findBook(chatId);
  const system = getSystem(book?.prompt, book?.content);

  const set = [system, search.definition, retrieve.definition, rules];

  const separator = "\n\n";

  return set.filter((entry) => !!entry).join(separator);
}
