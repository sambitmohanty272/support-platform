export type TicketStatus =
  | 'Open'
  | 'In Progress'
  | 'Waiting for Customer'
  | 'Resolved'
  | 'Closed';

export type TicketPriority = 'Low' | 'Medium' | 'High' | 'Urgent';

export type MessageSenderType =
  | 'customer'
  | 'agent'
  | 'internal_note'
  | 'system';

export type ActivityType =
  | 'created'
  | 'assigned'
  | 'priority_changed'
  | 'replied'
  | 'internal_note'
  | 'status_changed'
  | 'resolved'
  | 'reopened'
  | 'closed';

export type AgentAvailability = 'Online' | 'Busy' | 'Offline';

export type TicketChannel = 'Email' | 'Chat' | 'Web Portal' | 'API';

export interface Attachment {
  id: string;
  name: string;
  size: string;
  mimeType: string;
}

export interface MessageReaction {
  emoji: string;
  count: number;
  reactedByCurrentAgent?: boolean;
}

export interface TicketMessage {
  id: string;
  ticketId: string;
  senderType: MessageSenderType;
  senderId?: string;
  senderName: string;
  senderInitials?: string;
  body: string;
  createdAt: string;
  attachments?: Attachment[];
  reactions?: MessageReaction[];
}

export interface ActivityEvent {
  id: string;
  ticketId: string;
  type: ActivityType;
  actorName: string;
  description: string;
  timestamp: string;
  metadata?: {
    from?: string;
    to?: string;
  };
}

export interface Agent {
  id: string;
  name: string;
  email: string;
  role: string;
  avatarInitials: string;
  avatarColor: string;
  availability: AgentAvailability;
}

export interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
  company: string;
  plan: 'Starter' | 'Growth' | 'Enterprise';
  customerSince: string;
  avatarInitials: string;
  avatarColor: string;
  tags: string[];
  location: string;
}

export interface Ticket {
  id: string;
  subject: string;
  preview: string;
  status: TicketStatus;
  priority: TicketPriority;
  customerId: string;
  assignedAgentId: string | null;
  channel: TicketChannel;
  tags: string[];
  isUnread: boolean;
  createdAt: string;
  updatedAt: string;
  firstResponseAt: string | null;
  slaDueAt: string;
  resolvedAt: string | null;
  messages: TicketMessage[];
  activities: ActivityEvent[];
}

export type SortOption = 'latest' | 'oldest' | 'priority';

export interface TicketFilters {
  search: string;
  status: TicketStatus | 'All';
  priority: TicketPriority | 'All';
  assignedAgentId: string | 'All' | 'Unassigned';
  sortBy: SortOption;
}

export interface SavedFilterPreset {
  id: string;
  name: string;
  filters: Partial<TicketFilters>;
}

export interface CannedResponse {
  id: string;
  title: string;
  category: string;
  body: string;
}

export type ActiveWorkspaceView = 'inbox' | 'dashboard';
export type MobilePane = 'inbox' | 'details' | 'customer';
