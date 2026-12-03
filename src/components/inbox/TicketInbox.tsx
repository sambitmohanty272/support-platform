import { useEffect, useRef, useState } from 'react';
import {
  BookmarkPlus,
  FilterX,
  Inbox as InboxIcon,
  RefreshCw,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import { useFilteredTickets } from '../../hooks/useFilteredTickets';
import { useSupportStore } from '../../store/useSupportStore';
import type { SortOption, TicketPriority, TicketStatus } from '../../types';
import { cn } from '../../utils/cn';
import { formatRelativeTime } from '../../utils/formatters';
import {
  PRIORITY_BADGE_STYLES,
  PRIORITY_TEXT_STYLES,
  STATUS_DOT_STYLES,
  TICKET_PRIORITIES,
  TICKET_STATUSES,
} from '../../utils/ticketStyles';

const PAGE_SIZE = 8;

export function TicketInbox() {
  const filteredTickets = useFilteredTickets();
  const customers = useSupportStore((s) => s.customers);
  const agents = useSupportStore((s) => s.agents);
  const selectedTicketId = useSupportStore((s) => s.selectedTicketId);
  const selectTicket = useSupportStore((s) => s.selectTicket);
  const filters = useSupportStore((s) => s.filters);
  const setFilters = useSupportStore((s) => s.setFilters);
  const resetFilters = useSupportStore((s) => s.resetFilters);
  const savedFilters = useSupportStore((s) => s.savedFilters);
  const applySavedFilter = useSupportStore((s) => s.applySavedFilter);
  const saveCurrentFilter = useSupportStore((s) => s.saveCurrentFilter);
  const deleteSavedFilter = useSupportStore((s) => s.deleteSavedFilter);

  const [showFilters, setShowFilters] = useState(false);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [isSyncing, setIsSyncing] = useState(false);
  const [savingPreset, setSavingPreset] = useState(false);
  const [presetName, setPresetName] = useState('');

  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isEditable =
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA' ||
        target?.tagName === 'SELECT' ||
        target?.isContentEditable;

      if (e.key === '/' && !isEditable) {
        e.preventDefault();
        searchRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const customerMap = new Map(customers.map((c) => [c.id, c]));
  const agentMap = new Map(agents.map((a) => [a.id, a]));

  const activeFilterCount =
    (filters.status !== 'All' ? 1 : 0) +
    (filters.priority !== 'All' ? 1 : 0) +
    (filters.assignedAgentId !== 'All' ? 1 : 0);

  const hasAnyFilter = filters.search !== '' || activeFilterCount > 0;

  const visibleTickets = filteredTickets.slice(0, visibleCount);
  const hasMore = filteredTickets.length > visibleCount;

  const handleSavePreset = () => {
    if (!presetName.trim()) return;
    saveCurrentFilter(presetName);
    toast.success(`Saved filter "${presetName.trim()}"`);
    setPresetName('');
    setSavingPreset(false);
  };

  const handleSync = () => {
    if (isSyncing) return;
    setIsSyncing(true);
    setTimeout(() => {
      setIsSyncing(false);
      toast.success('Inbox synced');
    }, 400);
  };

  return (
    <section
      aria-label="Ticket Inbox"
      className="flex h-full flex-col border-r border-slate-200/80 bg-white dark:border-slate-800 dark:bg-slate-900"
    >
      {/* Header */}
      <div className="border-b border-slate-100 px-4 py-3 dark:border-slate-800/80">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
              Tickets
            </h2>
            <span className="text-xs font-medium text-slate-400 dark:text-slate-500">
              {filteredTickets.length}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <select
              aria-label="Sort tickets"
              value={filters.sortBy}
              onChange={(e) =>
                setFilters({ sortBy: e.target.value as SortOption })
              }
              className="rounded-md border border-transparent bg-transparent px-1.5 py-1 text-xs font-medium text-slate-500 transition hover:bg-slate-100 hover:text-slate-800 focus:outline-none dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200"
            >
              <option value="latest" className="bg-white dark:bg-slate-800">
                Latest
              </option>
              <option value="priority" className="bg-white dark:bg-slate-800">
                Priority
              </option>
              <option value="oldest" className="bg-white dark:bg-slate-800">
                Oldest
              </option>
            </select>

            <button
              type="button"
              onClick={handleSync}
              disabled={isSyncing}
              title="Sync inbox"
              aria-label="Sync inbox"
              className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 disabled:opacity-60 dark:hover:bg-slate-800 dark:hover:text-slate-200"
            >
              <RefreshCw
                className={cn('h-3.5 w-3.5', isSyncing && 'animate-spin')}
              />
            </button>

            <button
              type="button"
              onClick={() => setShowFilters((v) => !v)}
              aria-label="Toggle filters"
              aria-expanded={showFilters}
              className={cn(
                'relative inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium transition',
                showFilters || activeFilterCount > 0
                  ? 'bg-indigo-50 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-400'
                  : 'text-slate-500 hover:bg-slate-100 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-800',
              )}
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              <span>Filter</span>
              {activeFilterCount > 0 && (
                <span className="flex h-4 w-4 items-center justify-center rounded-full bg-indigo-600 text-[10px] font-semibold text-white">
                  {activeFilterCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Search */}
        <div className="relative mt-2.5">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
          <input
            ref={searchRef}
            type="search"
            value={filters.search}
            onChange={(e) => {
              setFilters({ search: e.target.value });
              setVisibleCount(PAGE_SIZE);
            }}
            placeholder="Search tickets..."
            aria-label="Search tickets"
            className="w-full rounded-lg border border-slate-200/80 bg-slate-50/70 py-1.5 pl-8 pr-7 text-xs text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/15 dark:border-slate-700/80 dark:bg-slate-800/60 dark:text-slate-100 dark:focus:bg-slate-800"
          />
          {filters.search && (
            <button
              type="button"
              onClick={() => setFilters({ search: '' })}
              aria-label="Clear search"
              className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        {/* Collapsible Filter Panel */}
        {showFilters && (
          <div className="mt-3 space-y-2.5 rounded-xl border border-slate-200/80 bg-slate-50/70 p-2.5 dark:border-slate-800 dark:bg-slate-800/40">
            <div className="grid grid-cols-3 gap-1.5">
              <select
                aria-label="Filter by status"
                value={filters.status}
                onChange={(e) => {
                  setFilters({
                    status: e.target.value as TicketStatus | 'All',
                  });
                  setVisibleCount(PAGE_SIZE);
                }}
                className="rounded-md border border-slate-200 bg-white px-2 py-1 text-[11px] font-medium text-slate-700 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                <option value="All">All Status</option>
                {TICKET_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>

              <select
                aria-label="Filter by priority"
                value={filters.priority}
                onChange={(e) => {
                  setFilters({
                    priority: e.target.value as TicketPriority | 'All',
                  });
                  setVisibleCount(PAGE_SIZE);
                }}
                className="rounded-md border border-slate-200 bg-white px-2 py-1 text-[11px] font-medium text-slate-700 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                <option value="All">All Priority</option>
                {TICKET_PRIORITIES.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>

              <select
                aria-label="Filter by assigned agent"
                value={filters.assignedAgentId}
                onChange={(e) => {
                  setFilters({ assignedAgentId: e.target.value });
                  setVisibleCount(PAGE_SIZE);
                }}
                className="rounded-md border border-slate-200 bg-white px-2 py-1 text-[11px] font-medium text-slate-700 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                <option value="All">All Agents</option>
                <option value="Unassigned">Unassigned</option>
                {agents.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name.split(' ')[0]}
                  </option>
                ))}
              </select>
            </div>

            {/* Saved Presets */}
            <div className="flex flex-wrap items-center gap-1.5">
              {savedFilters.map((preset) => {
                const isActive =
                  (preset.filters.status ?? 'All') === filters.status &&
                  (preset.filters.priority ?? 'All') === filters.priority &&
                  (preset.filters.assignedAgentId ?? 'All') ===
                    filters.assignedAgentId;
                const isCustom = !preset.id.startsWith('preset-');

                return (
                  <div
                    key={preset.id}
                    className={cn(
                      'inline-flex items-center rounded-md text-[11px] font-medium transition',
                      isActive
                        ? 'bg-indigo-600 text-white'
                        : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-100 dark:bg-slate-800 dark:text-slate-300 dark:ring-slate-700',
                    )}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        applySavedFilter(preset);
                        setVisibleCount(PAGE_SIZE);
                      }}
                      className="px-2 py-0.5"
                    >
                      {preset.name}
                    </button>
                    {isCustom && (
                      <button
                        type="button"
                        onClick={() => deleteSavedFilter(preset.id)}
                        aria-label={`Delete preset ${preset.name}`}
                        className="pr-1.5 opacity-70 hover:opacity-100"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    )}
                  </div>
                );
              })}

              {hasAnyFilter && !savingPreset && (
                <button
                  type="button"
                  onClick={() => setSavingPreset(true)}
                  className="inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-medium text-indigo-600 hover:bg-indigo-50 dark:text-indigo-400 dark:hover:bg-indigo-500/10"
                >
                  <BookmarkPlus className="h-3 w-3" />
                  Save
                </button>
              )}

              {hasAnyFilter && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="ml-auto text-[11px] font-medium text-slate-500 hover:text-slate-800 dark:text-slate-400"
                >
                  Reset
                </button>
              )}
            </div>

            {savingPreset && (
              <div className="flex items-center gap-1.5">
                <input
                  type="text"
                  value={presetName}
                  onChange={(e) => setPresetName(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleSavePreset();
                    if (e.key === 'Escape') setSavingPreset(false);
                  }}
                  placeholder="Preset name..."
                  autoFocus
                  className="flex-1 rounded-md border border-slate-200 bg-white px-2 py-1 text-xs focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                />
                <button
                  type="button"
                  onClick={handleSavePreset}
                  className="rounded-md bg-indigo-600 px-2.5 py-1 text-xs font-medium text-white hover:bg-indigo-700"
                >
                  Save
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Ticket List */}
      <div className="flex-1 overflow-y-auto" aria-busy={isSyncing}>
        {isSyncing ? (
          <ul className="divide-y divide-slate-100 dark:divide-slate-800/70">
            {[1, 2, 3, 4, 5].map((item) => (
              <li key={item} className="animate-pulse px-4 py-3.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="h-3 w-24 rounded bg-slate-200 dark:bg-slate-800" />
                  <div className="h-2.5 w-12 rounded bg-slate-100 dark:bg-slate-800/70" />
                </div>
                <div className="mt-2 h-3.5 w-4/5 rounded bg-slate-200 dark:bg-slate-800" />
                <div className="mt-1.5 h-3 w-full rounded bg-slate-100 dark:bg-slate-800/70" />
                <div className="mt-2.5 flex items-center justify-between">
                  <div className="h-3 w-28 rounded bg-slate-100 dark:bg-slate-800/70" />
                  <div className="h-5 w-5 rounded-full bg-slate-200 dark:bg-slate-800" />
                </div>
              </li>
            ))}
          </ul>
        ) : visibleTickets.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center p-6 text-center">
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-slate-100 text-slate-400 dark:bg-slate-800">
              <InboxIcon className="h-5 w-5" />
            </div>
            <p className="mt-3 text-sm font-medium text-slate-900 dark:text-slate-100">
              No tickets found
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Adjust your search or filters to see more tickets.
            </p>
            {hasAnyFilter && (
              <button
                type="button"
                onClick={resetFilters}
                className="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                <FilterX className="h-3.5 w-3.5" />
                Clear filters
              </button>
            )}
          </div>
        ) : (
          <ul className="divide-y divide-slate-100 dark:divide-slate-800/70">
            {visibleTickets.map((ticket) => {
              const customer = customerMap.get(ticket.customerId);
              const agent = ticket.assignedAgentId
                ? agentMap.get(ticket.assignedAgentId)
                : null;
              const isSelected = ticket.id === selectedTicketId;
              const isHighOrUrgent =
                ticket.priority === 'Urgent' || ticket.priority === 'High';

              return (
                <li key={ticket.id}>
                  <button
                    type="button"
                    onClick={() => selectTicket(ticket.id)}
                    className={cn(
                      'w-full px-4 py-3.5 text-left transition focus:outline-none',
                      isSelected
                        ? 'bg-indigo-50/60 dark:bg-indigo-500/10'
                        : 'hover:bg-slate-50/80 dark:hover:bg-slate-800/40',
                    )}
                  >
                    {/* Row 1: Customer + Time */}
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex min-w-0 items-center gap-2">
                        {ticket.isUnread && (
                          <span
                            className="h-2 w-2 shrink-0 rounded-full bg-indigo-600 dark:bg-indigo-400"
                            title="Unread"
                          />
                        )}
                        <span
                          className={cn(
                            'truncate text-xs',
                            ticket.isUnread
                              ? 'font-semibold text-slate-900 dark:text-white'
                              : 'font-medium text-slate-700 dark:text-slate-200',
                          )}
                        >
                          {customer?.name ?? 'Customer'}
                        </span>
                      </div>
                      <span className="shrink-0 text-[11px] text-slate-400 dark:text-slate-500">
                        {formatRelativeTime(ticket.updatedAt)}
                      </span>
                    </div>

                    {/* Row 2: Subject */}
                    <p
                      className={cn(
                        'mt-1 line-clamp-1 text-[13px]',
                        ticket.isUnread
                          ? 'font-semibold text-slate-900 dark:text-white'
                          : 'font-medium text-slate-800 dark:text-slate-200',
                      )}
                    >
                      {ticket.subject}
                    </p>

                    {/* Row 3: 1-line Preview */}
                    <p className="mt-0.5 line-clamp-1 text-xs text-slate-500 dark:text-slate-400">
                      {ticket.preview}
                    </p>

                    {/* Row 4: Quiet Metadata */}
                    <div className="mt-2 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 text-[11px]">
                        <span className="font-mono text-slate-400 dark:text-slate-500">
                          {ticket.id}
                        </span>
                        <span className="inline-flex items-center gap-1 text-slate-600 dark:text-slate-300">
                          <span
                            className={cn(
                              'h-1.5 w-1.5 rounded-full',
                              STATUS_DOT_STYLES[ticket.status],
                            )}
                          />
                          {ticket.status}
                        </span>
                        {isHighOrUrgent ? (
                          <span
                            className={cn(
                              'rounded px-1.5 py-0.5 text-[10px] font-medium',
                              PRIORITY_BADGE_STYLES[ticket.priority],
                            )}
                          >
                            {ticket.priority}
                          </span>
                        ) : (
                          <span
                            className={cn(
                              'text-[11px]',
                              PRIORITY_TEXT_STYLES[ticket.priority],
                            )}
                          >
                            {ticket.priority}
                          </span>
                        )}
                      </div>

                      {agent && (
                        <span
                          className={cn(
                            'flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[9px] font-semibold',
                            agent.avatarColor,
                          )}
                          title={`Assigned to ${agent.name}`}
                        >
                          {agent.avatarInitials}
                        </span>
                      )}
                    </div>
                  </button>
                </li>
              );
            })}
          </ul>
        )}

        {hasMore && (
          <div className="border-t border-slate-100 p-3 dark:border-slate-800">
            <button
              type="button"
              onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
              className="w-full rounded-lg py-1.5 text-xs font-medium text-slate-500 transition hover:bg-slate-100 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-800"
            >
              Show {filteredTickets.length - visibleCount} more
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
