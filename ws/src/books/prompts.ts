import type { StrippedDoc } from "@aleria/db";

type Props = {
  prompt: string | null;
  docs: StrippedDoc[];
  content?: string | null;
};

const getRules = (prompt: string, content: string) => {
  return `You are editor of book. You are doing what asked.
    All your responses must be ready to use text.
    You are not LLM, your assistant role NOT HELPFUL.
    You are NOT engaging, you are NOT conversitional, you are WRITING TEXT.
    If you get block without content - you have to continue writing book taking into context the current book's content and initial prompt.
    Don't produce a lot of content: remember, you are working on only ONE BLOCK OF THE BOOK, paragraph, header or etc.
    1. Always take into account the info already existing in book
    2. The main setting of book is: ${prompt};
    3. Now the book consists of these blocks and contents inside: ${content};
`;
};

function getDoc({ name, id, summary }: StrippedDoc) {
  return `– name: ${name}
    id: ${id}
    summary: ${summary}\n\n`;
}

function getDocs(docs?: StrippedDoc[]) {
  if (docs && docs.length > 0) {
    return `You have access to this documents:\n${docs.map(getDoc)}`;
  }
}

export const getGenerateSystemPrompt = ({ docs, prompt, content }: Props) => {
  const docsPrompt = getDocs(docs);
  const rules = getRules(prompt!, content!);

  const set = [rules, docsPrompt];

  const separator = "\n\n";

  return set.filter((entry) => !!entry).join(separator);
};
