import { Fragment } from 'react';
import { Bot, ShieldAlert, User } from 'lucide-react';

/**
 * Safely renders bold (**text**), italic (*text*), and inline code (`code`)
 * without using dangerouslySetInnerHTML.
 */
function renderInline(text) {
  const tokens = String(text).split(/(\*\*[^*]+\*\*|`[^`]+`|\*[^*]+\*)/g);
  return tokens.map((token, idx) => {
    if (token.startsWith('**') && token.endsWith('**') && token.length > 4) {
      return (
        <strong key={idx} className="font-semibold text-slate-900 dark:text-white">
          {token.slice(2, -2)}
        </strong>
      );
    }
    if (token.startsWith('`') && token.endsWith('`') && token.length > 2) {
      return (
        <code
          key={idx}
          className="rounded bg-slate-200/80 px-1 py-0.5 text-[11px] font-medium text-brand-700 dark:bg-white/10 dark:text-brand-300"
        >
          {token.slice(1, -1)}
        </code>
      );
    }
    if (token.startsWith('*') && token.endsWith('*') && token.length > 2) {
      return (
        <em key={idx} className="italic">
          {token.slice(1, -1)}
        </em>
      );
    }
    return <Fragment key={idx}>{token}</Fragment>;
  });
}

function renderFormattedText(content) {
  const lines = String(content || '').split('\n');
  const blocks = [];
  let listItems = [];

  const flushList = (keyPrefix) => {
    if (listItems.length > 0) {
      blocks.push(
        <ul key={`${keyPrefix}-ul`} className="my-1.5 space-y-1 pl-4">
          {listItems.map((item, i) => (
            <li key={i} className="list-disc leading-relaxed">
              {renderInline(item)}
            </li>
          ))}
        </ul>
      );
      listItems = [];
    }
  };

  lines.forEach((rawLine, idx) => {
    const line = rawLine.trim();
    if (!line) {
      flushList(`empty-${idx}`);
      return;
    }

    if (/^#{1,3}\s+/.test(line)) {
      flushList(`h-${idx}`);
      blocks.push(
        <p key={`h-${idx}`} className="mt-2 text-xs font-bold uppercase tracking-wide text-brand-600 dark:text-brand-400">
          {renderInline(line.replace(/^#{1,3}\s+/, ''))}
        </p>
      );
      return;
    }

    if (/^[-*•]\s+/.test(line)) {
      listItems.push(line.replace(/^[-*•]\s+/, ''));
      return;
    }

    if (/^\d+\.\s+/.test(line)) {
      listItems.push(line.replace(/^\d+\.\s+/, ''));
      return;
    }

    flushList(`p-${idx}`);
    blocks.push(
      <p key={`p-${idx}`} className="leading-relaxed">
        {renderInline(line)}
      </p>
    );
  });

  flushList('end');
  return blocks;
}

export default function ChatMessage({ message }) {
  const isUser = message.role === 'user';

  return (
    <div className={`flex items-start gap-2.5 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>
      <div
        className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${
          isUser
            ? 'bg-brand-600 text-white'
            : message.blockedOffTopic
              ? 'bg-amber-500/15 text-amber-600 dark:text-amber-400'
              : 'bg-brand-500/15 text-brand-600 dark:text-brand-400'
        }`}
      >
        {isUser ? (
          <User className="h-3.5 w-3.5" />
        ) : message.blockedOffTopic ? (
          <ShieldAlert className="h-3.5 w-3.5" />
        ) : (
          <Bot className="h-3.5 w-3.5" />
        )}
      </div>

      <div
        className={`max-w-[82%] space-y-1.5 rounded-2xl px-3.5 py-2.5 text-xs ${
          isUser
            ? 'rounded-tr-sm bg-brand-600 text-white'
            : message.blockedOffTopic
              ? 'rounded-tl-sm border border-amber-500/30 bg-amber-500/10 text-slate-700 dark:text-slate-200'
              : 'rounded-tl-sm border border-slate-200/80 bg-slate-50 text-slate-700 dark:border-white/10 dark:bg-surface-darkElevated dark:text-slate-200'
        }`}
      >
        {message.blockedOffTopic && (
          <p className="text-[10px] font-bold uppercase tracking-wider text-amber-700 dark:text-amber-400">
            Website Topics Only
          </p>
        )}
        {isUser ? (
          <p className="whitespace-pre-wrap leading-relaxed">{message.content}</p>
        ) : (
          renderFormattedText(message.content)
        )}
      </div>
    </div>
  );
}
