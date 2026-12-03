import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import {
  CURRENT_AGENT_ID,
  DEFAULT_SAVED_FILTERS,
  SEED_AGENTS,
  SEED_CUSTOMERS,
  SEED_TICKETS,
} from '../data/mockData';
import type {
  ActiveWorkspaceView,
  ActivityEvent,
  Agent,
  AgentAvailability,
  Attachment,
  Customer,
  MobilePane,
  SavedFilterPreset,
  Ticket,
  TicketFilters,
  TicketMessage,
  TicketPriority,
  TicketStatus,
} from '../types';

const DEFAULT_FILTERS: TicketFilters = {
  search: '',
  status: 'All',
  priority: 'All',
  assignedAgentId: 'All',
  sortBy: 'latest',
};

function makeId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

interface SupportState {
  tickets: Ticket[];
  customers: Customer[];
  agents: Agent[];
  currentAgentId: string;
  selectedTicketId: string | null;
  activeView: ActiveWorkspaceView;
  mobilePane: MobilePane;
  filters: TicketFilters;
  savedFilters: SavedFilterPreset[];
  darkMode: boolean;

  // Navigation & UI
  selectTicket: (ticketId: string) => void;
  setActiveView: (view: ActiveWorkspaceView) => void;
  setMobilePane: (pane: MobilePane) => void;
  toggleDarkMode: () => void;

  // Filtering
  setFilters: (partial: Partial<TicketFilters>) => void;
  resetFilters: () => void;
  applySavedFilter: (preset: SavedFilterPreset) => void;
  saveCurrentFilter: (name: string) => void;
  deleteSavedFilter: (id: string) => void;

  // Agent
  setAgentAvailability: (
    agentId: string,
    availability: AgentAvailability,
  ) => void;

  // Ticket mutations
  addTicketReply: (
    ticketId: string,
    body: string,
    mode: 'reply' | 'internal_note',
    attachments?: Attachment[],
  ) => void;
  changeTicketStatus: (ticketId: string, newStatus: TicketStatus) => void;
  changeTicketPriority: (ticketId: string, newPriority: TicketPriority) => void;
  assignTicketAgent: (ticketId: string, agentId: string | null) => void;
  toggleTicketUnread: (ticketId: string) => void;
  toggleMessageReaction: (
    ticketId: string,
    messageId: string,
    emoji: string,
  ) => void;
  createTicket: (payload: {
    customerId: string;
    subject: string;
    body: string;
    priority: TicketPriority;
    channel: Ticket['channel'];
  }) => Ticket;

  // Customer tags
  addCustomerTag: (customerId: string, tag: string) => void;
  removeCustomerTag: (customerId: string, tag: string) => void;

  // Real-time simulation & reset
  simulateIncomingMessage: () => { ticketId: string; customerName: string } | null;
  resetDemoData: () => void;
}

