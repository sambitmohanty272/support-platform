import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  FileText,
  History,
  Lock,
  Mail,
  MailOpen,
  MessageSquare,
  RotateCcw,
  SmilePlus,
  User,
  XCircle,
} from 'lucide-react';
import { toast } from 'sonner';
import { useSupportStore } from '../../store/useSupportStore';
import type { TicketPriority, TicketStatus } from '../../types';
import { cn } from '../../utils/cn';
import {
  formatFullDate,
  formatMessageTimestamp,
  formatSlaCountdown,
} from '../../utils/formatters';
import {
  PRIORITY_BADGE_STYLES,
  STATUS_BADGE_STYLES,
  TICKET_PRIORITIES,
  TICKET_STATUSES,
} from '../../utils/ticketStyles';
import { ConfirmDialog } from '../layout/ConfirmDialog';
import { ActivityTimeline } from './ActivityTimeline';
import { ReplyComposer } from './ReplyComposer';

const QUICK_EMOJIS = ['👍', '🎉', '🙏', '👀'];

export function TicketDetails() {
  const tickets = useSupportStore((s) => s.tickets);
  const customers = useSupportStore((s) => s.customers);
  const agents = useSupportStore((s) => s.agents);
  const selectedTicketId = useSupportStore((s) => s.selectedTicketId);
  const setMobilePane = useSupportStore((s) => s.setMobilePane);
  const addTicketReply = useSupportStore((s) => s.addTicketReply);
  const changeTicketStatus = useSupportStore((s) => s.changeTicketStatus);
  const changeTicketPriority = useSupportStore((s) => s.changeTicketPriority);
  const assignTicketAgent = useSupportStore((s) => s.assignTicketAgent);
  const toggleTicketUnread = useSupportStore((s) => s.toggleTicketUnread);
  const toggleMessageReaction = useSupportStore((s) => s.toggleMessageReaction);

  const [activeTab, setActiveTab] = useState<'conversation' | 'timeline'>(
    'conversation',
  );
  const [confirmCloseOpen, setConfirmCloseOpen] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const ticket = tickets.find((t) => t.id === selectedTicketId) ?? null;
  const customer = ticket
    ? (customers.find((c) => c.id === ticket.customerId) ?? null)
    : null;

  useEffect(() => {
    if (activeTab === 'conversation') {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [ticket?.messages.length, ticket?.id, activeTab]);

  if (!ticket || !customer) {
    return (
      <section className="flex h-full flex-col items-center justify-center bg-slate-50/70 p-8 text-center dark:bg-slate-950">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white shadow-2xs ring-1 ring-slate-200/80 dark:bg-slate-900 dark:ring-slate-800">
          <MessageSquare className="h-5 w-5 text-slate-400" />
        </div>
        <h3 className="mt-4 text-sm font-semibold text-slate-900 dark:text-slate-100">
          No ticket selected
        </h3>
        <p className="mt-1 max-w-xs text-xs text-slate-500 dark:text-slate-400">
          Pick a conversation from the list to view details, reply, or update
          its status.
        </p>
      </section>
    );
  }

  const sla = formatSlaCountdown(ticket.slaDueAt, ticket.status);
  const isClosed = ticket.status === 'Closed';
  const isResolved = ticket.status === 'Resolved';

  const handleStatusSelect = (nextStatus: TicketStatus) => {
    if (nextStatus === ticket.status) return;
    if (nextStatus === 'Closed') {
      setConfirmCloseOpen(true);
      return;
    }
    changeTicketStatus(ticket.id, nextStatus);
    toast.success(`Status updated to ${nextStatus}`);
  };

  const handlePrioritySelect = (nextPriority: TicketPriority) => {
    if (nextPriority === ticket.priority) return;
    changeTicketPriority(ticket.id, nextPriority);
    toast.success(`Priority set to ${nextPriority}`);
  };

  const handleAgentSelect = (agentId: string) => {
    const nextId = agentId === 'unassigned' ? null : agentId;
    if (nextId === ticket.assignedAgentId) return;
    assignTicketAgent(ticket.id, nextId);
    const agentName = nextId
      ? (agents.find((a) => a.id === nextId)?.name ?? 'Agent')
      : 'Unassigned';
    toast.success(nextId ? `Assigned to ${agentName}` : 'Ticket unassigned');
  };

  return (
    <section
      aria-label="Ticket Details"
      className="flex h-full flex-col bg-slate-50/60 dark:bg-slate-950"
    >
      {/* Header */}
      <header className="border-b border-slate-200/80 bg-white px-3 pt-3 sm:px-5 sm:pt-3.5 dark:border-slate-800 dark:bg-slate-900">
        {/* Top utility row */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <button
              type="button"
              onClick={() => setMobilePane('inbox')}
              className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-slate-600 hover:bg-slate-100 lg:hidden dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Inbox
            </button>

            <span className="font-mono font-medium text-slate-500 dark:text-slate-400">
              {ticket.id}
            </span>
            <span>·</span>
            <span>{ticket.channel}</span>
            <span>·</span>
            <span
              className={cn(
                'inline-flex items-center gap-1 font-medium',
                sla.isBreached
                  ? 'text-rose-600 dark:text-rose-400'
                  : sla.isUrgent
                    ? 'text-amber-600 dark:text-amber-400'
                    : 'text-slate-500 dark:text-slate-400',
              )}
            >
              <Clock className="h-3 w-3" />
              {sla.label}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setMobilePane('customer')}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200/80 px-2.5 py-1 text-xs font-medium text-slate-600 hover:bg-slate-50 xl:hidden dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <User className="h-3.5 w-3.5" />
              Profile
            </button>

            <button
              type="button"
              onClick={() => {
                toggleTicketUnread(ticket.id);
                toast.info(
                  ticket.isUnread ? 'Marked as read' : 'Marked as unread',
                );
              }}
              title={ticket.isUnread ? 'Mark as read' : 'Mark as unread'}
              className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
            >
              {ticket.isUnread ? (
                <MailOpen className="h-4 w-4" />
              ) : (
                <Mail className="h-4 w-4" />
              )}
            </button>

            {isClosed || isResolved ? (
              <button
                type="button"
                onClick={() => {
                  changeTicketStatus(ticket.id, 'Open');
                  toast.success(`Reopened ${ticket.id}`);
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reopen
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => {
                    changeTicketStatus(ticket.id, 'Resolved');
                    toast.success(`Resolved ${ticket.id}`);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-2.5 py-1 text-xs font-medium text-white transition hover:bg-emerald-700"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Resolve
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmCloseOpen(true)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-600 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                >
                  <XCircle className="h-3.5 w-3.5" />
                  Close
                </button>
              </>
            )}
          </div>
        </div>

        {/* Subject & Customer Line */}
        <div className="mt-2.5 flex items-start gap-3">
          <div
            className={cn(
              'mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-semibold',
              customer.avatarColor,
            )}
          >
            {customer.avatarInitials}
          </div>
          <div className="min-w-0 flex-1">
            <h1 className="text-base font-semibold tracking-tight text-slate-900 dark:text-white">
              {ticket.subject}
            </h1>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              <span className="font-medium text-slate-700 dark:text-slate-300">
                {customer.name}
              </span>{' '}
              · {customer.company} · Opened {formatFullDate(ticket.createdAt)}
            </p>
          </div>
        </div>

        {/* Inline Metadata Controls */}
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <select
            aria-label="Ticket status"
            value={ticket.status}
            onChange={(e) => handleStatusSelect(e.target.value as TicketStatus)}
            className={cn(
              'cursor-pointer rounded-md px-2.5 py-1 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500/30',
              STATUS_BADGE_STYLES[ticket.status],
            )}
          >
            {TICKET_STATUSES.map((s) => (
              <option
                key={s}
                value={s}
                className="bg-white text-slate-900 dark:bg-slate-800 dark:text-slate-100"
              >
                {s}
              </option>
            ))}
          </select>

          <select
            aria-label="Ticket priority"
            value={ticket.priority}
            onChange={(e) =>
              handlePrioritySelect(e.target.value as TicketPriority)
            }
            className={cn(
              'cursor-pointer rounded-md px-2.5 py-1 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500/30',
              PRIORITY_BADGE_STYLES[ticket.priority],
            )}
          >
            {TICKET_PRIORITIES.map((p) => (
              <option
                key={p}
                value={p}
                className="bg-white text-slate-900 dark:bg-slate-800 dark:text-slate-100"
              >
                {p} Priority
              </option>
            ))}
          </select>

          <select
            aria-label="Assigned agent"
            value={ticket.assignedAgentId ?? 'unassigned'}
            onChange={(e) => handleAgentSelect(e.target.value)}
            className="cursor-pointer rounded-md border border-slate-200/80 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            <option value="unassigned">Unassigned</option>
            {agents.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name}
              </option>
            ))}
          </select>
        </div>

        {/* Minimal Tabs */}
        <div className="mt-3 flex gap-5">
          <button
            type="button"
            onClick={() => setActiveTab('conversation')}
            className={cn(
              'inline-flex items-center gap-1.5 border-b-2 pb-2.5 text-xs font-medium transition',
              activeTab === 'conversation'
                ? 'border-indigo-600 text-slate-900 dark:border-indigo-400 dark:text-white'
                : 'border-transparent text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200',
            )}
          >
            <MessageSquare className="h-3.5 w-3.5" />
            Conversation
            <span className="text-[11px] text-slate-400">
              ({ticket.messages.length})
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('timeline')}
            className={cn(
              'inline-flex items-center gap-1.5 border-b-2 pb-2.5 text-xs font-medium transition',
              activeTab === 'timeline'
                ? 'border-indigo-600 text-slate-900 dark:border-indigo-400 dark:text-white'
                : 'border-transparent text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200',
            )}
          >
            <History className="h-3.5 w-3.5" />
            Activity
            <span className="text-[11px] text-slate-400">
              ({ticket.activities.length})
            </span>
          </button>
        </div>
      </header>

      {/* Body */}
      <div className="flex-1 overflow-y-auto">
        {activeTab === 'timeline' ? (
          <ActivityTimeline activities={ticket.activities} />
        ) : (
          <div className="mx-auto max-w-3xl space-y-4 p-4 sm:p-6">
            {ticket.messages.map((msg) => {
              if (msg.senderType === 'system') {
                return (
                  <div
                    key={msg.id}
                    className="flex items-center gap-3 py-1 text-[11px] text-slate-400 dark:text-slate-500"
                  >
                    <div className="h-px flex-1 bg-slate-200/70 dark:bg-slate-800" />
                    <span>
                      {msg.body} ·{' '}
                      <time dateTime={msg.createdAt}>
                        {formatMessageTimestamp(msg.createdAt)}
                      </time>
                    </span>
                    <div className="h-px flex-1 bg-slate-200/70 dark:bg-slate-800" />
                  </div>
                );
              }

              if (msg.senderType === 'internal_note') {
                return (
                  <div
                    key={msg.id}
                    className="rounded-xl border border-amber-200/80 border-l-4 border-l-amber-400 bg-amber-50/70 px-4 py-3 dark:border-amber-900/50 dark:border-l-amber-500 dark:bg-amber-950/25"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <Lock className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
                        <span className="text-xs font-semibold text-amber-950 dark:text-amber-200">
                          {msg.senderName}
                        </span>
                        <span className="text-[11px] text-amber-700/80 dark:text-amber-300/70">
                          Internal note
                        </span>
                      </div>
                      <time
                        dateTime={msg.createdAt}
                        className="text-[11px] text-amber-700/70 dark:text-amber-300/60"
                      >
                        {formatMessageTimestamp(msg.createdAt)}
                      </time>
                    </div>
                    <p className="mt-1.5 whitespace-pre-wrap text-[13px] leading-relaxed text-amber-950/90 dark:text-amber-100">
                      {msg.body}
                    </p>
                  </div>
                );
              }

              const isAgent = msg.senderType === 'agent';

              return (
                <div
                  key={msg.id}
                  className={cn(
                    'flex gap-2.5',
                    isAgent ? 'flex-row-reverse' : 'flex-row',
                  )}
                >
                  <div
                    className={cn(
                      'mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold',
                      isAgent
                        ? 'bg-indigo-600 text-white'
                        : customer.avatarColor,
                    )}
                  >
                    {msg.senderInitials ??
                      msg.senderName.slice(0, 2).toUpperCase()}
                  </div>

                  <div
                    className={cn(
                      'group max-w-[85%] rounded-2xl px-4 py-3 sm:max-w-[78%]',
                      isAgent
                        ? 'rounded-tr-xs bg-indigo-600/[0.07] ring-1 ring-inset ring-indigo-600/15 dark:bg-indigo-500/15 dark:ring-indigo-400/20'
                        : 'rounded-tl-xs bg-white ring-1 ring-inset ring-slate-200/80 dark:bg-slate-900 dark:ring-slate-800',
                    )}
                  >
                    <div className="flex items-center justify-between gap-4">
                      <span className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                        {msg.senderName}
                      </span>
                      <time
                        dateTime={msg.createdAt}
                        title={formatFullDate(msg.createdAt)}
                        className="text-[11px] text-slate-400 dark:text-slate-500"
                      >
                        {formatMessageTimestamp(msg.createdAt)}
                      </time>
                    </div>

                    <p className="mt-1.5 whitespace-pre-wrap text-[13px] leading-relaxed text-slate-700 dark:text-slate-200">
                      {msg.body}
                    </p>

                    {msg.attachments && msg.attachments.length > 0 && (
                      <div className="mt-2.5 flex flex-wrap gap-1.5">
                        {msg.attachments.map((att) => (
                          <button
                            key={att.id}
                            type="button"
                            onClick={() =>
                              toast.info(`Previewing ${att.name} (${att.size})`)
                            }
                            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200/80 bg-white px-2.5 py-1 text-xs text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                          >
                            <FileText className="h-3.5 w-3.5 text-indigo-500" />
                            <span>{att.name}</span>
                            <span className="text-[10px] text-slate-400">
                              {att.size}
                            </span>
                          </button>
                        ))}
                      </div>
                    )}

                    <div
                      className={cn(
                        'mt-2 flex-wrap items-center gap-1',
                        msg.reactions && msg.reactions.length > 0
                          ? 'flex'
                          : 'hidden group-hover:flex group-focus-within:flex',
                      )}
                    >
                      {msg.reactions?.map((r) => (
                        <button
                          key={r.emoji}
                          type="button"
                          onClick={() =>
                            toggleMessageReaction(ticket.id, msg.id, r.emoji)
                          }
                          className={cn(
                            'inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] transition',
                            r.reactedByCurrentAgent
                              ? 'bg-indigo-100 text-indigo-700 dark:bg-indigo-500/25 dark:text-indigo-200'
                              : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70 dark:bg-slate-800 dark:text-slate-300',
                          )}
                        >
                          <span>{r.emoji}</span>
                          <span>{r.count}</span>
                        </button>
                      ))}

                      <div className="inline-flex items-center gap-0.5 opacity-0 transition group-hover:opacity-100 focus-within:opacity-100">
                        <SmilePlus className="mr-0.5 h-3 w-3 text-slate-400" />
                        {QUICK_EMOJIS.map((emoji) => (
                          <button
                            key={emoji}
                            type="button"
                            onClick={() =>
                              toggleMessageReaction(ticket.id, msg.id, emoji)
                            }
                            aria-label={`React with ${emoji}`}
                            className="rounded px-1 py-0.5 text-xs hover:bg-slate-200/60 dark:hover:bg-slate-700"
                          >
                            {emoji}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      {/* Composer */}
      {activeTab === 'conversation' && (
        <ReplyComposer
          ticketId={ticket.id}
          isClosed={isClosed}
          onSubmit={(body, mode, attachments) =>
            addTicketReply(ticket.id, body, mode, attachments)
          }
        />
      )}

      <ConfirmDialog
        open={confirmCloseOpen}
        title={`Close ticket ${ticket.id}?`}
        description="Closing this ticket marks it as completed. You can reopen it anytime if the customer replies."
        confirmLabel="Close Ticket"
        variant="danger"
        onConfirm={() => {
          changeTicketStatus(ticket.id, 'Closed');
          setConfirmCloseOpen(false);
          toast.success(`Ticket ${ticket.id} closed`);
        }}
        onCancel={() => setConfirmCloseOpen(false)}
      />
    </section>
  );
}
