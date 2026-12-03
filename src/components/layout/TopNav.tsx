import { useEffect, useRef, useState } from 'react';
import {
  BarChart3,
  Inbox,
  Moon,
  MoreHorizontal,
  Plus,
  Radio,
  RotateCcw,
  Sun,
  Zap,
} from 'lucide-react';
import { toast } from 'sonner';
import { useDashboardMetrics } from '../../hooks/useDashboardMetrics';
import { useSupportStore } from '../../store/useSupportStore';
import type { AgentAvailability } from '../../types';
import { cn } from '../../utils/cn';
import { AVAILABILITY_DOT_STYLES } from '../../utils/ticketStyles';
import { ConfirmDialog } from './ConfirmDialog';
import { NewTicketModal } from './NewTicketModal';

const AVAILABILITIES: AgentAvailability[] = ['Online', 'Busy', 'Offline'];

export function TopNav() {
  const activeView = useSupportStore((s) => s.activeView);
  const setActiveView = useSupportStore((s) => s.setActiveView);
  const darkMode = useSupportStore((s) => s.darkMode);
  const toggleDarkMode = useSupportStore((s) => s.toggleDarkMode);
  const agents = useSupportStore((s) => s.agents);
  const currentAgentId = useSupportStore((s) => s.currentAgentId);
  const setAgentAvailability = useSupportStore((s) => s.setAgentAvailability);
  const simulateIncomingMessage = useSupportStore(
    (s) => s.simulateIncomingMessage,
  );
  const selectTicket = useSupportStore((s) => s.selectTicket);
  const resetDemoData = useSupportStore((s) => s.resetDemoData);

  const metrics = useDashboardMetrics();
  const [newTicketOpen, setNewTicketOpen] = useState(false);
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const currentAgent =
    agents.find((a) => a.id === currentAgentId) ?? agents[0];

  useEffect(() => {
    if (!menuOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    window.addEventListener('mousedown', handleClickOutside);
    return () => window.removeEventListener('mousedown', handleClickOutside);
  }, [menuOpen]);

  const handleSimulate = () => {
    setMenuOpen(false);
    const result = simulateIncomingMessage();
    if (!result) return;
    toast.info(`New reply from ${result.customerName}`, {
      description: `Updated ticket ${result.ticketId}`,
      action: {
        label: 'View',
        onClick: () => selectTicket(result.ticketId),
      },
    });
  };

  return (
    <>
      <header className="flex h-13 shrink-0 items-center justify-between gap-2 border-b border-slate-200/80 bg-white px-2.5 sm:px-4 dark:border-slate-800 dark:bg-slate-900">
        {/* Left: Brand + View Switcher */}
        <div className="flex min-w-0 items-center gap-2 sm:gap-4">
          <div className="flex shrink-0 items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-600 text-white">
              <Zap className="h-3.5 w-3.5" />
            </div>
            <span className="hidden text-sm font-semibold tracking-tight text-slate-900 min-[420px]:inline sm:hidden dark:text-white">
              Ivtex
            </span>
            <span className="hidden text-sm font-semibold tracking-tight text-slate-900 sm:inline dark:text-white">
              Ivtex Support
            </span>
          </div>

          <div className="hidden h-4 w-px bg-slate-200 sm:block dark:bg-slate-800" />

          <nav
            className="flex min-w-0 items-center gap-1"
            aria-label="Primary workspace views"
          >
            <button
              type="button"
              onClick={() => setActiveView('inbox')}
              className={cn(
                'inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-[11px] font-medium transition sm:px-2.5 sm:py-1.5 sm:text-xs',
                activeView === 'inbox'
                  ? 'bg-slate-100 text-slate-900 dark:bg-slate-800 dark:text-white'
                  : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/50 dark:hover:text-white',
              )}
            >
              <Inbox className="h-3.5 w-3.5 shrink-0" />
              <span>Inbox</span>
              {metrics.unreadCount > 0 && (
                <span className="rounded-full bg-indigo-600 px-1.5 py-0.5 text-[10px] font-semibold leading-none text-white">
                  {metrics.unreadCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setActiveView('dashboard')}
              className={cn(
                'inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-[11px] font-medium transition sm:px-2.5 sm:py-1.5 sm:text-xs',
                activeView === 'dashboard'
                  ? 'bg-slate-100 text-slate-900 dark:bg-slate-800 dark:text-white'
                  : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/50 dark:hover:text-white',
              )}
            >
              <BarChart3 className="h-3.5 w-3.5 shrink-0" />
              <span>Overview</span>
            </button>
          </nav>
        </div>

        {/* Right: Primary Action + Theme + Workspace Menu */}
        <div className="flex shrink-0 items-center gap-1 sm:gap-2">
          <button
            type="button"
            onClick={() => setNewTicketOpen(true)}
            aria-label="New ticket"
            title="New Ticket"
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-2 py-1.5 text-xs font-medium text-white transition hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-1 sm:px-3 dark:focus:ring-offset-slate-900"
          >
            <Plus className="h-3.5 w-3.5 shrink-0" />
            <span className="hidden sm:inline">New Ticket</span>
          </button>

          <button
            type="button"
            onClick={toggleDarkMode}
            title={darkMode ? 'Light mode' : 'Dark mode'}
            aria-label="Toggle dark mode"
            className="rounded-lg p-1.5 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
          >
            {darkMode ? (
              <Sun className="h-4 w-4" />
            ) : (
              <Moon className="h-4 w-4" />
            )}
          </button>

          {/* Agent & Workspace Options Menu */}
          <div className="relative" ref={menuRef}>
            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              aria-label="Workspace options"
              aria-expanded={menuOpen}
              className="flex items-center gap-2 rounded-lg border border-slate-200/80 px-2 py-1 text-xs font-medium text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <span className="relative flex h-5 w-5 items-center justify-center rounded-full bg-indigo-600 text-[10px] font-semibold text-white">
                {currentAgent.avatarInitials}
                <span
                  className={cn(
                    'absolute -bottom-0.5 -right-0.5 h-2 w-2 rounded-full ring-2 ring-white dark:ring-slate-900',
                    AVAILABILITY_DOT_STYLES[currentAgent.availability],
                  )}
                />
              </span>
              <MoreHorizontal className="h-3.5 w-3.5 text-slate-400" />
            </button>

            {menuOpen && (
              <div className="absolute right-0 z-30 mt-1.5 w-56 rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg dark:border-slate-700 dark:bg-slate-900">
                <div className="px-2.5 py-2">
                  <div className="text-xs font-semibold text-slate-900 dark:text-white">
                    {currentAgent.name}
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">
                    {currentAgent.role}
                  </div>
                  <div className="mt-2 flex gap-1">
                    {AVAILABILITIES.map((av) => (
                      <button
                        key={av}
                        type="button"
                        onClick={() => {
                          setAgentAvailability(currentAgent.id, av);
                          toast.success(`Status: ${av}`);
                        }}
                        className={cn(
                          'flex flex-1 items-center justify-center gap-1 rounded-md py-1 text-[11px] font-medium transition',
                          currentAgent.availability === av
                            ? 'bg-slate-100 text-slate-900 dark:bg-slate-800 dark:text-white'
                            : 'text-slate-500 hover:bg-slate-50 dark:text-slate-400 dark:hover:bg-slate-800/50',
                        )}
                      >
                        <span
                          className={cn(
                            'h-1.5 w-1.5 rounded-full',
                            AVAILABILITY_DOT_STYLES[av],
                          )}
                        />
                        {av}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="my-1 h-px bg-slate-100 dark:bg-slate-800" />

                <button
                  type="button"
                  onClick={handleSimulate}
                  className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs text-slate-700 transition hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  <Radio className="h-3.5 w-3.5 text-emerald-500" />
                  Simulate incoming reply
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    setResetConfirmOpen(true);
                  }}
                  className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs text-rose-600 transition hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-500/10"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Reset demo data
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      <NewTicketModal
        open={newTicketOpen}
        onClose={() => setNewTicketOpen(false)}
      />

      <ConfirmDialog
        open={resetConfirmOpen}
        title="Reset demo workspace?"
        description="This will restore all sample tickets, messages, activity timelines, and filters to their initial state."
        confirmLabel="Reset Data"
        variant="danger"
        onConfirm={() => {
          resetDemoData();
          setResetConfirmOpen(false);
          toast.success('Demo workspace restored');
        }}
        onCancel={() => setResetConfirmOpen(false)}
      />
    </>
  );
}
