import { Badge } from '@/components/ui/badge';
import { Clock, User, UtensilsCrossed, AlertTriangle, GripVertical } from 'lucide-react';
import { cn } from '@/lib/utils';

const priorityConfig = {
  critical: { color: 'bg-red-100 text-red-800 border-red-300', dot: 'bg-red-500', label: 'Critical' },
  high: { color: 'bg-orange-100 text-orange-800 border-orange-300', dot: 'bg-orange-500', label: 'High' },
  medium: { color: 'bg-blue-100 text-blue-800 border-blue-300', dot: 'bg-blue-400', label: 'Medium' },
  low: { color: 'bg-gray-100 text-gray-600 border-gray-300', dot: 'bg-gray-400', label: 'Low' },
};

export default function KanbanCard({ task, isDragging }) {
  const priority = priorityConfig[task.priority] || priorityConfig.medium;

  return (
    <div className={cn(
      'bg-card rounded-lg border border-border p-3 shadow-sm select-none cursor-grab active:cursor-grabbing transition-shadow',
      isDragging && 'shadow-xl ring-2 ring-primary/30 rotate-1'
    )}>
      {/* Priority indicator + title */}
      <div className="flex items-start gap-2 mb-2">
        <span className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${priority.dot}`} />
        <p className="font-semibold text-sm leading-snug flex-1">{task.title}</p>
      </div>

      {/* Description (truncated) */}
      {task.description && (
        <p className="text-xs text-muted-foreground line-clamp-2 mb-2 ml-4">{task.description}</p>
      )}

      {/* Tags row */}
      <div className="flex flex-wrap gap-1 mb-2 ml-4">
        {task.station && (
          <span className="inline-flex items-center gap-1 text-[10px] bg-primary/10 text-primary rounded px-1.5 py-0.5">
            <UtensilsCrossed className="w-2.5 h-2.5" />
            {task.station}
          </span>
        )}
        <span className={cn('inline-flex items-center text-[10px] rounded px-1.5 py-0.5 border', priority.color)}>
          {priority.label}
        </span>
      </div>

      {/* Meta row */}
      <div className="flex items-center gap-3 ml-4 text-[10px] text-muted-foreground">
        {task.assigned_to_name && (
          <span className="flex items-center gap-1">
            <User className="w-3 h-3" />
            {task.assigned_to_name}
          </span>
        )}
        {task.time_estimate_minutes && (
          <span className="flex items-center gap-1">
            <Clock className="w-3 h-3" />
            {task.time_estimate_minutes}m
          </span>
        )}
      </div>

      {/* Quality standards count */}
      {task.quality_standards?.length > 0 && (
        <div className="mt-2 ml-4 flex items-center gap-1 text-[10px] text-muted-foreground">
          <AlertTriangle className="w-3 h-3 text-amber-500" />
          {task.quality_standards.length} quality check{task.quality_standards.length !== 1 ? 's' : ''}
        </div>
      )}
    </div>
  );
}