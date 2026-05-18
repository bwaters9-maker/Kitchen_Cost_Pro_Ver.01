import { useState, useMemo, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Progress } from '@/components/ui/progress';
import { Checkbox } from '@/components/ui/checkbox';
import { Plus, Printer, Trash2, ChefHat, CalendarDays, UtensilsCrossed, UserCircle, RefreshCw, Zap } from 'lucide-react';
import AddProductionRunDialog from '@/components/prep/AddProductionRunDialog';
import LivePrepEventCard from '@/components/prep/LivePrepEventCard';
import { aggregateIngredients, groupByStation } from '@/lib/prepEngine';
import PrepIngredientRow from '@/components/prep/PrepIngredientRow';

// Inline assignee editor
function AssigneeCell({ run, onUpdate }) {
  const [editing, setEditing] = useState(false);
  const [value, setValue] = useState(run.assignee || '');
  const commit = () => {
    setEditing(false);
    if (value !== (run.assignee || '')) onUpdate(run.id, value);
  };
  if (editing) return (
    <input
      autoFocus
      className="bg-transparent border border-primary rounded px-2 py-0.5 text-sm w-32 outline-none"
      value={value}
      onChange={e => setValue(e.target.value)}
      onBlur={commit}
      onKeyDown={e => { if (e.key === 'Enter') commit(); if (e.key === 'Escape') setEditing(false); }}
    />
  );
  return (
    <button onClick={() => setEditing(true)} className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors">
      <UserCircle className="w-3.5 h-3.5" />
      <span className={value ? 'text-foreground' : 'italic opacity-50'}>{value || 'Assign…'}</span>
    </button>
  );
}

const CONFIRMED_STATUSES = ['confirmed', 'in_progress'];

