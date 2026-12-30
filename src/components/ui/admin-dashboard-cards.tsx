'use client';

import * as React from 'react';
import {
  AlertTriangle,
  ArrowDownRight,
  ArrowUpRight,
  Minus,
  Pencil,
  RotateCcw,
  ShoppingCart,
  UserCheck,
  UserPlus,
  Users,
} from 'lucide-react';
import { cn } from '@/lib/utils';

export function formatCurrency(
  value: number,
  currency: string = 'INR',
  options?: { compact?: boolean }
): string {
  if (options?.compact && Math.abs(value) >= 1000) {
    const symbol = currency === 'INR' ? '₹' : currency === 'USD' ? '$' : '';
    return `${symbol}${(value / 1000).toFixed(value % 1000 === 0 ? 0 : 1)}K`;
  }
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency,
    maximumFractionDigits: 0,
  }).format(value);
}

export function formatNumber(value: number): string {
  return new Intl.NumberFormat('en-IN').format(value);
}

export function formatPercent(value: number, decimals: number = 1): string {
  return `${value >= 0 ? '+' : ''}${value.toFixed(decimals)}%`;
}

export type StatAccent =
  | 'primary'
  | 'chart-1'
  | 'chart-2'
  | 'chart-3'
  | 'chart-4'
  | 'chart-5'
  | 'destructive'
  | 'blue'
  | 'emerald'
  | 'amber'
  | 'purple'
  | 'rose';

export interface StatCardProps {
  label?: string;
  value?: string | number;
  delta?: number;
  hint?: string;
  icon?: React.ComponentType<{ className?: string }>;
  accent?: StatAccent;
  loading?: boolean;
  compact?: boolean;
  invertTrend?: boolean;
  className?: string;
  onClick?: () => void;
}

export interface DataCardProps {
  title?: React.ReactNode;
  description?: React.ReactNode;
  eyebrow?: React.ReactNode;
  action?: React.ReactNode;
  footer?: React.ReactNode;
  children: React.ReactNode;
  flush?: boolean;
  borderlessHeader?: boolean;
  loading?: boolean;
  className?: string;
  bodyClassName?: string;
}

export interface RevenuePoint {
  label: string;
  value: number;
  previous?: number;
}

export interface RevenueOverviewCardProps {
  title?: string;
  description?: string;
  data?: RevenuePoint[];
  currency?: string;
  className?: string;
  action?: React.ReactNode;
  loading?: boolean;
}

export interface CustomerGrowthCardProps {
  title?: string;
  description?: string;
  eyebrow?: string;
  totalCustomers?: number;
  monthlyNew?: number;
  distribution?: { personal: number; regular: number };
  points?: { label: string; value: number }[];
  className?: string;
  loading?: boolean;
}

export interface ActivityItem {
  id: string;
  actor: string;
  action: 'updated' | 'created' | 'logged_in' | 'refunded' | 'order' | 'alert';
  summary: string;
  when: string;
}

export interface RecentActivityCardProps {
  title?: string;
  description?: string;
  activities?: ActivityItem[];
  className?: string;
  loading?: boolean;
  footerLinkText?: string;
  onFooterClick?: () => void;
}

const ACCENT_STYLES: Record<
  StatAccent,
  { stripe: string; badge: string; text: string }
