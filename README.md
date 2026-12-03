# Ivtex Support — Customer Support Platform

A modern, responsive SaaS Customer Support Platform built for **Ivtex** using **React 19**, **TypeScript**, **Tailwind CSS v4**, **Zustand**, and **Recharts**. Support agents can triage incoming tickets, communicate with customers, collaborate via internal notes, manage ticket lifecycles with a live activity timeline, inspect customer context, and track operational metrics.

---

## Setup Instructions

### Prerequisites
- **Node.js** `18+` (or `20+` recommended)
- **npm** `9+`

### Installation & Running Locally

```bash
# 1. Clone the repository (or open the project folder)
cd support-platform

# 2. Install dependencies
npm install

# 3. Start the Vite development server
npm run dev
```

Open the local URL printed in the terminal (by default `http://localhost:5173`).

### Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Starts the Vite dev server with hot module replacement (HMR). |
| `npm run build` | Runs `tsc -b` type-checking and builds the production bundle into `dist/`. |
| `npm run preview` | Serves the production build locally for verification. |
| `npm run lint` | Runs ESLint across all TypeScript/TSX files. |

### Resetting Demo Data
All ticket, customer, filter, and theme changes are persisted automatically in `localStorage` under the key `ivtex-support-storage-v1`. To restore the original sample tickets at any time, open the top-right agent menu (`...`) and select **Reset demo data**.

---

## Architecture & State-Management Approach

### Component & Folder Architecture
The codebase is organized by feature domain and responsibility so UI components remain focused, reusable, and easy to maintain:

```text
src/
├── components/
│   ├── customer-profile/   # CustomerProfile.tsx (contact details, tags, past tickets, recent activity)
│   ├── dashboard/          # DashboardOverview.tsx (lazy-loaded KPIs, Recharts analytics, attention queue)
│   ├── inbox/              # TicketInbox.tsx (search, filters, saved presets, skeleton sync, pagination)
│   ├── layout/             # TopNav.tsx, ConfirmDialog.tsx, NewTicketModal.tsx
│   └── ticket-details/     # TicketDetails.tsx, ReplyComposer.tsx, ActivityTimeline.tsx
├── data/
│   └── mockData.ts         # Local seed data (agents, customers, tickets, canned responses, presets)
├── hooks/
│   ├── useDashboardMetrics.ts  # Memoized live KPIs & chart series derived from tickets
│   └── useFilteredTickets.ts   # Memoized search, multi-filter & sort selector
├── store/
│   └── useSupportStore.ts  # Central Zustand store with localStorage persistence
├── types/
│   ├── index.ts            # Type barrel exports
│   └── support.ts          # Domain TypeScript interfaces & union types
└── utils/
    ├── cn.ts               # clsx + tailwind-merge utility
    ├── formatters.ts       # date-fns relative/full timestamps & SLA countdown helpers
    └── ticketStyles.ts     # Shared status, priority & availability badge tokens
```

### Key Architectural Decisions
- **Responsive 3-Pane Workspace (`Inbox → Ticket Details → Customer Information`)**:
  - Desktop (`xl+`) renders all three panes simultaneously; tablet (`lg`) renders Inbox + Details with quick toggle to Customer Profile; mobile renders one active pane at a time via `mobilePane` state.
- **Lazy-Loaded Analytics View**:
  - `DashboardOverview` (and `recharts`) is loaded via `React.lazy` + `Suspense` with a skeleton fallback so the primary support inbox stays lightweight and fast on initial load.
- **UI/UX Safeguards**:
  - Inline form validation in `ReplyComposer` and `NewTicketModal`, accessible confirmation modal (`ConfirmDialog`) for destructive/closing actions, `sonner` toast feedback, skeleton loading states (`TicketInbox` sync + `DashboardOverview` fallback), and light/dark theme support.

### State-Management Approach
State is managed with **Zustand** (`useSupportStore` in [src/store/useSupportStore.ts](src/store/useSupportStore.ts)) wrapped in `persist` middleware (`ivtex-support-storage-v1`):

1. **Single Source of Truth**:
   - Tickets (with nested `messages` and `activities`), customers, agents, active ticket selection, filters, saved filter presets, and `darkMode` live in one central store initialized from local JSON/TypeScript seed data ([src/data/mockData.ts](src/data/mockData.ts)).
2. **Atomic Lifecycle Mutations**:
   - Every ticket mutation (`addTicketReply`, `changeTicketStatus`, `changeTicketPriority`, `assignTicketAgent`, `createTicket`, `simulateIncomingMessage`) performs an atomic update: it updates the ticket fields (`status`, `priority`, `assignedAgentId`, `updatedAt`, `resolvedAt`, `isUnread`), appends the corresponding conversation message or system event, and appends an `ActivityEvent` to `ticket.activities` in the same state transition.
3. **Derived Selectors Instead of Duplicate State**:
   - Filtered/sorted inbox tickets (`useFilteredTickets`) and dashboard KPIs/chart data (`useDashboardMetrics`) are computed directly from the store's `tickets` array using `useMemo`. As a result, changing a ticket from `Open` to `Resolved` immediately updates the Inbox list, Ticket Details, Activity Timeline, Customer Profile counters, and Overview charts with zero manual synchronization or page reloads.

---

## Features & Keyboard Shortcuts

- **Core Workspace**: Search & multi-filter Inbox, saved filter presets, conversation thread distinguishing Customer / Agent / Internal Notes / System Events, canned responses, attachments, emoji reactions, Activity Timeline, Customer Profile with clickable previous conversations, and live Recharts Overview Dashboard.
- **Keyboard Shortcuts**:
  - `/` — Focus ticket search input
  - `j` / `k` — Move to next / previous ticket in the inbox
  - `Ctrl + Enter` (or `Cmd + Enter`) — Send reply or save internal note
  - `Escape` — Close open dialogs/modals

---

## Screenshots

### 3-Pane Support Workspace (Light Mode)
![Ivtex Support 3-Pane Workspace - Light Mode](screenshots/workspace-light.jpg)

### 3-Pane Support Workspace (Dark Mode)
![Ivtex Support 3-Pane Workspace - Dark Mode](screenshots/workspace-dark.jpg)

### Overview Dashboard — KPIs & Charts
![Ivtex Support Overview Charts](screenshots/overview-charts.jpg)

### Overview Dashboard — Attention Queue & Team Workload
![Ivtex Support Attention Queue and Team Workload](screenshots/overview-queue.jpg)

### Create Support Ticket Modal
![Create Support Ticket Modal](screenshots/new-ticket-modal.jpg)

### Responsive Views (Tablet & Mobile)
![Ivtex Support Tablet View](screenshots/tablet-view.jpg)
![Ivtex Support Mobile View](screenshots/mobile-view.jpg)