export const useSupportStore = create<SupportState>()(
  persist(
    (set, get) => ({
      tickets: SEED_TICKETS,
      customers: SEED_CUSTOMERS,
      agents: SEED_AGENTS,
      currentAgentId: CURRENT_AGENT_ID,
      selectedTicketId: SEED_TICKETS[0]?.id ?? null,
      activeView: 'inbox',
      mobilePane: 'inbox',
      filters: DEFAULT_FILTERS,
      savedFilters: DEFAULT_SAVED_FILTERS,
      darkMode: false,

      selectTicket: (ticketId) =>
        set((state) => ({
          selectedTicketId: ticketId,
          activeView: 'inbox',
          mobilePane: 'details',
          tickets: state.tickets.map((t) =>
            t.id === ticketId && t.isUnread ? { ...t, isUnread: false } : t,
          ),
        })),

      setActiveView: (view) => set({ activeView: view }),

      setMobilePane: (pane) => set({ mobilePane: pane }),

      toggleDarkMode: () => set((state) => ({ darkMode: !state.darkMode })),

      setFilters: (partial) =>
        set((state) => ({
          filters: { ...state.filters, ...partial },
        })),

      resetFilters: () => set({ filters: DEFAULT_FILTERS }),

      applySavedFilter: (preset) =>
        set((state) => ({
          filters: {
            ...DEFAULT_FILTERS,
            ...preset.filters,
            search: state.filters.search,
            sortBy: state.filters.sortBy,
          },
        })),

      saveCurrentFilter: (name) => {
        const trimmed = name.trim();
        if (!trimmed) return;
        const { filters, savedFilters } = get();
        const newPreset: SavedFilterPreset = {
          id: makeId('preset'),
          name: trimmed,
          filters: {
            status: filters.status,
            priority: filters.priority,
            assignedAgentId: filters.assignedAgentId,
          },
        };
        set({ savedFilters: [...savedFilters, newPreset] });
      },

      deleteSavedFilter: (id) =>
        set((state) => ({
          savedFilters: state.savedFilters.filter((p) => p.id !== id),
        })),

      setAgentAvailability: (agentId, availability) =>
        set((state) => ({
          agents: state.agents.map((a) =>
            a.id === agentId ? { ...a, availability } : a,
          ),
        })),

      addTicketReply: (ticketId, body, mode, attachments) => {
        const trimmed = body.trim();
        if (!trimmed) return;

        const { agents, currentAgentId } = get();
        const currentAgent =
          agents.find((a) => a.id === currentAgentId) ?? agents[0];
        const timestamp = new Date().toISOString();

        const newMessage: TicketMessage = {
          id: makeId('msg'),
          ticketId,
          senderType: mode === 'internal_note' ? 'internal_note' : 'agent',
          senderId: currentAgent.id,
          senderName: currentAgent.name,
          senderInitials: currentAgent.avatarInitials,
          body: trimmed,
          createdAt: timestamp,
          attachments: attachments && attachments.length > 0 ? attachments : undefined,
        };

        const newActivity: ActivityEvent = {
          id: makeId('act'),
          ticketId,
          type: mode === 'internal_note' ? 'internal_note' : 'replied',
          actorName: currentAgent.name,
          description:
            mode === 'internal_note'
              ? 'Added an internal note'
              : 'Sent a reply to customer',
          timestamp,
        };

        set((state) => ({
          tickets: state.tickets.map((t) => {
            if (t.id !== ticketId) return t;
            const isPublicReply = mode === 'reply';
            return {
              ...t,
              preview: isPublicReply ? trimmed : t.preview,
              updatedAt: timestamp,
              firstResponseAt:
                isPublicReply && !t.firstResponseAt ? timestamp : t.firstResponseAt,
              isUnread: false,
              messages: [...t.messages, newMessage],
              activities: [...t.activities, newActivity],
            };
          }),
        }));
      },

      changeTicketStatus: (ticketId, newStatus) => {
        const { agents, currentAgentId, tickets } = get();
        const ticket = tickets.find((t) => t.id === ticketId);
        if (!ticket || ticket.status === newStatus) return;

        const currentAgent =
          agents.find((a) => a.id === currentAgentId) ?? agents[0];
        const timestamp = new Date().toISOString();
        const prevStatus = ticket.status;

        const wasTerminal = prevStatus === 'Resolved' || prevStatus === 'Closed';
        const isNowTerminal =
          newStatus === 'Resolved' || newStatus === 'Closed';

        let activityType: ActivityEvent['type'] = 'status_changed';
        if (newStatus === 'Resolved') activityType = 'resolved';
        else if (newStatus === 'Closed') activityType = 'closed';
        else if (wasTerminal && !isNowTerminal) activityType = 'reopened';

        const sysMessage: TicketMessage = {
          id: makeId('msg-sys'),
          ticketId,
          senderType: 'system',
          senderName: currentAgent.name,
          body: `Status changed from ${prevStatus} to ${newStatus}.`,
          createdAt: timestamp,
        };

        const newActivity: ActivityEvent = {
          id: makeId('act'),
          ticketId,
          type: activityType,
          actorName: currentAgent.name,
          description:
            activityType === 'reopened'
              ? `Reopened ticket (${prevStatus} → ${newStatus})`
              : `Changed status from ${prevStatus} to ${newStatus}`,
          timestamp,
          metadata: { from: prevStatus, to: newStatus },
        };

        set((state) => ({
          tickets: state.tickets.map((t) => {
            if (t.id !== ticketId) return t;
            return {
              ...t,
              status: newStatus,
              updatedAt: timestamp,
              resolvedAt: isNowTerminal
                ? (t.resolvedAt ?? timestamp)
                : null,
              messages: [...t.messages, sysMessage],
              activities: [...t.activities, newActivity],
            };
          }),
        }));
      },

      changeTicketPriority: (ticketId, newPriority) => {
        const { agents, currentAgentId, tickets } = get();
        const ticket = tickets.find((t) => t.id === ticketId);
        if (!ticket || ticket.priority === newPriority) return;

        const currentAgent =
          agents.find((a) => a.id === currentAgentId) ?? agents[0];
        const timestamp = new Date().toISOString();
        const prevPriority = ticket.priority;

        const sysMessage: TicketMessage = {
          id: makeId('msg-sys'),
          ticketId,
          senderType: 'system',
          senderName: currentAgent.name,
          body: `Priority changed from ${prevPriority} to ${newPriority}.`,
          createdAt: timestamp,
        };

        const newActivity: ActivityEvent = {
          id: makeId('act'),
          ticketId,
          type: 'priority_changed',
          actorName: currentAgent.name,
          description: `Changed priority from ${prevPriority} to ${newPriority}`,
          timestamp,
          metadata: { from: prevPriority, to: newPriority },
        };

        set((state) => ({
          tickets: state.tickets.map((t) =>
            t.id === ticketId
              ? {
                  ...t,
                  priority: newPriority,
                  updatedAt: timestamp,
                  messages: [...t.messages, sysMessage],
                  activities: [...t.activities, newActivity],
                }
              : t,
          ),
        }));
      },

      assignTicketAgent: (ticketId, agentId) => {
        const { agents, currentAgentId, tickets } = get();
        const ticket = tickets.find((t) => t.id === ticketId);
        if (!ticket || ticket.assignedAgentId === agentId) return;

        const currentAgent =
          agents.find((a) => a.id === currentAgentId) ?? agents[0];
        const targetAgent = agentId
          ? agents.find((a) => a.id === agentId)
          : null;
        const targetName = targetAgent ? targetAgent.name : 'Unassigned';
        const prevName = ticket.assignedAgentId
          ? (agents.find((a) => a.id === ticket.assignedAgentId)?.name ??
            'Unassigned')
          : 'Unassigned';
        const timestamp = new Date().toISOString();

        const sysMessage: TicketMessage = {
          id: makeId('msg-sys'),
          ticketId,
          senderType: 'system',
          senderName: currentAgent.name,
          body: targetAgent
            ? `Assigned ticket to ${targetName}.`
            : 'Ticket unassigned.',
          createdAt: timestamp,
        };

        const newActivity: ActivityEvent = {
          id: makeId('act'),
          ticketId,
          type: 'assigned',
          actorName: currentAgent.name,
          description: targetAgent
            ? `Assigned ticket to ${targetName}`
            : `Unassigned ticket (was ${prevName})`,
          timestamp,
          metadata: { from: prevName, to: targetName },
        };

        set((state) => ({
          tickets: state.tickets.map((t) =>
            t.id === ticketId
              ? {
                  ...t,
                  assignedAgentId: agentId,
                  updatedAt: timestamp,
                  messages: [...t.messages, sysMessage],
                  activities: [...t.activities, newActivity],
                }
              : t,
          ),
        }));
      },

      toggleTicketUnread: (ticketId) =>
        set((state) => ({
          tickets: state.tickets.map((t) =>
            t.id === ticketId ? { ...t, isUnread: !t.isUnread } : t,
          ),
        })),

      toggleMessageReaction: (ticketId, messageId, emoji) =>
        set((state) => ({
          tickets: state.tickets.map((t) => {
            if (t.id !== ticketId) return t;
            return {
              ...t,
              messages: t.messages.map((m) => {
                if (m.id !== messageId) return m;
                const existing = m.reactions ?? [];
                const found = existing.find((r) => r.emoji === emoji);
                let nextReactions;
                if (found) {
                  if (found.reactedByCurrentAgent) {
                    nextReactions = existing
                      .map((r) =>
                        r.emoji === emoji
                          ? {
                              ...r,
                              count: r.count - 1,
                              reactedByCurrentAgent: false,
                            }
                          : r,
                      )
                      .filter((r) => r.count > 0);
                  } else {
                    nextReactions = existing.map((r) =>
                      r.emoji === emoji
                        ? {
                            ...r,
                            count: r.count + 1,
                            reactedByCurrentAgent: true,
                          }
                        : r,
                    );
                  }
                } else {
                  nextReactions = [
                    ...existing,
                    { emoji, count: 1, reactedByCurrentAgent: true },
                  ];
                }
                return { ...m, reactions: nextReactions };
              }),
            };
          }),
        })),

      createTicket: ({ customerId, subject, body, priority, channel }) => {
        const { customers, tickets, currentAgentId } = get();
        const customer =
          customers.find((c) => c.id === customerId) ?? customers[0];
        const maxNum = tickets.reduce((acc, t) => {
          const num = parseInt(t.id.replace('TKT-', ''), 10);
          return Number.isNaN(num) ? acc : Math.max(acc, num);
        }, 1042);
        const ticketId = `TKT-${maxNum + 1}`;
        const timestamp = new Date().toISOString();
        const slaHours =
          priority === 'Urgent' ? 1 : priority === 'High' ? 4 : 12;
        const slaDueAt = new Date(
          Date.now() + slaHours * 3_600_000,
        ).toISOString();

        const newTicket: Ticket = {
          id: ticketId,
          subject: subject.trim(),
          preview: body.trim(),
          status: 'Open',
          priority,
          customerId: customer.id,
          assignedAgentId: currentAgentId,
          channel,
          tags: [channel.toLowerCase().replace(/\s+/g, '-')],
          isUnread: false,
          createdAt: timestamp,
          updatedAt: timestamp,
          firstResponseAt: null,
          slaDueAt,
          resolvedAt: null,
          messages: [
            {
              id: makeId('msg'),
              ticketId,
              senderType: 'customer',
              senderId: customer.id,
              senderName: customer.name,
              senderInitials: customer.avatarInitials,
              body: body.trim(),
              createdAt: timestamp,
            },
          ],
          activities: [
            {
              id: makeId('act'),
              ticketId,
              type: 'created',
              actorName: customer.name,
              description: `Created ticket via ${channel} with ${priority} priority`,
              timestamp,
            },
          ],
        };

        set((state) => ({
          tickets: [newTicket, ...state.tickets],
          selectedTicketId: ticketId,
          activeView: 'inbox',
          mobilePane: 'details',
        }));

        return newTicket;
      },

      addCustomerTag: (customerId, tag) => {
        const clean = tag.trim();
        if (!clean) return;
        set((state) => ({
          customers: state.customers.map((c) =>
            c.id === customerId && !c.tags.includes(clean)
              ? { ...c, tags: [...c.tags, clean] }
              : c,
          ),
        }));
      },

      removeCustomerTag: (customerId, tag) =>
        set((state) => ({
          customers: state.customers.map((c) =>
            c.id === customerId
              ? { ...c, tags: c.tags.filter((t) => t !== tag) }
              : c,
          ),
        })),

      simulateIncomingMessage: () => {
        const { tickets, customers } = get();
        const activeTickets = tickets.filter(
          (t) => t.status !== 'Closed' && t.status !== 'Resolved',
        );
        const target =
          activeTickets[Math.floor(Math.random() * activeTickets.length)] ??
          tickets[0];
        if (!target) return null;

        const customer = customers.find((c) => c.id === target.customerId);
        if (!customer) return null;

        const sampleFollowUps = [
          'Just checking in — we reproduced this again on staging two minutes ago. Any update on the fix?',
          'Also wanted to mention our QA team verified the error occurs across both Chrome and Edge.',
          'Thank you! Could you confirm once the workspace setting is propagated so we can re-test?',
        ];
        const body =
          sampleFollowUps[Math.floor(Math.random() * sampleFollowUps.length)];
        const timestamp = new Date().toISOString();

        const incomingMsg: TicketMessage = {
          id: makeId('msg'),
          ticketId: target.id,
          senderType: 'customer',
          senderId: customer.id,
          senderName: customer.name,
          senderInitials: customer.avatarInitials,
          body,
          createdAt: timestamp,
        };

        const activity: ActivityEvent = {
          id: makeId('act'),
          ticketId: target.id,
          type: 'status_changed',
          actorName: customer.name,
          description: 'Customer sent a new follow-up message',
          timestamp,
        };

        set((state) => ({
          tickets: state.tickets.map((t) =>
            t.id === target.id
              ? {
                  ...t,
                  preview: body,
                  updatedAt: timestamp,
                  isUnread: state.selectedTicketId !== target.id,
                  status:
                    t.status === 'Waiting for Customer' ? 'Open' : t.status,
                  messages: [...t.messages, incomingMsg],
                  activities: [...t.activities, activity],
                }
              : t,
          ),
        }));

        return { ticketId: target.id, customerName: customer.name };
      },

      resetDemoData: () =>
        set({
          tickets: SEED_TICKETS,
          customers: SEED_CUSTOMERS,
          agents: SEED_AGENTS,
          selectedTicketId: SEED_TICKETS[0]?.id ?? null,
          filters: DEFAULT_FILTERS,
          savedFilters: DEFAULT_SAVED_FILTERS,
        }),
    }),
    {
      name: 'ivtex-support-storage-v1',
      partialize: (state) => ({
        tickets: state.tickets,
        customers: state.customers,
        agents: state.agents,
        selectedTicketId: state.selectedTicketId,
        savedFilters: state.savedFilters,
        darkMode: state.darkMode,
      }),
    },
  ),
);
