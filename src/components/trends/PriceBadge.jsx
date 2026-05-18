import { cn } from '@/lib/utils';

const PRICE_CONFIG = {
  high:    { label: '↑ High',    color: 'bg-red-500/20 text-red-400 border-red-500/30' },
  rising:  { label: '↗ Rising',  color: 'bg-orange-500/20 text-orange-400 border-orange-500/30' },
  steady:  { label: '→ Steady',  color: 'bg-blue-500/20 text-blue-400 border-blue-500/30' },
  falling: { label: '↘ Falling', color: 'bg-green-500/20 text-green-400 border-green-500/30' },
  low:     { label: '↓ Low',     color: 'bg-green-500/20 text-green-400 border-green-500/30' },
};

export default function PriceBadge({ trend, className, tooltip }) {
  const config = PRICE_CONFIG[trend];
  if (!config) return null;
  return (
    <span
      title={tooltip || undefined}
      className={cn(
        'inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border cursor-default',
        config.color,
        className
      )}
    >
      {config.label}
    </span>
  );
}