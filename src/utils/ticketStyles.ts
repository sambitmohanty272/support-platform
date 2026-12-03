import type {
  AgentAvailability,
  TicketPriority,
  TicketStatus,
} from '../types';

export const TICKET_STATUSES: TicketStatus[] = [
  'Open',
  'In Progress',
  'Waiting for Customer',
  'Resolved',
  'Closed',
];

export const TICKET_PRIORITIES: TicketPriority[] = [
  'Low',
  'Medium',
  'High',
  'Urgent',
];

export const PRIORITY_WEIGHT: Record<TicketPriority, number> = {
  Urgent: 4,
  High: 3,
  Medium: 2,
  Low: 1,
};

export const STATUS_BADGE_STYLES: Record<TicketStatus, string> = {
  Open: 'bg-blue-50/80 text-blue-700 dark:bg-blue-500/15 dark:text-blue-300',
  'In Progress':
    'bg-violet-50/80 text-violet-700 dark:bg-violet-500/15 dark:text-violet-300',
  'Waiting for Customer':
    'bg-amber-50/80 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300',
  Resolved:
    'bg-emerald-50/80 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300',
  Closed:
    'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400',
};

export const STATUS_DOT_STYLES: Record<TicketStatus, string> = {
  Open: 'bg-blue-500',
  'In Progress': 'bg-violet-500',
  'Waiting for Customer': 'bg-amber-500',
  Resolved: 'bg-emerald-500',
  Closed: 'bg-slate-400',
};

export const PRIORITY_BADGE_STYLES: Record<TicketPriority, string> = {
  Low: 'bg-slate-100/80 text-slate-600 dark:bg-slate-800 dark:text-slate-400',
  Medium:
    'bg-sky-50/80 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300',
  High: 'bg-orange-50/90 text-orange-700 dark:bg-orange-500/15 dark:text-orange-300',
  Urgent:
    'bg-rose-50 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300',
};

export const PRIORITY_TEXT_STYLES: Record<TicketPriority, string> = {
  Low: 'text-slate-500 dark:text-slate-400',
  Medium: 'text-sky-600 dark:text-sky-400',
  High: 'text-orange-600 dark:text-orange-400',
  Urgent: 'text-rose-600 dark:text-rose-400',
};

export const AVAILABILITY_DOT_STYLES: Record<AgentAvailability, string> = {
  Online: 'bg-emerald-500',
  Busy: 'bg-amber-500',
  Offline: 'bg-slate-400',
};
