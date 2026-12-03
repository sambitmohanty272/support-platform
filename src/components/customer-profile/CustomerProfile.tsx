import { useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  Building2,
  Calendar,
  Check,
  Copy,
  Mail,
  MapPin,
  Phone,
  Plus,
  User,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import { useSupportStore } from '../../store/useSupportStore';
import { cn } from '../../utils/cn';
import {
  formatCustomerSince,
  formatRelativeTime,
} from '../../utils/formatters';
import { STATUS_DOT_STYLES } from '../../utils/ticketStyles';

export function CustomerProfile() {
  const tickets = useSupportStore((s) => s.tickets);
  const customers = useSupportStore((s) => s.customers);
  const selectedTicketId = useSupportStore((s) => s.selectedTicketId);
  const selectTicket = useSupportStore((s) => s.selectTicket);
  const setMobilePane = useSupportStore((s) => s.setMobilePane);
  const addCustomerTag = useSupportStore((s) => s.addCustomerTag);
  const removeCustomerTag = useSupportStore((s) => s.removeCustomerTag);

  const [copiedEmail, setCopiedEmail] = useState(false);
  const [newTag, setNewTag] = useState('');
  const [addingTag, setAddingTag] = useState(false);

  const selectedTicket = tickets.find((t) => t.id === selectedTicketId) ?? null;
  const customer = selectedTicket
    ? (customers.find((c) => c.id === selectedTicket.customerId) ?? null)
    : null;

  if (!selectedTicket || !customer) {
    return (
      <aside className="flex h-full flex-col items-center justify-center border-l border-slate-200/80 bg-white p-6 text-center dark:border-slate-800 dark:bg-slate-900">
        <User className="h-7 w-7 text-slate-300 dark:text-slate-700" />
        <p className="mt-2 text-xs text-slate-400">
          Select a ticket to view customer details.
        </p>
      </aside>
    );
  }

  const customerTickets = tickets
    .filter((t) => t.customerId === customer.id)
    .sort(
      (a, b) =>
        new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
    );

  const openTicketCount = customerTickets.filter(
    (t) => t.status !== 'Resolved' && t.status !== 'Closed',
  ).length;

  const recentCustomerActivity = customerTickets
    .flatMap((t) => t.activities)
    .sort(
      (a, b) =>
        new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime(),
    )
    .slice(0, 4);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(customer.email);
      setCopiedEmail(true);
      toast.success('Copied email');
      setTimeout(() => setCopiedEmail(false), 1500);
    } catch {
      toast.info(customer.email);
    }
  };

  const handleAddTag = (e: FormEvent) => {
    e.preventDefault();
    if (!newTag.trim()) return;
    addCustomerTag(customer.id, newTag);
    toast.success(`Added tag "${newTag.trim()}"`);
    setNewTag('');
    setAddingTag(false);
  };

  return (
    <aside
      aria-label="Customer Information"
      className="flex h-full flex-col overflow-y-auto border-l border-slate-200/80 bg-white dark:border-slate-800 dark:bg-slate-900"
    >
      {/* Mobile Header */}
      <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3 xl:hidden dark:border-slate-800">
        <button
          type="button"
          onClick={() => setMobilePane('details')}
          className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 hover:text-slate-900 dark:text-slate-300"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Ticket
        </button>
        <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
          Customer
        </span>
      </div>

      <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
        {/* Identity & Summary */}
        <div className="p-5">
          <div className="flex items-center gap-3">
            <div
              className={cn(
                'flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-xs font-bold',
                customer.avatarColor,
              )}
            >
              {customer.avatarInitials}
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <h2 className="truncate text-sm font-semibold text-slate-900 dark:text-white">
                  {customer.name}
                </h2>
                <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                  {customer.plan}
                </span>
              </div>
              <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                {customer.company}
              </p>
            </div>
          </div>

          <div className="mt-4 flex items-center gap-4 text-xs text-slate-500 dark:text-slate-400">
            <span>
              <strong className="font-semibold text-slate-900 dark:text-white">
                {customerTickets.length}
              </strong>{' '}
              total tickets
            </span>
            <span>·</span>
            <span>
              <strong className="font-semibold text-indigo-600 dark:text-indigo-400">
                {openTicketCount}
              </strong>{' '}
              open
            </span>
          </div>

          {/* Contact Info */}
          <dl className="mt-4 space-y-2.5 text-xs">
            <div className="flex items-center justify-between gap-2">
              <dt className="text-slate-400">
                <Mail className="h-3.5 w-3.5" />
              </dt>
              <dd className="flex min-w-0 flex-1 items-center justify-between gap-1">
                <span className="truncate text-slate-700 dark:text-slate-200">
                  {customer.email}
                </span>
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  aria-label="Copy customer email"
                  className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800"
                >
                  {copiedEmail ? (
                    <Check className="h-3 w-3 text-emerald-500" />
                  ) : (
                    <Copy className="h-3 w-3" />
                  )}
                </button>
              </dd>
            </div>

            <div className="flex items-center gap-2">
              <dt className="text-slate-400">
                <Phone className="h-3.5 w-3.5" />
              </dt>
              <dd className="text-slate-700 dark:text-slate-200">
                {customer.phone}
              </dd>
            </div>

            <div className="flex items-center gap-2">
              <dt className="text-slate-400">
                <Building2 className="h-3.5 w-3.5" />
              </dt>
              <dd className="text-slate-700 dark:text-slate-200">
                {customer.company}
              </dd>
            </div>

            <div className="flex items-center gap-2">
              <dt className="text-slate-400">
                <MapPin className="h-3.5 w-3.5" />
              </dt>
              <dd className="text-slate-600 dark:text-slate-300">
                {customer.location}
              </dd>
            </div>

            <div className="flex items-center gap-2">
              <dt className="text-slate-400">
                <Calendar className="h-3.5 w-3.5" />
              </dt>
              <dd className="text-slate-600 dark:text-slate-300">
                Since {formatCustomerSince(customer.customerSince)}
              </dd>
            </div>
          </dl>

          {/* Tags */}
          <div className="mt-4 flex flex-wrap items-center gap-1.5">
            {customer.tags.map((tag) => (
              <span
                key={tag}
                className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300"
              >
                {tag}
                <button
                  type="button"
                  onClick={() => removeCustomerTag(customer.id, tag)}
                  aria-label={`Remove tag ${tag}`}
                  className="text-slate-400 hover:text-rose-500"
                >
                  <X className="h-2.5 w-2.5" />
                </button>
              </span>
            ))}

            {!addingTag && (
              <button
                type="button"
                onClick={() => setAddingTag(true)}
                className="inline-flex items-center gap-0.5 rounded-md px-1.5 py-0.5 text-[11px] font-medium text-indigo-600 hover:bg-indigo-50 dark:text-indigo-400 dark:hover:bg-indigo-500/10"
              >
                <Plus className="h-3 w-3" />
                Tag
              </button>
            )}
          </div>

          {addingTag && (
            <form onSubmit={handleAddTag} className="mt-2 flex gap-1.5">
              <input
                type="text"
                value={newTag}
                onChange={(e) => setNewTag(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Escape') setAddingTag(false);
                }}
                placeholder="Add tag..."
                autoFocus
                className="flex-1 rounded-md border border-slate-200 bg-white px-2 py-1 text-xs focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
              <button
                type="submit"
                className="rounded-md bg-indigo-600 px-2.5 py-1 text-xs font-medium text-white hover:bg-indigo-700"
              >
                Add
              </button>
            </form>
          )}
        </div>

        {/* Previous Conversations */}
        <div className="p-5">
          <h3 className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Conversations ({customerTickets.length})
          </h3>

          <ul className="mt-2.5 space-y-1">
            {customerTickets.map((t) => {
              const isCurrent = t.id === selectedTicket.id;
              return (
                <li key={t.id}>
                  <button
                    type="button"
                    onClick={() => selectTicket(t.id)}
                    className={cn(
                      'w-full rounded-lg px-2.5 py-2 text-left transition',
                      isCurrent
                        ? 'bg-indigo-50/70 dark:bg-indigo-500/10'
                        : 'hover:bg-slate-50 dark:hover:bg-slate-800/50',
                    )}
                  >
                    <div className="flex items-center justify-between gap-2 text-[11px]">
                      <span className="inline-flex items-center gap-1.5 font-mono text-slate-500 dark:text-slate-400">
                        <span
                          className={cn(
                            'h-1.5 w-1.5 rounded-full',
                            STATUS_DOT_STYLES[t.status],
                          )}
                        />
                        {t.id}
                      </span>
                      <span className="text-slate-400">
                        {formatRelativeTime(t.updatedAt)}
                      </span>
                    </div>
                    <p className="mt-0.5 line-clamp-1 text-xs font-medium text-slate-800 dark:text-slate-200">
                      {t.subject}
                    </p>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>

        {/* Recent Activity */}
        <div className="p-5">
          <h3 className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Recent Activity
          </h3>
          <ul className="mt-2.5 space-y-2.5">
            {recentCustomerActivity.map((act) => (
              <li key={act.id} className="text-xs">
                <div className="flex items-center justify-between text-[11px] text-slate-400">
                  <span className="font-mono font-medium text-slate-500 dark:text-slate-400">
                    {act.ticketId}
                  </span>
                  <span>{formatRelativeTime(act.timestamp)}</span>
                </div>
                <p className="mt-0.5 text-slate-600 dark:text-slate-300">
                  {act.description}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </aside>
  );
}