> = {
  primary: {
    stripe: 'from-[#ff641a]/70 via-[#ff641a]/20 to-transparent',
    badge: 'bg-[#ff641a]/15 text-[#ff7b29] border-[#ff641a]/30',
    text: 'text-[#ff7b29]',
  },
  'chart-1': {
    stripe: 'from-sky-400/70 via-sky-400/20 to-transparent',
    badge: 'bg-sky-500/15 text-sky-400 border-sky-500/30',
    text: 'text-sky-400',
  },
  'chart-2': {
    stripe: 'from-rose-400/70 via-rose-400/20 to-transparent',
    badge: 'bg-rose-800/15 text-rose-400 border-rose-800/30',
    text: 'text-rose-400',
  },
  'chart-3': {
    stripe: 'from-amber-400/70 via-amber-400/20 to-transparent',
    badge: 'bg-amber-500/15 text-amber-400 border-amber-500/30',
    text: 'text-amber-400',
  },
  'chart-4': {
    stripe: 'from-rose-500/70 via-rose-500/20 to-transparent',
    badge: 'bg-rose-500/15 text-rose-500 border-rose-500/30',
    text: 'text-rose-500',
  },
  'chart-5': {
    stripe: 'from-purple-400/70 via-purple-400/20 to-transparent',
    badge: 'bg-purple-500/15 text-purple-400 border-purple-500/30',
    text: 'text-purple-400',
  },
  destructive: {
    stripe: 'from-red-500/70 via-red-500/20 to-transparent',
    badge: 'bg-red-500/15 text-red-400 border-red-500/30',
    text: 'text-red-400',
  },
  blue: {
    stripe: 'from-sky-400/70 via-sky-400/20 to-transparent',
    badge: 'bg-sky-500/15 text-sky-400 border-sky-500/30',
    text: 'text-sky-400',
  },
  emerald: {
    stripe: 'from-rose-400/70 via-rose-400/20 to-transparent',
    badge: 'bg-rose-800/15 text-rose-400 border-rose-800/30',
    text: 'text-rose-400',
  },
  amber: {
    stripe: 'from-amber-400/70 via-amber-400/20 to-transparent',
    badge: 'bg-amber-500/15 text-amber-400 border-amber-500/30',
    text: 'text-amber-400',
  },
  purple: {
    stripe: 'from-purple-400/70 via-purple-400/20 to-transparent',
    badge: 'bg-purple-500/15 text-purple-400 border-purple-500/30',
    text: 'text-purple-400',
  },
  rose: {
    stripe: 'from-rose-500/70 via-rose-500/20 to-transparent',
    badge: 'bg-rose-500/15 text-rose-400 border-rose-500/30',
    text: 'text-rose-400',
  },
};

export function MetricTrend({
  value,
  invert = false,
  className,
}: {
  value: number;
  invert?: boolean;
  className?: string;
}) {
  const isZero = Math.abs(value) < 0.001;
  const isPositive = value > 0;
  const isGood = invert ? !isPositive : isPositive;
  const Icon = isZero ? Minus : isPositive ? ArrowUpRight : ArrowDownRight;

  const badgeTone = isZero
    ? 'bg-zinc-800 text-zinc-400 border-white/10'
    : isGood
    ? 'bg-rose-800/15 text-rose-400 border-rose-800/30'
    : 'bg-red-500/15 text-red-400 border-red-500/30';

  return (
    <span
      className={cn(
        'inline-flex items-center gap-0.5 rounded-full border px-2 py-0.5 text-[11px] font-semibold tabular-nums',
        badgeTone,
        className
      )}
    >
      <Icon className="h-3 w-3 shrink-0" aria-hidden="true" />
      {formatPercent(Math.abs(value))}
    </span>
  );
}

export function StatCard({
  label = 'Metric',
  value = '0',
  delta,
  hint,
  icon: Icon,
  accent = 'primary',
  loading = false,
  compact = false,
  invertTrend = false,
  className,
  onClick,
}: StatCardProps) {
  const styles = ACCENT_STYLES[accent] || ACCENT_STYLES.primary;

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (onClick && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      onClick();
    }
  };

  return (
    <div
      onClick={onClick}
      onKeyDown={onClick ? handleKeyDown : undefined}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      aria-label={onClick ? `${label}: ${value}` : undefined}
      className={cn(
        'group relative flex flex-col justify-between h-full overflow-hidden rounded-2xl border border-white/[0.08] bg-[#1b1d24] text-zinc-100 shadow-lg transition-all duration-200',
        onClick &&
          'cursor-pointer hover:-translate-y-0.5 hover:border-[#ff641a]/45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff641a]',
        !onClick && 'hover:-translate-y-0.5',
        compact ? 'p-3.5' : 'p-4 sm:p-5',
        className
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          'pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r opacity-90',
          styles.stripe
        )}
      />

      {loading ? (
        <div className="space-y-3 animate-pulse" aria-busy="true" aria-label={`Loading ${label}`}>
          <div className="flex items-center justify-between">
            <div className="h-3 w-20 rounded bg-white/10" />
            <div className="h-9 w-9 rounded-lg bg-white/10" />
          </div>
          <div className="h-7 w-28 rounded bg-white/10" />
          <div className="h-3 w-24 rounded bg-white/10" />
        </div>
      ) : (
        <>
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                {label}
              </p>
              <p
                className={cn(
                  'mt-2 font-bold tracking-tight text-white tabular-nums font-mono text-xl sm:text-2xl lg:text-3xl',
                  compact && 'text-lg sm:text-xl'
                )}
              >
                {value}
              </p>
            </div>
            {Icon && (
              <div
                className={cn(
                  'flex shrink-0 items-center justify-center rounded-xl border p-2.5 transition-transform duration-200 group-hover:scale-105',
                  styles.badge
                )}
                aria-hidden="true"
              >
                <Icon className={cn('h-4 w-4 sm:h-5 sm:w-5', styles.text)} aria-hidden="true" />
              </div>
            )}
          </div>

          {(delta !== undefined || hint) && (
            <div className="mt-3.5 flex flex-wrap items-center gap-2 text-xs">
              {delta !== undefined && <MetricTrend value={delta} invert={invertTrend} />}
              {hint && <span className="truncate text-zinc-400">{hint}</span>}
            </div>
          )}
        </>
      )}
    </div>
  );
}

