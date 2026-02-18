import React, { useEffect, useState } from 'react';
import { StyleSheet } from 'react-native';
import Markdown from 'react-native-markdown-display';
import { useRouter } from 'expo-router';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { replaceWikiLinksForDisplay } from '@/src/utils/wiki-link-parser';
import * as LinksRepo from '@/src/database/links-repository';

interface MarkdownPreviewProps {
  content: string;
  onLinkPress?: (url: string) => boolean;
}

export function MarkdownPreview({ content, onLinkPress }: MarkdownPreviewProps) {
  const colorScheme = useColorScheme() ?? 'light';
  const colors = Colors[colorScheme];
  const router = useRouter();
  const [processedContent, setProcessedContent] = useState(content);

  useEffect(() => {
    let cancelled = false;
    LinksRepo.resolveNoteTitleMap().then(titleMap => {
      if (!cancelled) {
        setProcessedContent(replaceWikiLinksForDisplay(content, titleMap));
      }
    });
    return () => { cancelled = true; };
  }, [content]);

  const handleLinkPress = (url: string) => {
    if (onLinkPress) {
      return onLinkPress(url);
    }
    if (url.startsWith('secondbrain://note/')) {
      const path = url.replace('secondbrain://note/', '');
      if (path.startsWith('new?title=')) {
        const title = decodeURIComponent(path.replace('new?title=', ''));
        router.push({ pathname: '/note/create', params: { prefillTitle: title } });
      } else {
        router.push(`/note/${path}`);
      }
      return false;
    }
    return true;
  };

  const markdownStyles = {
    body: {
      color: colors.text,
      fontSize: 16,
      lineHeight: 24,
    },
    heading1: {
      fontSize: 28,
      fontWeight: 'bold' as const,
      marginVertical: 8,
      color: colors.text,
    },
    heading2: {
      fontSize: 24,
      fontWeight: 'bold' as const,
      marginVertical: 6,
      color: colors.text,
    },
    heading3: {
      fontSize: 20,
      fontWeight: '600' as const,
      marginVertical: 4,
      color: colors.text,
    },
    heading4: {
      fontSize: 18,
      fontWeight: '600' as const,
      marginVertical: 4,
      color: colors.text,
    },
    paragraph: {
      marginVertical: 4,
    },
    code_inline: {
      backgroundColor: colorScheme === 'dark' ? '#2D2D2D' : '#F0F0F0',
      color: colorScheme === 'dark' ? '#E06C75' : '#D63384',
      paddingHorizontal: 6,
      paddingVertical: 2,
      borderRadius: 4,
      fontFamily: 'monospace',
    },
    fence: {
      backgroundColor: colorScheme === 'dark' ? '#2D2D2D' : '#F5F5F5',
      color: colors.text,
      padding: 12,
      borderRadius: 8,
      fontFamily: 'monospace',
      marginVertical: 8,
    },
    code_block: {
      backgroundColor: colorScheme === 'dark' ? '#2D2D2D' : '#F5F5F5',
      color: colors.text,
      padding: 12,
      borderRadius: 8,
      fontFamily: 'monospace',
    },
    link: {
      color: colors.tint,
      textDecorationLine: 'underline' as const,
    },
    blockquote: {
      borderLeftWidth: 3,
      borderLeftColor: colors.tint,
      paddingLeft: 12,
      marginVertical: 8,
      backgroundColor: colorScheme === 'dark' ? '#1A1A2E' : '#F0F7FF',
      borderRadius: 4,
      paddingVertical: 4,
    },
    list_item: {
      marginVertical: 2,
    },
    bullet_list: {
      marginVertical: 4,
    },
    ordered_list: {
      marginVertical: 4,
    },
    hr: {
      backgroundColor: colors.cardBorder,
      height: 1,
      marginVertical: 16,
    },
    strong: {
      fontWeight: 'bold' as const,
    },
    em: {
      fontStyle: 'italic' as const,
    },
    s: {
      textDecorationLine: 'line-through' as const,
    },
    table: {
      borderWidth: 1,
      borderColor: colors.cardBorder,
      borderRadius: 4,
    },
    th: {
      backgroundColor: colorScheme === 'dark' ? '#2D2D2D' : '#F5F5F5',
      padding: 8,
      borderBottomWidth: 1,
      borderColor: colors.cardBorder,
    },
    td: {
      padding: 8,
      borderBottomWidth: 1,
      borderColor: colors.cardBorder,
    },
    image: {
      borderRadius: 8,
      marginVertical: 8,
    },
  };

  return (
    <Markdown
      style={markdownStyles}
      onLinkPress={handleLinkPress}
    >
      {processedContent || '*No content*'}
    </Markdown>
  );
}
