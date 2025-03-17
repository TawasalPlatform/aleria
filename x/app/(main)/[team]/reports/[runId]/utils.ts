export function closeSingleTags(markup: string) {
  const singleTagRegex = /<([a-zA-Z][a-zA-Z0-9]*)\s[^>]*>/g;

  return markup.replace(singleTagRegex, (match) => {
    const pattern = /<\/[^>]+>|<[^>\s]+/g;
    const tagMatches = [...match.matchAll(pattern)];
    if (tagMatches.length > 1) {
      return match.replace(String(tagMatches[0]), `/> ${tagMatches[1]}`);
    }
    return match;
  });
}

export function removeHtmlComments(markup: string) {
  const commentRegex = /<!--[\s\S]*?-->/g;
  return markup.replace(commentRegex, "");
}
