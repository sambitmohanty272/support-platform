import {
  differenceInMinutes,
  format,
  formatDistanceToNowStrict,
  isToday,
  parseISO,
} from 'date-fns';

export function formatRelativeTime(isoDate: string): string {
  const date = parseISO(isoDate);
  const diffMins = differenceInMinutes(new Date(), date);

  if (diffMins < 1) return 'Just now';

  return formatDistanceToNowStrict(date, { addSuffix: true });
}

export function formatMessageTimestamp(isoDate: string): string {
  const date = parseISO(isoDate);
  if (isToday(date)) {
    return format(date, 'h:mm a');
  }
  return format(date, 'MMM d, h:mm a');
}

export function formatFullDate(isoDate: string): string {
  return format(parseISO(isoDate), 'MMM d, yyyy · h:mm a');
}

export function formatCustomerSince(isoDate: string): string {
  return format(parseISO(isoDate), 'MMM yyyy');
}

export function formatSlaCountdown(
  slaDueAt: string,
  status: string,
): { label: string; isBreached: boolean; isUrgent: boolean } {
  if (status === 'Resolved' || status === 'Closed') {
    return { label: 'SLA Met', isBreached: false, isUrgent: false };
  }

  const diffMins = differenceInMinutes(parseISO(slaDueAt), new Date());

  if (diffMins < 0) {
    const overdue = Math.abs(diffMins);
    const hrs = Math.floor(overdue / 60);
    const mins = overdue % 60;
    return {
      label: hrs > 0 ? `Overdue ${hrs}h ${mins}m` : `Overdue ${mins}m`,
      isBreached: true,
      isUrgent: true,
    };
  }

  const hrs = Math.floor(diffMins / 60);
  const mins = diffMins % 60;
  return {
    label: hrs > 0 ? `${hrs}h ${mins}m left` : `${mins}m left`,
    isBreached: false,
    isUrgent: diffMins <= 60,
  };
}

export function formatDurationMinutes(minutes: number): string {
  if (minutes < 60) {
    return `${Math.round(minutes)}m`;
  }
  const hrs = Math.floor(minutes / 60);
  const mins = Math.round(minutes % 60);
  return mins > 0 ? `${hrs}h ${mins}m` : `${hrs}h`;
}