export function DataCard({
  title,
  description,
  eyebrow,
  action,
  footer,
  children,
  flush = false,
  borderlessHeader = false,
  loading = false,
  className,
  bodyClassName,
}: DataCardProps) {
  const hasHeader = Boolean(title || description || eyebrow || action);

  return (
    <div
      className={cn(
        'flex flex-col h-full rounded-2xl border border-white/[0.08] bg-[#1b1d24] text-zinc-100 shadow-lg overflow-hidden transition-all duration-200 hover:border-white/[0.14]',
        className
      )}
    >
      {hasHeader && (
        <div
          className={cn(
            'flex flex-wrap items-center justify-between gap-3 px-5 py-4',
            !borderlessHeader && 'border-b border-white/[0.07]'
          )}
        >
          <div className="min-w-0">
            {eyebrow && (
              <div className="mb-1">
                <span className="inline-flex items-center rounded-full bg-rose-800/15 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-rose-400 border border-rose-800/30">
                  {eyebrow}
                </span>
              </div>
            )}
            {title && (
              <h3 className="text-base font-semibold text-white tracking-tight">{title}</h3>
            )}
            {description && <p className="mt-0.5 text-xs text-zinc-400">{description}</p>}
          </div>
          {action && <div className="flex shrink-0 items-center gap-2">{action}</div>}
        </div>
      )}

      <div className={cn('flex-1 flex flex-col', !flush && 'p-5', bodyClassName)}>
        {loading ? (
          <div className="space-y-4 animate-pulse" aria-busy="true">
            <div className="h-4 w-1/3 rounded bg-white/10" />
            <div className="h-44 w-full rounded-xl bg-white/10" />
            <div className="flex gap-3">
              <div className="h-3 w-16 rounded bg-white/10" />
              <div className="h-3 w-24 rounded bg-white/10" />
            </div>
          </div>
        ) : (
          children
        )}
      </div>

      {footer && (
        <div className="border-t border-white/[0.07] bg-black/20 px-5 py-3 text-xs text-zinc-400">
          {footer}
        </div>
      )}
    </div>
  );
}

