import { Progress } from '@/components/ui/progress';
import { UtensilsCrossed } from 'lucide-react';

export default function StationProgressBar({ station, total, completed }) {
  const pct = total > 0 ? Math.round((completed / total) * 100) : 0;
  const color = pct === 100 ? 'text-green-600' : pct >= 50 ? 'text-amber-600' : 'text-primary';

  return (
    <div className="bg-card border border-border rounded-xl p-3 space-y-2">
      <div className="flex items-center gap-1.5 min-w-0">
        <UtensilsCrossed className="w-3.5 h-3.5 text-primary shrink-0" />
        <span className="text-xs font-semibold truncate">{station}</span>
      </div>
      <Progress value={pct} className="h-1.5" />
      <div className="flex items-center justify-between">
        <span className="text-[10px] text-muted-foreground">{completed}/{total} done</span>
        <span className={`text-[10px] font-bold ${color}`}>{pct}%</span>
      </div>
    </div>
  );
}