import type { ParsedWikiLink } from '@/src/types';

const WIKI_LINK_REGEX = /\[\[([^\]]+)\]\]/g;

export function parseWikiLinks(content: string): ParsedWikiLink[] {
  const links: ParsedWikiLink[] = [];
  const regex = new RegExp(WIKI_LINK_REGEX.source, 'g');
  let match: RegExpExecArray | null;

  while ((match = regex.exec(content)) !== null) {
    links.push({
      raw: match[0],
      title: match[1].trim(),
      start: match.index,
      end: match.index + match[0].length,
    });
  }

  return links;
}

export function replaceWikiLinksForDisplay(
  content: string,
  titleToId: Map<string, string>
): string {
  return content.replace(new RegExp(WIKI_LINK_REGEX.source, 'g'), (match, title) => {
    const trimmed = title.trim();
    const noteId = titleToId.get(trimmed.toLowerCase());
    if (noteId) {
      return `[${trimmed}](secondbrain://note/${noteId})`;
    }
    return `[${trimmed}](secondbrain://note/new?title=${encodeURIComponent(trimmed)})`;
  });
}