export function RevenueOverviewCard({
  title = 'Revenue overview',
  description = 'Monthly verified fee collection & trends',
  data = [],
  currency = 'INR',
  className,
  action,
  loading = false,
}: RevenueOverviewCardProps) {
  const [hoverIndex, setHoverIndex] = React.useState<number | null>(null);
  const uniqueId = React.useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const gradientId = `revenueGlow-${uniqueId}`;

  const width = 640;
  const height = 270;
  const padding = { top: 18, right: 24, bottom: 34, left: 54 };
  const innerW = width - padding.left - padding.right;
  const innerH = height - padding.top - padding.bottom;

  const maxDataVal =
    data.length > 0 ? Math.max(...data.map((d) => Math.max(d.value, d.previous ?? 0))) : 10000;
  const maxVal = Math.max(1000, Math.ceil((maxDataVal * 1.15) / 1000) * 1000);

  const periodTotal = data.reduce((sum, d) => sum + d.value, 0);
  const prevTotal = data.reduce((sum, d) => sum + (d.previous ?? 0), 0);
  const peakPoint =
    data.length > 0
      ? data.reduce((best, cur) => (cur.value > best.value ? cur : best), data[0])
      : null;

  const getY = (val: number) => padding.top + innerH - (val / maxVal) * innerH;
  const getX = (idx: number) =>
    data.length === 1
      ? padding.left + innerW / 2
      : padding.left + (idx / Math.max(data.length - 1, 1)) * innerW;

  const makeSmoothPath = (values: number[]) => {
    if (values.length === 0) return '';
    const pts = values.map((v, i) => ({ x: getX(i), y: getY(v) }));
    if (pts.length === 1) {
      return `M ${padding.left} ${pts[0].y} L ${width - padding.right} ${pts[0].y}`;
    }
    let d = `M ${pts[0].x} ${pts[0].y}`;
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = i > 0 ? pts[i - 1] : pts[i];
      const p1 = pts[i];
      const p2 = pts[i + 1];
      const p3 = i < pts.length - 2 ? pts[i + 2] : p2;

      const cp1x = p1.x + (p2.x - p0.x) / 6;
      const cp1y = p1.y + (p2.y - p0.y) / 6;
      const cp2x = p2.x - (p3.x - p1.x) / 6;
      const cp2y = p2.y - (p3.y - p1.y) / 6;

      d += ` C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(
        1
      )}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
    }
    return d;
  };

  const currentValues = data.map((d) => d.value);
  const prevValues = data.map((d) => d.previous ?? 0);
  const linePath = makeSmoothPath(currentValues);
  const prevLinePath = makeSmoothPath(prevValues);
  const areaPath =
    data.length > 1
      ? `${linePath} L ${getX(data.length - 1)} ${padding.top + innerH} L ${getX(0)} ${
          padding.top + innerH
        } Z`
      : data.length === 1
      ? `${linePath} L ${width - padding.right} ${padding.top + innerH} L ${padding.left} ${
          padding.top + innerH
        } Z`
      : '';

  const yTicks = [0, 0.25, 0.5, 0.75, 1].map((ratio) => Math.round(maxVal * ratio));
  const activePoint = hoverIndex !== null && hoverIndex < data.length ? data[hoverIndex] : null;

  return (
    <DataCard
      title={title}
      description={description}
      action={action}
      loading={loading}
      className={className}
      bodyClassName="flex-1 flex flex-col justify-between"
    >
      {data.length === 0 ? (
        <div className="flex h-56 w-full flex-col items-center justify-center text-center text-zinc-500 text-xs">
          <p>No verified revenue records found yet.</p>
        </div>
      ) : (
        <>
          <div className="relative w-full flex-1 flex flex-col justify-center">
            <svg
              viewBox={`0 0 ${width} ${height}`}
              className="w-full h-auto overflow-visible select-none"
              onMouseLeave={() => setHoverIndex(null)}
            >
              <defs>
                <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#ff641a" stopOpacity="0.38" />
                  <stop offset="100%" stopColor="#ff641a" stopOpacity="0.0" />
                </linearGradient>
              </defs>

              {yTicks.map((tick) => {
                const y = getY(tick);
                return (
                  <g key={tick}>
                    <line
                      x1={padding.left}
                      y1={y}
                      x2={width - padding.right}
                      y2={y}
                      stroke="rgba(255,255,255,0.07)"
                      strokeDasharray="3 3"
                      strokeWidth="1"
                    />
                    <text
                      x={padding.left - 10}
                      y={y + 3.5}
                      textAnchor="end"
                      fontSize={10}
                      className="fill-zinc-400 text-[10px] font-mono tabular-nums"
                    >
                      {formatCurrency(tick, currency, { compact: true })}
                    </text>
                  </g>
                );
              })}

              {areaPath && <path d={areaPath} fill={`url(#${gradientId})`} />}

              {prevTotal > 0 && prevLinePath && (
                <path
                  d={prevLinePath}
                  fill="none"
                  stroke="#be123c"
                  strokeWidth="2"
                  strokeDasharray="4 4"
                  className="opacity-75"
                />
              )}

              {linePath && (
                <path
                  d={linePath}
                  fill="none"
                  stroke="#ff641a"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />
              )}

              {data.map((d, i) => {
                const x = getX(i);
                const yCurrent = getY(d.value);
                const isHovered = hoverIndex === i;

                return (
                  <g key={d.label}>
                    <text
                      x={x}
                      y={height - 10}
                      textAnchor="middle"
                      fontSize={10}
                      className={cn(
                        'fill-zinc-400 text-[10px] font-medium transition-colors',
                        isHovered && 'fill-white font-semibold'
                      )}
                    >
                      {d.label}
                    </text>

                    {isHovered && (
                      <line
                        x1={x}
                        y1={padding.top}
                        x2={x}
                        y2={padding.top + innerH}
                        stroke="rgba(255,255,255,0.25)"
                        strokeWidth="1"
                        strokeDasharray="2 2"
                      />
                    )}

                    {(isHovered || i === data.length - 1) && (
                      <circle
                        cx={x}
                        cy={yCurrent}
                        r={isHovered ? 6 : 4}
                        fill="#ff641a"
                        stroke="#1b1d24"
                        strokeWidth="2"
                      />
                    )}

                    <rect
                      x={x - innerW / Math.max(data.length, 1) / 2}
                      y={padding.top}
                      width={innerW / Math.max(data.length, 1)}
                      height={innerH + padding.bottom}
                      fill="transparent"
                      className="cursor-pointer"
                      onMouseEnter={() => setHoverIndex(i)}
                    />
                  </g>
                );
              })}
            </svg>

            {activePoint && hoverIndex !== null && (
              <div
                className="pointer-events-none absolute -top-2 rounded-xl border border-white/15 bg-[#12141a]/95 px-3 py-2 text-xs shadow-xl backdrop-blur-sm"
                style={{
                  left: `${Math.min(Math.max((getX(hoverIndex) / width) * 100, 14), 86)}%`,
                  transform: 'translate(-50%, -100%)',
                }}
              >
                <p className="font-semibold text-white mb-0.5">{activePoint.label}</p>
                <div className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-[#ff641a]" />
                  <span className="text-zinc-400">Collected:</span>
                  <span className="font-mono font-semibold text-white">
                    {formatCurrency(activePoint.value, currency)}
                  </span>
                </div>
              </div>
            )}
          </div>

          <div className="mt-3 pt-3 border-t border-white/[0.07] flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex flex-wrap items-center gap-4">
              <div>
                <span className="text-zinc-400">Period total: </span>
                <span className="font-mono font-semibold text-white">
                  {formatCurrency(periodTotal, currency)}
                </span>
              </div>
              {peakPoint && (
                <div>
                  <span className="text-zinc-400">Peak: </span>
                  <span className="font-mono font-semibold text-rose-400">
                    {peakPoint.label} ({formatCurrency(peakPoint.value, currency)})
                  </span>
                </div>
              )}
            </div>
            <div className="flex items-center gap-4 text-zinc-400">
              <div className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-[#ff641a]" />
                <span>Verified Revenue</span>
              </div>
            </div>
          </div>
        </>
      )}
    </DataCard>
  );
}

export function CustomerGrowthCard({
  title = 'Customer growth',
  description = 'New registrations & PT vs Regular split',
  eyebrow,
  totalCustomers = 0,
  monthlyNew = 0,
  distribution,
  points = [],
  className,
  loading = false,
}: CustomerGrowthCardProps) {
  const uniqueId = React.useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const gradientId = `growthArea-${uniqueId}`;

  const maxVal = points.length > 0 ? Math.max(...points.map((p) => p.value), 1) : 10;
  const minVal = points.length > 0 ? Math.min(...points.map((p) => p.value), 0) : 0;

  const width = 540;
  const height = 140;
  const pad = { top: 12, right: 16, bottom: 28, left: 16 };
  const innerW = width - pad.left - pad.right;
  const innerH = height - pad.top - pad.bottom;

  const getX = (idx: number) =>
    points.length === 1
      ? pad.left + innerW / 2
      : pad.left + (idx / Math.max(points.length - 1, 1)) * innerW;
  const getY = (val: number) =>
    pad.top + innerH - ((val - minVal) / (maxVal - minVal || 1)) * innerH;

  let path = '';
  if (points.length === 1) {
    const y = getY(points[0].value);
    path = `M ${pad.left} ${y} L ${width - pad.right} ${y}`;
  } else if (points.length > 1) {
    path = `M ${getX(0)} ${getY(points[0].value)}`;
    for (let i = 0; i < points.length - 1; i++) {
      const p1 = { x: getX(i), y: getY(points[i].value) };
      const p2 = { x: getX(i + 1), y: getY(points[i + 1].value) };
      const cx = (p1.x + p2.x) / 2;
      path += ` C ${cx} ${p1.y}, ${cx} ${p2.y}, ${p2.x} ${p2.y}`;
    }
  }

  const area =
    points.length > 1
      ? `${path} L ${getX(points.length - 1)} ${pad.top + innerH} L ${getX(0)} ${
          pad.top + innerH
        } Z`
      : points.length === 1
      ? `${path} L ${width - pad.right} ${pad.top + innerH} L ${pad.left} ${pad.top + innerH} Z`
      : '';

  const totalDist = (distribution?.personal || 0) + (distribution?.regular || 0);
  const ptPct = totalDist > 0 ? Math.round(((distribution?.personal || 0) / totalDist) * 100) : 0;

  return (
    <DataCard
      title={title}
      description={description}
      eyebrow={eyebrow}
      loading={loading}
      className={className}
      bodyClassName="flex-1 flex flex-col justify-between"
    >
      <div className="flex items-center gap-3 pb-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sky-500/15 text-sky-400 border border-sky-500/30">
          <Users className="h-5 w-5" aria-hidden="true" />
        </div>
        <div>
          <p className="font-mono text-2xl font-bold tracking-tight text-white tabular-nums">
            {formatNumber(totalCustomers)}
          </p>
          <p className="text-xs text-zinc-400">active gym members</p>
        </div>
        <span className="ml-auto inline-flex items-center gap-1 rounded-full bg-rose-800/15 px-2.5 py-1 text-xs font-semibold text-rose-400 border border-rose-800/30">
          <UserPlus className="h-3.5 w-3.5" aria-hidden="true" />+{formatNumber(monthlyNew)} this mo
        </span>
      </div>

      {distribution && (
        <div className="mb-3 space-y-1.5">
          <div className="flex items-center justify-between text-[11px] text-zinc-400">
            <span>Personal Training ({distribution.personal})</span>
            <span>Regular ({distribution.regular})</span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-sky-500/30">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#ff641a] to-amber-400 transition-all duration-500"
              style={{ width: `${ptPct}%` }}
            />
          </div>
        </div>
      )}

      {points.length === 0 ? (
        <div className="flex h-28 items-center justify-center text-xs text-zinc-500">
          No registration history yet.
        </div>
      ) : (
        <div className="w-full mt-auto pt-1">
          <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto overflow-visible">
            <defs>
              <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#be123c" stopOpacity="0.35" />
                <stop offset="100%" stopColor="#be123c" stopOpacity="0.0" />
              </linearGradient>
            </defs>
            {area && <path d={area} fill={`url(#${gradientId})`} />}
            {path && (
              <path
                d={path}
                fill="none"
                stroke="#be123c"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
            )}
            {points.map((p, idx) => (
              <text
                key={p.label}
                x={getX(idx)}
                y={height - 6}
                textAnchor="middle"
                fontSize={10}
                className="fill-zinc-400 text-[10px] font-medium"
              >
                {p.label}
              </text>
            ))}
          </svg>
        </div>
      )}
    </DataCard>
  );
}

export function RecentActivityCard({
  title = 'Recent activity',
  description = 'Live registrations, payments, trainers & alerts',
  activities = [],
  className,
  loading = false,
  footerLinkText = 'View all notifications →',
  onFooterClick,
}: RecentActivityCardProps) {
  const actionConfig: Record<
    ActivityItem['action'],
    { icon: React.ComponentType<{ className?: string }>; tone: string }
  > = {
    updated: { icon: Pencil, tone: 'bg-sky-500/15 text-sky-400 border-sky-500/30' },
    created: { icon: UserPlus, tone: 'bg-rose-800/15 text-rose-400 border-rose-800/30' },
    logged_in: { icon: UserCheck, tone: 'bg-zinc-800 text-zinc-300 border-white/10' },
    order: { icon: ShoppingCart, tone: 'bg-[#ff641a]/15 text-[#ff7b29] border-[#ff641a]/30' },
    refunded: { icon: RotateCcw, tone: 'bg-amber-500/15 text-amber-400 border-amber-500/30' },
    alert: { icon: AlertTriangle, tone: 'bg-red-500/15 text-red-400 border-red-500/30' },
  };

  return (
    <DataCard
      title={title}
      description={description}
      loading={loading}
      className={className}
      bodyClassName="flex-1 flex flex-col justify-between"
      footer={
        onFooterClick && (
          <button
            type="button"
            onClick={onFooterClick}
            className="inline-flex items-center gap-1 text-xs font-medium text-[#ff7b29] hover:underline cursor-pointer"
          >
            {footerLinkText}
          </button>
        )
      }
    >
      {activities.length === 0 ? (
        <div className="flex h-48 w-full flex-col items-center justify-center text-center text-zinc-500 text-xs">
          <p>No recent activity recorded.</p>
        </div>
      ) : (
        <ol className="relative space-y-4 pl-2">
          <span
            className="absolute left-[23px] top-3 bottom-3 w-[1px] bg-white/10"
            aria-hidden="true"
          />
          {activities.map((a) => {
            const cfg = actionConfig[a.action] || actionConfig.updated;
            const Icon = cfg.icon;
            return (
              <li key={a.id} className="relative flex items-start gap-3">
                <span
                  className={cn(
                    'relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border ring-4 ring-[#1b1d24]',
                    cfg.tone
                  )}
                >
                  <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
                <div className="min-w-0 flex-1 pt-0.5">
                  <p className="text-xs sm:text-sm text-zinc-100 leading-snug">
                    <span className="font-semibold text-white">{a.actor}</span>{' '}
                    <span className="text-zinc-500">·</span> {a.summary}
                  </p>
                  <p className="mt-0.5 font-mono text-[11px] uppercase tracking-wider text-zinc-500">
                    {a.when}
                  </p>
                </div>
              </li>
            );
          })}
        </ol>
      )}
    </DataCard>
  );
}

export interface AdminDashboardCardsProps {
  stats?: StatCardProps[];
  revenueData?: RevenuePoint[];
  customerGrowth?: {
    total: number;
    monthlyNew: number;
    eyebrow?: string;
    distribution?: { personal: number; regular: number };
    points: { label: string; value: number }[];
  };
  activities?: ActivityItem[];
  onViewAllActivities?: () => void;
  className?: string;
  loading?: boolean;
}

export function AdminDashboardCards({
  stats,
  revenueData,
  customerGrowth,
  activities,
  onViewAllActivities,
  className,
  loading = false,
}: AdminDashboardCardsProps) {
  return (
    <div className={cn('space-y-6 w-full', className)}>
      {stats && stats.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-stretch">
          {stats.map((s, idx) => (
            <StatCard
              key={s.label || idx}
              {...s}
              loading={loading || s.loading}
              className={cn('h-full', s.className)}
            />
          ))}
        </div>
      )}

      {(revenueData || customerGrowth) && (
        <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-3">
          {revenueData && (
            <div className="lg:col-span-2 h-full flex flex-col">
              <RevenueOverviewCard data={revenueData} loading={loading} className="h-full" />
            </div>
          )}
          {customerGrowth && (
            <div className="h-full flex flex-col">
              <CustomerGrowthCard
                totalCustomers={customerGrowth.total}
                monthlyNew={customerGrowth.monthlyNew}
                eyebrow={customerGrowth.eyebrow}
                distribution={customerGrowth.distribution}
                points={customerGrowth.points}
                loading={loading}
                className="h-full"
              />
            </div>
          )}
        </div>
      )}

      {activities && (
        <RecentActivityCard
          activities={activities}
          loading={loading}
          onFooterClick={onViewAllActivities}
        />
      )}
    </div>
  );
}
