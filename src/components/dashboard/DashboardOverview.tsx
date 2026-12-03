import {
  AlertCircle,
  ArrowUpRight,
  CheckCircle2,
  Clock,
  Hourglass,
  Inbox,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useDashboardMetrics } from '../../hooks/useDashboardMetrics';
import { useSupportStore } from '../../store/useSupportStore';
import { cn } from '../../utils/cn';
import {
  formatDurationMinutes,
  formatRelativeTime,
} from '../../utils/formatters';
import {
  AVAILABILITY_DOT_STYLES,
  PRIORITY_BADGE_STYLES,
  STATUS_DOT_STYLES,
} from '../../utils/ticketStyles';

const STATUS_COLORS: Record<string, string> = {
  Open: '#3b82f6',
  'In Progress': '#8b5cf6',
  'Waiting for Customer': '#f59e0b',
  Resolved: '#10b981',
  Closed: '#94a3b8',
};

const PRIORITY_COLORS: Record<string, string> = {
  Low: '#cbd5e1',
  Medium: '#38bdf8',
  High: '#fb923c',
  Urgent: '#f43f5e',
};

export function DashboardOverview() {
  const metrics = useDashboardMetrics();
  const tickets = useSupportStore((s) => s.tickets);
  const customers = useSupportStore((s) => s.customers);
  const agents = useSupportStore((s) => s.agents);
  const selectTicket = useSupportStore((s) => s.selectTicket);

  const customerMap = new Map(customers.map((c) => [c.id, c]));

  const urgentTickets = tickets
    .filter(
      (t) =>
        (t.priority === 'Urgent' || t.priority === 'High') &&
        t.status !== 'Resolved' &&
        t.status !== 'Closed',
    )
    .sort(
      (a, b) =>
        new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
    );

  const kpiCards = [
    {
      label: 'Open Tickets',
      value: metrics.openTickets,
      sub: `${metrics.inProgressTickets} in progress`,
      icon: Inbox,
      iconColor: 'text-blue-600 dark:text-blue-400',
    },
    {
      label: 'High Priority',
      value: metrics.highPriorityTickets,
      sub: 'High & Urgent active',
      icon: AlertCircle,
      iconColor: 'text-rose-600 dark:text-rose-400',
    },
    {
      label: 'Waiting on Customer',
      value: metrics.waitingForCustomer,
      sub: 'Awaiting client reply',
      icon: Hourglass,
      iconColor: 'text-amber-600 dark:text-amber-400',
    },
    {
      label: 'Resolved Today',
      value: metrics.resolvedToday,
      sub: `of ${metrics.totalTickets} total tickets`,
      icon: CheckCircle2,
      iconColor: 'text-emerald-600 dark:text-emerald-400',
    },
    {
      label: 'Avg Response',
      value: formatDurationMinutes(metrics.avgResponseMinutes),
      sub: 'First agent reply',
      icon: Clock,
      iconColor: 'text-indigo-600 dark:text-indigo-400',
    },
  ];

  return (
    <div className="flex-1 overflow-y-auto bg-slate-50/70 p-5 sm:p-8 dark:bg-slate-950">
      <div className="mx-auto max-w-6xl space-y-6">
        <div>
          <h1 className="text-lg font-semibold tracking-tight text-slate-900 dark:text-white">
            Overview
          </h1>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Real-time snapshot of support queue health and team response.
          </p>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {kpiCards.map((card) => {
            const Icon = card.icon;
            return (
              <div
                key={card.label}
                className="rounded-xl border border-slate-200/80 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    {card.label}
                  </span>
                  <Icon className={cn('h-4 w-4', card.iconColor)} />
                </div>
                <div className="mt-2.5 text-2xl font-semibold tracking-tight text-slate-900 dark:text-white">
                  {card.value}
                </div>
                <p className="mt-1 text-[11px] text-slate-400 dark:text-slate-500">
                  {card.sub}
                </p>
              </div>
            );
          })}
        </div>

        {/* Charts Row */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          {/* Ticket Volume Trend */}
          <div className="rounded-xl border border-slate-200/80 bg-white p-5 lg:col-span-5 dark:border-slate-800 dark:bg-slate-900">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                  Ticket Volume
                </h2>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Created vs. resolved (7 days)
                </p>
              </div>
              <div className="flex items-center gap-3 text-[11px] text-slate-500 dark:text-slate-400">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-indigo-500" />
                  Created
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-emerald-500" />
                  Resolved
                </span>
              </div>
            </div>

            <div className="h-52 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={metrics.volumeTrend}
                  margin={{ top: 6, right: 6, left: -24, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="createdGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#6366f1" stopOpacity={0.18} />
                      <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="resolvedGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.18} />
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="#e2e8f0"
                    opacity={0.35}
                    vertical={false}
                  />
                  <XAxis
                    dataKey="day"
                    tick={{ fontSize: 11, fill: '#94a3b8' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fontSize: 11, fill: '#94a3b8' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    contentStyle={{
                      borderRadius: '0.5rem',
                      border: '1px solid #e2e8f0',
                      fontSize: '12px',
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="created"
                    stroke="#6366f1"
                    strokeWidth={2}
                    fill="url(#createdGrad)"
                  />
                  <Area
                    type="monotone"
                    dataKey="resolved"
                    stroke="#10b981"
                    strokeWidth={2}
                    fill="url(#resolvedGrad)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Status Distribution */}
          <div className="rounded-xl border border-slate-200/80 bg-white p-5 lg:col-span-4 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
              By Status
            </h2>
            <p className="mb-4 text-[11px] text-slate-500 dark:text-slate-400">
              Current lifecycle breakdown
            </p>
            <div className="h-52 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={metrics.statusDistribution}
                  margin={{ top: 6, right: 6, left: -24, bottom: 0 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="#e2e8f0"
                    opacity={0.35}
                    vertical={false}
                  />
                  <XAxis
                    dataKey="name"
                    tick={{ fontSize: 10, fill: '#94a3b8' }}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(val: string) =>
                      val === 'Waiting for Customer' ? 'Waiting' : val
                    }
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={{ fontSize: 11, fill: '#94a3b8' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    contentStyle={{
                      borderRadius: '0.5rem',
                      border: '1px solid #e2e8f0',
                      fontSize: '12px',
                    }}
                  />
                  <Bar dataKey="count" radius={[5, 5, 0, 0]} maxBarSize={34}>
                    {metrics.statusDistribution.map((entry) => (
                      <Cell
                        key={entry.name}
                        fill={STATUS_COLORS[entry.name] ?? '#6366f1'}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Priority Mix */}
          <div className="rounded-xl border border-slate-200/80 bg-white p-5 lg:col-span-3 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
              Priority Mix
            </h2>
            <p className="mb-2 text-[11px] text-slate-500 dark:text-slate-400">
              Share by urgency
            </p>
            <div className="h-40 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={metrics.priorityDistribution}
                    dataKey="count"
                    nameKey="name"
                    innerRadius={40}
                    outerRadius={62}
                    paddingAngle={3}
                  >
                    {metrics.priorityDistribution.map((entry) => (
                      <Cell
                        key={entry.name}
                        fill={PRIORITY_COLORS[entry.name] ?? '#6366f1'}
                      />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      borderRadius: '0.5rem',
                      border: '1px solid #e2e8f0',
                      fontSize: '12px',
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-1 grid grid-cols-2 gap-1.5 text-xs">
              {metrics.priorityDistribution.map((p) => (
                <div
                  key={p.name}
                  className="flex items-center justify-between px-1.5 py-0.5"
                >
                  <span className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{
                        backgroundColor: PRIORITY_COLORS[p.name] ?? '#6366f1',
                      }}
                    />
                    {p.name}
                  </span>
                  <span className="font-semibold text-slate-800 dark:text-slate-200">
                    {p.count}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom Row */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          {/* Attention Queue */}
          <div className="rounded-xl border border-slate-200/80 bg-white p-5 lg:col-span-7 dark:border-slate-800 dark:bg-slate-900">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                Needs Attention
              </h2>
              <span className="text-xs text-slate-400">
                {urgentTickets.length} high / urgent
              </span>
            </div>

            {urgentTickets.length === 0 ? (
              <p className="py-8 text-center text-xs text-slate-400">
                No active High or Urgent tickets remaining.
              </p>
            ) : (
              <ul className="divide-y divide-slate-100 dark:divide-slate-800/70">
                {urgentTickets.map((t) => {
                  const cust = customerMap.get(t.customerId);
                  return (
                    <li key={t.id}>
                      <button
                        type="button"
                        onClick={() => selectTicket(t.id)}
                        className="flex w-full items-center justify-between gap-3 py-2.5 text-left transition hover:opacity-80"
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2 text-[11px]">
                            <span className="font-mono text-slate-400">
                              {t.id}
                            </span>
                            <span
                              className={cn(
                                'rounded px-1.5 py-0.5 text-[10px] font-medium',
                                PRIORITY_BADGE_STYLES[t.priority],
                              )}
                            >
                              {t.priority}
                            </span>
                            <span className="inline-flex items-center gap-1 text-slate-500 dark:text-slate-400">
                              <span
                                className={cn(
                                  'h-1.5 w-1.5 rounded-full',
                                  STATUS_DOT_STYLES[t.status],
                                )}
                              />
                              {t.status}
                            </span>
                          </div>
                          <p className="mt-1 truncate text-xs font-medium text-slate-900 dark:text-slate-100">
                            {t.subject}
                          </p>
                          <p className="text-[11px] text-slate-400">
                            {cust?.name} · {formatRelativeTime(t.updatedAt)}
                          </p>
                        </div>
                        <ArrowUpRight className="h-4 w-4 shrink-0 text-slate-400" />
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          {/* Agent Workload */}
          <div className="rounded-xl border border-slate-200/80 bg-white p-5 lg:col-span-5 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="mb-3 text-sm font-semibold text-slate-900 dark:text-white">
              Team Workload
            </h2>

            <ul className="divide-y divide-slate-100 dark:divide-slate-800/70">
              {metrics.agentWorkload.map((row) => {
                const agent = agents.find((a) => a.id === row.id);
                if (!agent) return null;

                return (
                  <li
                    key={agent.id}
                    className="flex items-center justify-between gap-3 py-3"
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="relative">
                        <span
                          className={cn(
                            'flex h-8 w-8 items-center justify-center rounded-full text-xs font-semibold',
                            agent.avatarColor,
                          )}
                        >
                          {agent.avatarInitials}
                        </span>
                        <span
                          className={cn(
                            'absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full ring-2 ring-white dark:ring-slate-900',
                            AVAILABILITY_DOT_STYLES[agent.availability],
                          )}
                        />
                      </div>
                      <div>
                        <div className="text-xs font-medium text-slate-900 dark:text-white">
                          {agent.name}
                        </div>
                        <div className="text-[11px] text-slate-400">
                          {agent.availability}
                        </div>
                      </div>
                    </div>

                    <div className="text-right text-xs">
                      <span className="font-semibold text-slate-900 dark:text-white">
                        {row.active}
                      </span>{' '}
                      <span className="text-slate-400">active · </span>
                      <span className="font-medium text-emerald-600 dark:text-emerald-400">
                        {row.resolved}
                      </span>{' '}
                      <span className="text-slate-400">done</span>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
