import { cn } from '@/lib/utils';

const TREND_CONFIG = {
  hot:      { label: '🔥 Hot',      color: 'bg-orange-500/20 text-orange-400 border-orange-500/30' },
  trending: { label: '↑ Trending',  color: 'bg-green-500/20 text-green-400 border-green-500/30' },
  stable:   { label: '→ Stable',    color: 'bg-blue-500/20 text-blue-400 border-blue-500/30' },
  declining:{ label: '↓ Declining', color: 'bg-red-500/20 text-red-400 border-red-500/30' },
  unknown:  { label: '· Unknown',   color: 'bg-muted text-muted-foreground border-border' },
};

export default function TrendBadge({ status, className }) {
  const config = TREND_CONFIG[status] || TREND_CONFIG.unknown;
  return (
    <span className={cn(
      'inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border',
      config.color,
      className
    )}>
      {config.label}
    </span>
  );
}