import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { ClipboardList, Loader2, Check } from 'lucide-react';

/**
 * AddToPrepButton
 * Props:
 *   recipe  – full recipe object  (required when adding a recipe)
 *   ingredient – { name, unit } object (required when adding a standalone ingredient)
 *   variant – button variant (default "outline")
 *   size    – button size    (default "sm")
 */
export default function AddToPrepButton({ recipe, ingredient, variant = 'outline', size = 'sm' }) {
  const today = new Date().toISOString().split('T')[0];
  const [open, setOpen] = useState(false);
  const [portions, setPortions] = useState(recipe?.yield_quantity || 1);
  const [date, setDate] = useState(today);
  const [assignee, setAssignee] = useState('');
  const [done, setDone] = useState(false);
  const queryClient = useQueryClient();

  const addRunMutation = useMutation({
    mutationFn: (data) => base44.entities.ProductionRun.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['production-runs'] });
      setDone(true);
      setTimeout(() => { setDone(false); setOpen(false); }, 1200);
    },
  });

  const handleAdd = () => {
    if (recipe) {
      addRunMutation.mutate({
        recipe_id: recipe.id,
        recipe_name: recipe.name,
        portions: Number(portions) || 1,
        scheduled_date: date,
        station: recipe.station || '',
        assignee: assignee.trim(),
        notes: '',
      });
    } else if (ingredient) {
      addRunMutation.mutate({
        recipe_id: 'ingredient',
        recipe_name: `INGREDIENT: ${ingredient.name}`,
        portions: Number(portions) || 1,
        scheduled_date: date,
        station: '',
        assignee: assignee.trim(),
        notes: `Unit: ${ingredient.unit || ''}`,
      });
    }
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant={variant}
          size={size}
          className="gap-1.5"
          onMouseDown={e => e.stopPropagation()}
          onClick={e => { e.preventDefault(); e.stopPropagation(); setOpen(o => !o); }}
        >
          <ClipboardList className="w-3.5 h-3.5" />
          Add to Prep
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-64 p-4 space-y-3" onClick={e => e.stopPropagation()}>
        <p className="text-sm font-semibold">
          {recipe ? `Add "${recipe.name}" to Prep` : `Add "${ingredient?.name}" to Prep`}
        </p>

        <div className="space-y-1.5">
          <label className="text-xs text-muted-foreground">Date</label>
          <Input
            type="date"
            value={date}
            onChange={e => setDate(e.target.value)}
            className="h-8 text-sm"
          />
        </div>

        {recipe && (
          <div className="space-y-1.5">
            <label className="text-xs text-muted-foreground">
              Portions <span className="text-muted-foreground/60">(default: {recipe.yield_quantity || 1})</span>
            </label>
            <Input
              type="number"
              min={1}
              value={portions}
              onChange={e => setPortions(e.target.value)}
              className="h-8 text-sm"
            />
          </div>
        )}

        <div className="space-y-1.5">
          <label className="text-xs text-muted-foreground">Assign to (optional)</label>
          <Input
            type="text"
            placeholder="e.g. John"
            value={assignee}
            onChange={e => setAssignee(e.target.value)}
            className="h-8 text-sm"
          />
        </div>

        <Button
          className="w-full h-8 text-sm gap-2"
          onClick={handleAdd}
          disabled={addRunMutation.isPending || done}
        >
          {done ? (
            <><Check className="w-3.5 h-3.5" /> Added!</>
          ) : addRunMutation.isPending ? (
            <><Loader2 className="w-3.5 h-3.5 animate-spin" /> Adding…</>
          ) : (
            <><ClipboardList className="w-3.5 h-3.5" /> Add to Prep List</>
          )}
        </Button>
      </PopoverContent>
    </Popover>
  );
}