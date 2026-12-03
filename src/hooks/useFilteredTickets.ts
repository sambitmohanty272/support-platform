import { useMemo } from 'react';
import { useSupportStore } from '../store/useSupportStore';
import { PRIORITY_WEIGHT } from '../utils/ticketStyles';

export function useFilteredTickets() {
  const tickets = useSupportStore((s) => s.tickets);
  const customers = useSupportStore((s) => s.customers);
  const filters = useSupportStore((s) => s.filters);

  return useMemo(() => {
    const customerMap = new Map(customers.map((c) => [c.id, c]));
    const query = filters.search.trim().toLowerCase();

    const filtered = tickets.filter((ticket) => {
      if (filters.status !== 'All' && ticket.status !== filters.status) {
        return false;
      }
      if (filters.priority !== 'All' && ticket.priority !== filters.priority) {
        return false;
      }
      if (filters.assignedAgentId === 'Unassigned') {
        if (ticket.assignedAgentId !== null) return false;
      } else if (
        filters.assignedAgentId !== 'All' &&
        ticket.assignedAgentId !== filters.assignedAgentId
      ) {
        return false;
      }

      if (query) {
        const customer = customerMap.get(ticket.customerId);
        const haystack = [
          ticket.id,
          ticket.subject,
          ticket.preview,
          ticket.tags.join(' '),
          customer?.name ?? '',
          customer?.company ?? '',
          customer?.email ?? '',
        ]
          .join(' ')
          .toLowerCase();

        if (!haystack.includes(query)) return false;
      }

      return true;
    });

    return filtered.sort((a, b) => {
      if (filters.sortBy === 'priority') {
        const diff = PRIORITY_WEIGHT[b.priority] - PRIORITY_WEIGHT[a.priority];
        if (diff !== 0) return diff;
        return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
      }
      if (filters.sortBy === 'oldest') {
        return new Date(a.updatedAt).getTime() - new Date(b.updatedAt).getTime();
      }
      return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
    });
  }, [tickets, customers, filters]);
}
