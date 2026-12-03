import {
  AlertTriangle,
  CheckCircle2,
  Lock,
  MessageSquare,
  PlusCircle,
  RefreshCw,
  RotateCcw,
  UserCheck,
  XCircle,
} from 'lucide-react';
import type { ActivityEvent, ActivityType } from '../../types';
import { cn } from '../../utils/cn';
import { formatFullDate, formatRelativeTime } from '../../utils/formatters';

interface ActivityTimelineProps {
  activities: ActivityEvent[];
}

const ACTIVITY_META: Record<
  ActivityType,
  { icon: typeof PlusCircle; dotClass: string }
> = {
  created: {
    icon: PlusCircle,
    dotClass: 'bg-blue-50 text-blue-600 dark:bg-blue-500/15 dark:text-blue-400',
  },
  assigned: {
    icon: UserCheck,
    dotClass:
      'bg-indigo-50 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-400',
  },
  priority_changed: {
    icon: AlertTriangle,
    dotClass:
      'bg-orange-50 text-orange-600 dark:bg-orange-500/15 dark:text-orange-400',
  },
  replied: {
    icon: MessageSquare,
    dotClass:
      'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400',
  },
  internal_note: {
    icon: Lock,
    dotClass:
      'bg-amber-50 text-amber-600 dark:bg-amber-500/15 dark:text-amber-400',
  },
  status_changed: {
    icon: RefreshCw,
    dotClass:
      'bg-violet-50 text-violet-600 dark:bg-violet-500/15 dark:text-violet-400',
  },
  resolved: {
    icon: CheckCircle2,
    dotClass:
      'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400',
  },
  reopened: {
    icon: RotateCcw,
    dotClass: 'bg-sky-50 text-sky-600 dark:bg-sky-500/15 dark:text-sky-400',
  },
  closed: {
    icon: XCircle,
    dotClass:
      'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400',
  },
};

export function ActivityTimeline({ activities }: ActivityTimelineProps) {
  const ordered = [...activities].sort(
    (a, b) =>
      new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime(),
  );

  if (ordered.length === 0) {
    return (
      <div className="p-8 text-center text-xs text-slate-500 dark:text-slate-400">
        No activity recorded yet.
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl p-5 sm:p-6">
      <ol className="relative space-y-4 border-l border-slate-200/80 pl-6 dark:border-slate-800">
        {ordered.map((event) => {
          const meta = ACTIVITY_META[event.type];
          const Icon = meta.icon;

          return (
            <li key={event.id} className="relative">
              <span
                className={cn(
                  'absolute -left-[35px] flex h-6 w-6 items-center justify-center rounded-full ring-4 ring-slate-50 dark:ring-slate-950',
                  meta.dotClass,
                )}
              >
                <Icon className="h-3.5 w-3.5" />
              </span>

              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <p className="text-xs text-slate-700 dark:text-slate-200">
                  <span className="font-semibold text-slate-900 dark:text-white">
                    {event.actorName}
                  </span>{' '}
                  <span className="text-slate-500 dark:text-slate-400">
                    — {event.description}
                  </span>
                </p>
                <time
                  dateTime={event.timestamp}
                  title={formatFullDate(event.timestamp)}
                  className="text-[11px] text-slate-400 dark:text-slate-500"
                >
                  {formatRelativeTime(event.timestamp)}
                </time>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