export default function PrepChecklist() {
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [showAddRun, setShowAddRun] = useState(false);
  const [checked, setChecked] = useState({});
  const queryClient = useQueryClient();

  const { data: recipes = [], isLoading: loadingRecipes } = useQuery({
    queryKey: ['recipes'],
    queryFn: () => base44.entities.Recipe.filter({ is_active: true }, 'name'),
  });

  const { data: runs = [], isLoading: loadingRuns } = useQuery({
    queryKey: ['production-runs', selectedDate],
    queryFn: () => base44.entities.ProductionRun.filter({ scheduled_date: selectedDate }),
  });

  // Auto-sync: fetch ALL confirmed/in_progress catering events for selected date
  const { data: allCateringEvents = [], isLoading: loadingCatering } = useQuery({
    queryKey: ['catering-events-confirmed', selectedDate],
    queryFn: async () => {
      const all = await base44.entities.CateringEvent.filter({ event_date: selectedDate });
      return all.filter(e => CONFIRMED_STATUSES.includes(e.status));
    },
    refetchInterval: 30000, // auto-refresh every 30s for live sync
  });

  // Real-time subscription to catering events
  useEffect(() => {
    const unsub = base44.entities.CateringEvent.subscribe((event) => {
      queryClient.invalidateQueries({ queryKey: ['catering-events-confirmed', selectedDate] });
    });
    return unsub;
  }, [selectedDate, queryClient]);

  const updateRunMutation = useMutation({
    mutationFn: ({ id, assignee }) => base44.entities.ProductionRun.update(id, { assignee }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['production-runs', selectedDate] }),
  });

  const deleteRunMutation = useMutation({
    mutationFn: (id) => base44.entities.ProductionRun.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['production-runs', selectedDate] });
      toast.success('Production run removed');
    },
  });

  const addRunMutation = useMutation({
    mutationFn: (data) => base44.entities.ProductionRun.create(data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['production-runs', selectedDate] }),
  });

  const recipeMap = useMemo(() => {
    const m = {};
    recipes.forEach(r => { m[r.id] = r; });
    return m;
  }, [recipes]);

  const stationGroups = useMemo(() => groupByStation(runs), [runs]);
  const masterIngredients = useMemo(() => aggregateIngredients(runs, recipeMap), [runs, recipeMap]);

  // Combined total progress across production + all catering events
  const totalIngredients = useMemo(() => {
    const cateringRuns = allCateringEvents.flatMap(evt =>
      (evt.items || []).map(item => ({ recipe_id: item.recipe_id, portions: item.portions }))
    );
    return aggregateIngredients([...runs, ...cateringRuns], recipeMap);
  }, [runs, allCateringEvents, recipeMap]);

  const totalChecked = Object.values(checked).filter(Boolean).length;
  const totalItems = masterIngredients.length + allCateringEvents.reduce((sum, e) => {
    const ing = aggregateIngredients(
      (e.items || []).map(i => ({ recipe_id: i.recipe_id, portions: i.portions })),
      recipeMap
    );
    return sum + ing.length;
  }, 0);
  const overallProgress = totalItems > 0 ? Math.round((totalChecked / totalItems) * 100) : 0;

  const isLoading = loadingRecipes || loadingRuns || loadingCatering;
  const hasContent = runs.length > 0 || allCateringEvents.length > 0;

  const toggleCheck = (key) => setChecked(prev => ({ ...prev, [key]: !prev[key] }));

  const handleRefresh = () => {
    queryClient.invalidateQueries({ queryKey: ['catering-events-confirmed', selectedDate] });
    queryClient.invalidateQueries({ queryKey: ['production-runs', selectedDate] });
    toast.success('Prep list refreshed');
  };

  return (
    <div className="space-y-6">
      {/* ── Header ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 print:hidden">
        <div>
          <h1 className="text-3xl font-bold font-display flex items-center gap-3">
            <Zap className="w-7 h-7 text-accent" />
            Live Prep Dashboard
          </h1>
          <p className="text-muted-foreground mt-1">Auto-synced with confirmed catering events · Updates in real-time</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Input type="date" value={selectedDate} onChange={e => setSelectedDate(e.target.value)} className="w-40" />
          <Button variant="outline" onClick={handleRefresh} size="sm" className="gap-1.5">
            <RefreshCw className="w-3.5 h-3.5" /> Refresh
          </Button>
          <Button variant="outline" onClick={() => setShowAddRun(true)} size="sm">
            <Plus className="w-4 h-4 mr-1.5" /> Add Production Run
          </Button>
          <Button onClick={() => window.print()} size="sm">
            <Printer className="w-4 h-4 mr-1.5" /> Print
          </Button>
        </div>
      </div>

      {/* Print header */}
      <div className="hidden print:block text-center mb-6">
        <h1 className="text-2xl font-bold" style={{ fontFamily: 'Georgia, serif' }}>Bacchus Wine Bar — Daily Prep List</h1>
        <p className="text-sm mt-1 text-gray-500">
          {new Date(selectedDate + 'T00:00:00').toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
        </p>
      </div>

      {/* Overall progress bar */}
      {hasContent && !isLoading && (
        <div className="bg-card border border-border rounded-xl p-4 print:hidden">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-semibold">Overall Prep Progress</span>
            <span className="text-sm font-bold text-primary">{overallProgress}% complete</span>
          </div>
          <Progress value={overallProgress} className="h-3" />
          <div className="flex gap-4 mt-2 text-xs text-muted-foreground">
            <span>{totalChecked} of {totalItems} items checked</span>
            <span>·</span>
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-green-500 inline-block" />
              {allCateringEvents.length} confirmed catering event{allCateringEvents.length !== 1 ? 's' : ''} synced
            </span>
          </div>
        </div>
      )}

      {isLoading ? (
        <div className="space-y-4">
          {Array(3).fill(0).map((_, i) => <Skeleton key={i} className="h-40 rounded-xl" />)}
        </div>
      ) : !hasContent ? (
        <div className="text-center py-20 text-muted-foreground print:hidden">
          <ChefHat className="w-14 h-14 mx-auto mb-4 opacity-30" />
          <p className="text-lg font-medium">No production scheduled for this date</p>
          <p className="text-sm mt-1">Add a production run, or confirm a catering event — it will auto-appear here.</p>
          <Button className="mt-4" onClick={() => setShowAddRun(true)}>
            <Plus className="w-4 h-4 mr-2" /> Add Production Run
          </Button>
        </div>
      ) : (
        <div className="space-y-8">

          {/* ── Production Queue ── */}
          {runs.length > 0 && (
            <section>
              <div className="flex items-center gap-3 mb-4">
                <h2 className="text-xl font-semibold font-display">Production Queue</h2>
                <Badge variant="secondary">{runs.length} run{runs.length !== 1 ? 's' : ''}</Badge>
                <div className="flex-1 h-px bg-border" />
              </div>

              {/* Station groups */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                {Object.entries(stationGroups).map(([station, stationRuns]) => (
                  <div key={station} className="bg-card border border-border rounded-xl overflow-hidden">
                    <div className="px-4 py-2.5 border-b border-border bg-muted/30 flex items-center gap-2">
                      <UtensilsCrossed className="w-4 h-4 text-primary" />
                      <h3 className="font-semibold text-primary uppercase tracking-wider text-xs">{station}</h3>
                    </div>
                    <div className="divide-y divide-border">
                      {stationRuns.map(run => (
                        <div key={run.id} className="px-4 py-3 flex items-center justify-between gap-2">
                          <div className="flex-1 min-w-0">
                            <p className="font-medium text-sm">{run.recipe_name}</p>
                            <div className="flex items-center gap-3 mt-0.5">
                              <span className="text-xs text-muted-foreground">{run.portions} portions</span>
                              <AssigneeCell run={run} onUpdate={(id, assignee) => updateRunMutation.mutate({ id, assignee })} />
                            </div>
                          </div>
                          <Button
                            variant="ghost" size="icon"
                            className="h-7 w-7 text-destructive shrink-0 print:hidden"
                            onClick={() => deleteRunMutation.mutate(run.id)}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              {/* Master pull list for production runs */}
              {masterIngredients.length > 0 && (
                <div className="bg-card border border-border rounded-xl overflow-hidden">
                  <div className="px-5 py-3 border-b border-border bg-primary/5 flex items-center justify-between">
                    <h3 className="font-semibold text-sm">Production Ingredient Pull List</h3>
                    <span className="text-xs text-muted-foreground">
                      {masterIngredients.filter(ing => checked[`prod-${ing.name}`]).length}/{masterIngredients.length} checked
                    </span>
                  </div>
                  <div className="divide-y divide-border/50">
                    {masterIngredients.map((ing, i) => {
                      const key = `prod-${ing.name}`;
                      return (
                        <PrepIngredientRow
                          key={i}
                          ingredient={ing}
                          checkKey={key}
                          checked={checked[key]}
                          onToggle={toggleCheck}
                        />
                      );
                    })}
                  </div>
                </div>
              )}
            </section>
          )}

          {/* ── Auto-Synced Catering Events ── */}
          {allCateringEvents.length > 0 && (
            <section>
              <div className="flex items-center gap-3 mb-4">
                <h2 className="text-xl font-semibold font-display flex items-center gap-2">
                  <CalendarDays className="w-5 h-5 text-green-600" />
                  Confirmed Catering Events
                </h2>
                <Badge className="bg-green-100 text-green-800 border border-green-200">
                  {allCateringEvents.length} auto-synced
                </Badge>
                <div className="flex-1 h-px bg-border" />
              </div>
              <div className="space-y-4">
                {allCateringEvents.map(evt => (
                  <LivePrepEventCard
                    key={evt.id}
                    event={evt}
                    recipeMap={recipeMap}
                    checked={checked}
                    onToggle={toggleCheck}
                  />
                ))}
              </div>
            </section>
          )}

        </div>
      )}

      <AddProductionRunDialog
        open={showAddRun}
        onClose={() => setShowAddRun(false)}
        recipes={recipes}
        onAdd={(data) => addRunMutation.mutate(data)}
      />

      <style>{`
        @media print {
          .print\\:hidden { display: none !important; }
          .print\\:block  { display: block !important; }
          .print\\:inline { display: inline !important; }
        }
      `}</style>
    </div>
  );
}