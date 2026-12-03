import { useEffect, useState, type FormEvent } from 'react';
import { Plus, X } from 'lucide-react';
import { toast } from 'sonner';
import { useSupportStore } from '../../store/useSupportStore';
import type { TicketChannel, TicketPriority } from '../../types';
import { TICKET_PRIORITIES } from '../../utils/ticketStyles';

interface NewTicketModalProps {
  open: boolean;
  onClose: () => void;
}

const CHANNELS: TicketChannel[] = ['Web Portal', 'Email', 'Chat', 'API'];

export function NewTicketModal({ open, onClose }: NewTicketModalProps) {
  const customers = useSupportStore((s) => s.customers);
  const createTicket = useSupportStore((s) => s.createTicket);

  const [customerId, setCustomerId] = useState(customers[0]?.id ?? '');
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [priority, setPriority] = useState<TicketPriority>('Medium');
  const [channel, setChannel] = useState<TicketChannel>('Web Portal');
  const [errors, setErrors] = useState<{ subject?: string; body?: string }>({});

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const nextErrors: { subject?: string; body?: string } = {};
    if (subject.trim().length < 5) {
      nextErrors.subject = 'Please enter a subject of at least 5 characters.';
    }
    if (body.trim().length < 10) {
      nextErrors.body = 'Please enter a message of at least 10 characters.';
    }
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    const created = createTicket({
      customerId: customerId || customers[0].id,
      subject,
      body,
      priority,
      channel,
    });
    toast.success(`Created ticket ${created.id}`);
    setSubject('');
    setBody('');
    setPriority('Medium');
    setChannel('Web Portal');
    setErrors({});
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/50 p-3 backdrop-blur-xs sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="new-ticket-title"
    >
      <div className="flex max-h-[90dvh] w-full max-w-lg flex-col rounded-xl border border-slate-200 bg-white shadow-xl dark:border-slate-800 dark:bg-slate-900">
        <div className="flex shrink-0 items-center justify-between border-b border-slate-200 px-4 py-3.5 sm:px-5 sm:py-4 dark:border-slate-800">
          <h2
            id="new-ticket-title"
            className="text-base font-semibold text-slate-900 dark:text-slate-100"
          >
            Create Support Ticket
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800 dark:hover:text-slate-300"
            aria-label="Close modal"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 overflow-y-auto p-4 sm:p-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="new-ticket-customer"
                className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                Customer
              </label>
              <select
                id="new-ticket-customer"
                value={customerId}
                onChange={(e) => setCustomerId(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              >
                {customers.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.company})
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label
                  htmlFor="new-ticket-priority"
                  className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300"
                >
                  Priority
                </label>
                <select
                  id="new-ticket-priority"
                  value={priority}
                  onChange={(e) => setPriority(e.target.value as TicketPriority)}
                  className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                >
                  {TICKET_PRIORITIES.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label
                  htmlFor="new-ticket-channel"
                  className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300"
                >
                  Channel
                </label>
                <select
                  id="new-ticket-channel"
                  value={channel}
                  onChange={(e) => setChannel(e.target.value as TicketChannel)}
                  className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                >
                  {CHANNELS.map((ch) => (
                    <option key={ch} value={ch}>
                      {ch}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div>
            <label
              htmlFor="new-ticket-subject"
              className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              Subject
            </label>
            <input
              id="new-ticket-subject"
              type="text"
              value={subject}
              onChange={(e) => {
                setSubject(e.target.value);
                if (errors.subject) setErrors((prev) => ({ ...prev, subject: undefined }));
              }}
              placeholder="e.g., Unable to invite team members via SSO"
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            />
            {errors.subject && (
              <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                {errors.subject}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="new-ticket-body"
              className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              Initial Message
            </label>
            <textarea
              id="new-ticket-body"
              rows={4}
              value={body}
              onChange={(e) => {
                setBody(e.target.value);
                if (errors.body) setErrors((prev) => ({ ...prev, body: undefined }));
              }}
              placeholder="Describe the customer's issue or request..."
              className="w-full resize-none rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            />
            {errors.body && (
              <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                {errors.body}
              </p>
            )}
          </div>

          <div className="flex justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-200 px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-xs transition hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 dark:focus:ring-offset-slate-900"
            >
              <Plus className="h-4 w-4" />
              Create Ticket
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
