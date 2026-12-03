import { useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import {
  FileText,
  Lock,
  Paperclip,
  Send,
  Sparkles,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import { CANNED_RESPONSES } from '../../data/mockData';
import type { Attachment } from '../../types';
import { cn } from '../../utils/cn';

interface ReplyComposerProps {
  ticketId: string;
  isClosed: boolean;
  onSubmit: (
    body: string,
    mode: 'reply' | 'internal_note',
    attachments: Attachment[],
  ) => void;
}

export function ReplyComposer({
  ticketId,
  isClosed,
  onSubmit,
}: ReplyComposerProps) {
  const [mode, setMode] = useState<'reply' | 'internal_note'>('reply');
  const [body, setBody] = useState('');
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [showCanned, setShowCanned] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const added: Attachment[] = Array.from(files).map((file, idx) => ({
      id: `att-${Date.now()}-${idx}`,
      name: file.name,
      size:
        file.size < 1024
          ? `${file.size} B`
          : file.size < 1024 * 1024
            ? `${Math.round(file.size / 1024)} KB`
            : `${(file.size / (1024 * 1024)).toFixed(1)} MB`,
      mimeType: file.type || 'application/octet-stream',
    }));

    setAttachments((prev) => [...prev, ...added]);
    e.target.value = '';
  };

  const handleSend = (e?: FormEvent) => {
    e?.preventDefault();
    const trimmed = body.trim();
    if (trimmed.length < 2) {
      setError(
        mode === 'internal_note'
          ? 'Please enter at least 2 characters for the internal note.'
          : 'Please write a reply before sending.',
      );
      textareaRef.current?.focus();
      return;
    }

    onSubmit(trimmed, mode, attachments);
    setBody('');
    setAttachments([]);
    setError(null);
    toast.success(
      mode === 'internal_note'
        ? `Internal note saved on ${ticketId}`
        : `Reply sent on ${ticketId}`,
    );
  };

  return (
    <div className="border-t border-slate-200/80 bg-white px-4 py-3 dark:border-slate-800 dark:bg-slate-900 sm:px-6">
      <form
        onSubmit={handleSend}
        className={cn(
          'mx-auto max-w-3xl rounded-xl border p-3 transition-colors',
          mode === 'internal_note'
            ? 'border-amber-300/80 bg-amber-50/40 dark:border-amber-800/60 dark:bg-amber-950/20'
            : 'border-slate-200 bg-slate-50/50 dark:border-slate-700/80 dark:bg-slate-800/40',
        )}
      >
        {/* Top Row: Reply vs Note */}
        <div className="mb-2 flex items-center justify-between gap-2">
          <div
            className="inline-flex items-center gap-1 rounded-lg bg-slate-200/60 p-0.5 dark:bg-slate-800"
            role="tablist"
            aria-label="Composer mode"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'reply'}
              onClick={() => {
                setMode('reply');
                setError(null);
              }}
              className={cn(
                'rounded-md px-2.5 py-1 text-xs font-medium transition',
                mode === 'reply'
                  ? 'bg-white text-slate-900 shadow-2xs dark:bg-slate-700 dark:text-white'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400',
              )}
            >
              Reply
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={mode === 'internal_note'}
              onClick={() => {
                setMode('internal_note');
                setError(null);
              }}
              className={cn(
                'inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium transition',
                mode === 'internal_note'
                  ? 'bg-amber-500 text-white shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400',
              )}
            >
              <Lock className="h-3 w-3" />
              Internal Note
            </button>
          </div>

          {isClosed && mode === 'reply' && (
            <span className="text-[11px] text-slate-500 dark:text-slate-400">
              Ticket is closed
            </span>
          )}
        </div>

        <textarea
          ref={textareaRef}
          rows={3}
          value={body}
          onChange={(e) => {
            setBody(e.target.value);
            if (error) setError(null);
          }}
          onKeyDown={(e) => {
            if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
              e.preventDefault();
              handleSend();
            }
          }}
          placeholder={
            mode === 'internal_note'
              ? 'Add a private note for your team...'
              : 'Write a reply to the customer...'
          }
          aria-label={
            mode === 'internal_note' ? 'Internal note message' : 'Customer reply'
          }
          className="w-full resize-none bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none dark:text-slate-100"
        />

        {error && (
          <p className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">
            {error}
          </p>
        )}

        {attachments.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-1.5">
            {attachments.map((att) => (
              <span
                key={att.id}
                className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-2 py-1 text-xs text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                <FileText className="h-3.5 w-3.5 text-indigo-500" />
                <span className="max-w-[150px] truncate">{att.name}</span>
                <button
                  type="button"
                  onClick={() =>
                    setAttachments((prev) => prev.filter((a) => a.id !== att.id))
                  }
                  aria-label={`Remove ${att.name}`}
                  className="text-slate-400 hover:text-rose-500"
                >
                  <X className="h-3 w-3" />
                </button>
              </span>
            ))}
          </div>
        )}

        {/* Bottom Actions */}
        <div className="mt-2 flex items-center justify-between border-t border-slate-200/70 pt-2 dark:border-slate-700/60">
          <div className="relative flex items-center gap-1">
            <input
              ref={fileInputRef}
              type="file"
              multiple
              onChange={handleFileChange}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              title="Attach file"
              className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-slate-500 transition hover:bg-slate-200/60 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-700"
            >
              <Paperclip className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Attach</span>
            </button>

            <button
              type="button"
              onClick={() => setShowCanned((v) => !v)}
              className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-slate-500 transition hover:bg-slate-200/60 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-700"
            >
              <Sparkles className="h-3.5 w-3.5 text-indigo-500" />
              <span className="hidden sm:inline">Templates</span>
            </button>

            {showCanned && (
              <div className="absolute bottom-full left-0 z-20 mb-2 w-72 rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg dark:border-slate-700 dark:bg-slate-800">
                <div className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  Canned Responses
                </div>
                {CANNED_RESPONSES.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setBody((prev) =>
                        prev.trim()
                          ? `${prev.trim()}\n\n${item.body}`
                          : item.body,
                      );
                      setShowCanned(false);
                      setError(null);
                      textareaRef.current?.focus();
                    }}
                    className="w-full rounded-lg px-2.5 py-1.5 text-left transition hover:bg-slate-100 dark:hover:bg-slate-700"
                  >
                    <div className="flex items-center justify-between text-xs font-medium text-slate-800 dark:text-slate-100">
                      <span>{item.title}</span>
                      <span className="text-[10px] text-slate-400">
                        {item.category}
                      </span>
                    </div>
                    <p className="mt-0.5 line-clamp-1 text-[11px] text-slate-500 dark:text-slate-400">
                      {item.body}
                    </p>
                  </button>
                ))}
              </div>
            )}
          </div>

          <button
            type="submit"
            className={cn(
              'inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-medium text-white transition focus:outline-none focus:ring-2 focus:ring-offset-1 dark:focus:ring-offset-slate-900',
              mode === 'internal_note'
                ? 'bg-amber-600 hover:bg-amber-700 focus:ring-amber-500'
                : 'bg-indigo-600 hover:bg-indigo-700 focus:ring-indigo-500',
            )}
          >
            {mode === 'internal_note' ? (
              <>
                <Lock className="h-3.5 w-3.5" />
                Save Note
              </>
            ) : (
              <>
                <Send className="h-3.5 w-3.5" />
                Send Reply
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
