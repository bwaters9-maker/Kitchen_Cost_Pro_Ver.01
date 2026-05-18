import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { CalendarDays, Users, MapPin } from 'lucide-react';
import PrepIngredientRow from '@/components/prep/PrepIngredientRow';
import { aggregateIngredients } from '@/lib/prepEngine';
import { cn } from '@/lib/utils';

const STATUS_COLORS = {
  confirmed:   'bg-green-100 text-green-800 border-green-200',
  in_progress: 'bg-blue-100 text-blue-800 border-blue-200',
  inquiry:     'bg-gray-100 text-gray-700 border-gray-200',
  completed:   'bg-purple-100 text-purple-800 border-purple-200',
};

export default function LivePrepEventCard({ event, recipeMap, checked, onToggle }) {
  const runs = (event.items || []).map(item => ({
    recipe_id: item.recipe_id,
    portions: item.portions,
    station: item.station,
  }));

  const ingredients = aggregateIngredients(runs, recipeMap);
  const checkedCount = ingredients.filter(ing => checked[`cat-${event.id}-${ing.name}`]).length;
  const progress = ingredients.length > 0 ? Math.round((checkedCount / ingredients.length) * 100) : 0;
  const allDone = ingredients.length > 0 && checkedCount === ingredients.length;

  return (
    <div className={cn(
      'bg-card border-2 rounded-xl overflow-hidden transition-all',
      allDone ? 'border-green-300' : 'border-border'
    )}>
      {/* Event header */}
      <div className="px-5 py-4 border-b border-border flex items-start justify-between gap-3 flex-wrap">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap mb-1">
            <h3 className="font-semibold text-base">{event.name}</h3>
            <Badge className={cn('text-xs border', STATUS_COLORS[event.status] || STATUS_COLORS.inquiry)}>
              {event.status?.replace(/_/g, ' ')}
            </Badge>
            {allDone && (
              <Badge className="bg-green-600 text-white text-xs">✓ Prep Complete</Badge>
            )}
          </div>
          <div className="flex flex-wrap gap-4 text-xs text-muted-foreground">
            {event.start_time && (
              <span className="flex items-center gap-1">
                <CalendarDays className="w-3 h-3" /> {event.start_time}
                {event.end_time && ` – ${event.end_time}`}
              </span>
            )}
            {event.guest_count && (
              <span className="flex items-center gap-1">
                <Users className="w-3 h-3" /> {event.guest_count} guests
              </span>
            )}
            {event.location && (
              <span className="flex items-center gap-1">
                <MapPin className="w-3 h-3" /> {event.location}
              </span>
            )}
            {event.service_style && (
              <span className="capitalize">{event.service_style.replace(/_/g, ' ')}</span>
            )}
          </div>
        </div>
        <div className="text-right shrink-0">
          <p className="text-2xl font-bold text-primary">{progress}%</p>
          <p className="text-xs text-muted-foreground">prepped</p>
        </div>
      </div>

      {/* Progress bar */}
      {ingredients.length > 0 && (
        <Progress value={progress} className="h-1.5 rounded-none" />
      )}

      {/* Menu items table */}
      {(event.items || []).length > 0 && (
        <div className="border-b border-border">
          <div className="px-5 py-2 bg-muted/30 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Menu ({(event.items || []).reduce((sum, i) => sum + (i.portions || 0), 0)} total portions)
          </div>
          <table className="w-full text-sm">
            <tbody>
              {(event.items || []).map((item, i) => (
                <tr key={i} className={i > 0 ? 'border-t border-border/50' : ''}>
                  <td className="px-5 py-2 font-medium">{item.recipe_name}</td>
                  <td className="px-5 py-2 text-muted-foreground capitalize text-xs">
                    {item.course && <span className="mr-2">{item.course}</span>}
                    {item.station && <span>{item.station}</span>}
                  </td>
                  <td className="px-5 py-2 text-right font-mono text-xs">{item.portions}×</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Ingredient pull list */}
      {ingredients.length > 0 ? (
        <div>
          <div className="px-5 py-2 bg-primary/5 text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center justify-between">
            <span>Ingredient Pull List</span>
            <span className="text-primary font-bold">{checkedCount}/{ingredients.length}</span>
          </div>
          <div className="divide-y divide-border/50">
            {ingredients.map((ing, i) => {
              const key = `cat-${event.id}-${ing.name}`;
              return (
                <PrepIngredientRow
                  key={i}
                  ingredient={ing}
                  checkKey={key}
                  checked={checked[key]}
                  onToggle={onToggle}
                />
              );
            })}
          </div>
        </div>
      ) : (
        <p className="text-sm text-muted-foreground italic px-5 py-4">
          No recipe items attached — add items to this event's menu to generate a pull list.
        </p>
      )}
    </div>
  );
}