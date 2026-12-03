import { lazy, Suspense, useEffect } from 'react';
import { Toaster } from 'sonner';
import { CustomerProfile } from './components/customer-profile/CustomerProfile';
import { TicketInbox } from './components/inbox/TicketInbox';
import { TopNav } from './components/layout/TopNav';
import { TicketDetails } from './components/ticket-details/TicketDetails';
import { useFilteredTickets } from './hooks/useFilteredTickets';
import { useSupportStore } from './store/useSupportStore';
import { cn } from './utils/cn';

const DashboardOverview = lazy(() =>
  import('./components/dashboard/DashboardOverview').then((m) => ({
    default: m.DashboardOverview,
  })),
);

export function App() {
  const darkMode = useSupportStore((s) => s.darkMode);
  const activeView = useSupportStore((s) => s.activeView);
  const mobilePane = useSupportStore((s) => s.mobilePane);
  const selectedTicketId = useSupportStore((s) => s.selectedTicketId);
  const selectTicket = useSupportStore((s) => s.selectTicket);
  const filteredTickets = useFilteredTickets();

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [darkMode]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (activeView !== 'inbox') return;
      const target = e.target as HTMLElement | null;
      const isEditable =
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA' ||
        target?.tagName === 'SELECT' ||
        target?.isContentEditable;
      if (isEditable || filteredTickets.length === 0) return;

      if (e.key === 'j' || e.key === 'k') {
        e.preventDefault();
        const currentIndex = filteredTickets.findIndex(
          (t) => t.id === selectedTicketId,
        );
        const nextIndex =
          e.key === 'j'
            ? Math.min(filteredTickets.length - 1, currentIndex + 1)
            : Math.max(0, currentIndex <= 0 ? 0 : currentIndex - 1);
        const targetTicket = filteredTickets[nextIndex];
        if (targetTicket) {
          selectTicket(targetTicket.id);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeView, filteredTickets, selectedTicketId, selectTicket]);

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <TopNav />

      {activeView === 'dashboard' ? (
        <Suspense
          fallback={
            <div className="flex-1 overflow-y-auto bg-slate-50/70 p-5 sm:p-8 dark:bg-slate-950">
              <div className="mx-auto max-w-6xl animate-pulse space-y-6">
                <div className="space-y-2">
                  <div className="h-5 w-28 rounded bg-slate-200 dark:bg-slate-800" />
                  <div className="h-3 w-64 rounded bg-slate-200/70 dark:bg-slate-800/70" />
                </div>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <div
                      key={n}
                      className="h-24 rounded-xl border border-slate-200/80 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
                    />
                  ))}
                </div>
                <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
                  <div className="h-64 rounded-xl border border-slate-200/80 bg-white lg:col-span-5 dark:border-slate-800 dark:bg-slate-900" />
                  <div className="h-64 rounded-xl border border-slate-200/80 bg-white lg:col-span-4 dark:border-slate-800 dark:bg-slate-900" />
                  <div className="h-64 rounded-xl border border-slate-200/80 bg-white lg:col-span-3 dark:border-slate-800 dark:bg-slate-900" />
                </div>
              </div>
            </div>
          }
        >
          <DashboardOverview />
        </Suspense>
      ) : (
        <main className="flex min-h-0 flex-1 overflow-hidden">
          {/* Pane 1: Ticket Inbox */}
          <div
            className={cn(
              'h-full w-full shrink-0 lg:block lg:w-[320px] xl:w-[340px]',
              mobilePane === 'inbox' ? 'block' : 'hidden',
            )}
          >
            <TicketInbox />
          </div>

          {/* Pane 2: Ticket Details */}
          <div
            className={cn(
              'h-full min-w-0 flex-1 lg:block',
              mobilePane === 'details' ? 'block' : 'hidden',
              mobilePane === 'customer' && 'lg:hidden xl:block',
            )}
          >
            <TicketDetails />
          </div>

          {/* Pane 3: Customer Information */}
          <div
            className={cn(
              'h-full w-full shrink-0 xl:block xl:w-[300px]',
              mobilePane === 'customer' ? 'block lg:flex-1 xl:flex-none' : 'hidden',
            )}
          >
            <CustomerProfile />
          </div>
        </main>
      )}

      <Toaster
        position="bottom-right"
        richColors
        theme={darkMode ? 'dark' : 'light'}
      />
    </div>
  );
}

export default App;
