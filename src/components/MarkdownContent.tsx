import { Fragment, type ReactNode } from 'react';

interface MarkdownContentProps {
  content: string;
  compact?: boolean;
  className?: string;
}

type Block =
  | { type: 'heading'; level: number; text: string }
  | { type: 'ul'; items: { text: string; nested: boolean }[] }
  | { type: 'ol'; items: { text: string; nested: boolean }[] }
  | { type: 'paragraph'; text: string };

const INLINE_TOKEN_SOURCE = '(`[^`]+`|\\*\\*[^*]+\\*\\*|\\*[^*\\n]+\\*|\\[[^\\]]+\\]\\(https?:\\/\\/[^)\\s]+\\))';

function renderInline(text: string, depth = 0): ReactNode[] {
  if (depth > 4 || !text) {
    return [text];
  }

  // Create a per-invocation RegExp so recursive calls never reset outer lastIndex state.
  const regex = new RegExp(INLINE_TOKEN_SOURCE, 'g');
  const nodes: ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(text.slice(lastIndex, match.index));
    }

    const token = match[0];
    const key = `${match.index}-${token.length}`;

    if (token.startsWith('`') && token.endsWith('`')) {
      nodes.push(
        <code
          key={key}
          className="rounded-md border border-[var(--border-edge)] bg-[var(--bg-subtle)] px-1.5 py-0.5 font-mono text-[0.85em] text-cyan-800 dark:text-cyan-300"
        >
          {token.slice(1, -1)}
        </code>
      );
    } else if (token.startsWith('**') && token.endsWith('**')) {
      nodes.push(
        <strong key={key} className="font-semibold text-[var(--text-primary)]">
          {renderInline(token.slice(2, -2), depth + 1)}
        </strong>
      );
    } else if (token.startsWith('*') && token.endsWith('*')) {
      nodes.push(
        <em key={key} className="italic">
          {renderInline(token.slice(1, -1), depth + 1)}
        </em>
      );
    } else if (token.startsWith('[')) {
      const sep = token.indexOf('](');
      const label = token.slice(1, sep);
      const href = token.slice(sep + 2, -1);
      nodes.push(
        <a
          key={key}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          onClick={(e) => e.stopPropagation()}
          className="font-medium text-cyan-700 underline underline-offset-2 hover:text-cyan-800 dark:text-cyan-300 dark:hover:text-cyan-200"
        >
          {label}
        </a>
      );
    }

    lastIndex = regex.lastIndex;
  }

  if (lastIndex < text.length) {
    nodes.push(text.slice(lastIndex));
  }

  return nodes.map((part, idx) => <Fragment key={idx}>{part}</Fragment>);
}

function parseBlocks(markdown: string): Block[] {
  const lines = markdown.replace(/\r\n/g, '\n').split('\n');
  const blocks: Block[] = [];
  let i = 0;

  while (i < lines.length) {
    const raw = lines[i];
    const trimmed = raw.trim();

    if (!trimmed) {
      i++;
      continue;
    }

    const headingMatch = /^(#{1,6})\s+(.*)$/.exec(trimmed);
    if (headingMatch) {
      blocks.push({
        type: 'heading',
        level: headingMatch[1].length,
        text: headingMatch[2].trim(),
      });
      i++;
      continue;
    }

    if (/^[-*•]\s+/.test(trimmed)) {
      const items: { text: string; nested: boolean }[] = [];
      while (i < lines.length) {
        const line = lines[i];
        const lineTrimmed = line.trim();
        const bulletMatch = /^([-*•])\s+(.*)$/.exec(lineTrimmed);
        if (!bulletMatch) break;
        const indent = line.search(/\S/);
        items.push({
          text: bulletMatch[2].trim(),
          nested: indent >= 2,
        });
        i++;
      }
      blocks.push({ type: 'ul', items });
      continue;
    }

    if (/^\d+\.\s+/.test(trimmed)) {
      const items: { text: string; nested: boolean }[] = [];
      while (i < lines.length) {
        const line = lines[i];
        const lineTrimmed = line.trim();
        const numMatch = /^\d+\.\s+(.*)$/.exec(lineTrimmed);
        if (!numMatch) break;
        const indent = line.search(/\S/);
        items.push({
          text: numMatch[1].trim(),
          nested: indent >= 2,
        });
        i++;
      }
      blocks.push({ type: 'ol', items });
      continue;
    }

    const paraLines: string[] = [];
    while (i < lines.length) {
      const nextTrimmed = lines[i].trim();
      if (
        !nextTrimmed ||
        /^#{1,6}\s+/.test(nextTrimmed) ||
        /^[-*•]\s+/.test(nextTrimmed) ||
        /^\d+\.\s+/.test(nextTrimmed)
      ) {
        break;
      }
      paraLines.push(nextTrimmed);
      i++;
    }
    if (paraLines.length > 0) {
      blocks.push({ type: 'paragraph', text: paraLines.join(' ') });
    }
  }

  return blocks;
}

/**
 * Renders structured GitHub release notes and application descriptions safely
 * without displaying raw Markdown markers (#, **, *, backticks).
 */
export function MarkdownContent({ content, compact = false, className = '' }: MarkdownContentProps) {
  const blocks = parseBlocks(content);
  if (blocks.length === 0) return null;

  return (
    <div
      className={`space-y-2.5 text-[var(--text-secondary)] ${
        compact ? 'text-xs leading-relaxed' : 'text-sm leading-relaxed'
      } ${className}`}
    >
      {blocks.map((block, index) => {
        if (block.type === 'heading') {
          const isTop = block.level <= 2;
          return (
            <h4
              key={index}
              className={`font-semibold tracking-tight text-[var(--text-primary)] ${
                index > 0 ? 'pt-1.5' : ''
              } ${
                isTop
                  ? compact
                    ? 'text-sm'
                    : 'text-base'
                  : compact
                    ? 'text-xs uppercase tracking-wider text-cyan-700 dark:text-cyan-300'
                    : 'text-sm text-cyan-800 dark:text-cyan-200'
              }`}
            >
              {renderInline(block.text)}
            </h4>
          );
        }

        if (block.type === 'ul') {
          return (
            <ul key={index} className="space-y-1.5">
              {block.items.map((item, idx) => (
                <li
                  key={idx}
                  className={`flex items-start gap-2.5 ${item.nested ? 'pl-5' : ''}`}
                >
                  <span
                    aria-hidden="true"
                    className={`mt-2 shrink-0 rounded-full ${
                      item.nested
                        ? 'h-1.5 w-1.5 border border-cyan-500/70 bg-transparent'
                        : 'h-1.5 w-1.5 bg-cyan-500 dark:bg-cyan-400'
                    }`}
                  />
                  <span className="min-w-0 flex-1 break-words">{renderInline(item.text)}</span>
                </li>
              ))}
            </ul>
          );
        }

        if (block.type === 'ol') {
          return (
            <ol key={index} className="list-decimal space-y-1.5 pl-5 marker:font-semibold marker:text-cyan-700 dark:marker:text-cyan-300">
              {block.items.map((item, idx) => (
                <li key={idx} className={`pl-1 break-words ${item.nested ? 'ml-4' : ''}`}>
                  {renderInline(item.text)}
                </li>
              ))}
            </ol>
          );
        }

        return (
          <p key={index} className="break-words">
            {renderInline(block.text)}
          </p>
        );
      })}
    </div>
  );
}
