import { useMemo } from 'react';
import { differenceInMinutes, isToday, parseISO } from 'date-fns';
import { HISTORICAL_TICKET_VOLUME } from '../data/mockData';
import { useSupportStore } from '../store/useSupportStore';
import { TICKET_PRIORITIES, TICKET_STATUSES } from '../utils/ticketStyles';

export function useDashboardMetrics() {
  const tickets = useSupportStore((s) => s.tickets);
  const agents = useSupportStore((s) => s.agents);

  return useMemo(() => {
    const openTickets = tickets.filter((t) => t.status === 'Open').length;
    const inProgressTickets = tickets.filter(
      (t) => t.status === 'In Progress',
    ).length;
    const highPriorityTickets = tickets.filter(
      (t) =>
        (t.priority === 'High' || t.priority === 'Urgent') &&
        t.status !== 'Resolved' &&
        t.status !== 'Closed',
    ).length;
    const waitingForCustomer = tickets.filter(
      (t) => t.status === 'Waiting for Customer',
    ).length;
    const resolvedToday = tickets.filter(
      (t) =>
        (t.status === 'Resolved' || t.status === 'Closed') &&
        t.resolvedAt &&
        isToday(parseISO(t.resolvedAt)),
    ).length;

    const responseMinutesList = tickets
      .filter((t) => t.firstResponseAt !== null)
      .map((t) =>
        Math.max(
          1,
          differenceInMinutes(
            parseISO(t.firstResponseAt!),
            parseISO(t.createdAt),
          ),
        ),
      );

    const avgResponseMinutes =
      responseMinutesList.length > 0
        ? Math.round(
            responseMinutesList.reduce((sum, m) => sum + m, 0) /
              responseMinutesList.length,
          )
        : 0;

    const unreadCount = tickets.filter((t) => t.isUnread).length;

    const statusDistribution = TICKET_STATUSES.map((status) => ({
      name: status,
      count: tickets.filter((t) => t.status === status).length,
    }));

    const priorityDistribution = TICKET_PRIORITIES.map((priority) => ({
      name: priority,
      count: tickets.filter((t) => t.priority === priority).length,
    }));

    const todayCreated = tickets.filter((t) =>
      isToday(parseISO(t.createdAt)),
    ).length;

    const volumeTrend = [
      ...HISTORICAL_TICKET_VOLUME,
      {
        day: 'Today',
        created: todayCreated,
        resolved: resolvedToday,
      },
    ];

    const agentWorkload = agents.map((agent) => ({
      id: agent.id,
      name: agent.name.split(' ')[0],
      fullName: agent.name,
      availability: agent.availability,
      active: tickets.filter(
        (t) =>
          t.assignedAgentId === agent.id &&
          t.status !== 'Resolved' &&
          t.status !== 'Closed',
      ).length,
      resolved: tickets.filter(
        (t) =>
          t.assignedAgentId === agent.id &&
          (t.status === 'Resolved' || t.status === 'Closed'),
      ).length,
    }));

    return {
      totalTickets: tickets.length,
      openTickets,
      inProgressTickets,
      highPriorityTickets,
      waitingForCustomer,
      resolvedToday,
      avgResponseMinutes,
      unreadCount,
      statusDistribution,
      priorityDistribution,
      volumeTrend,
      agentWorkload,
    };
  }, [tickets, agents]);
}
