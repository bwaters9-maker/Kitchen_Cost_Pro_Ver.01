import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plus, Search, ChefHat, DollarSign, Clock, Copy, Trash2, Upload } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { toast } from 'sonner';
import BulkRecipeUpload from '@/components/recipes/BulkRecipeUpload';
import TrendBadge from '@/components/trends/TrendBadge';
import AddToPrepButton from '@/components/prep/AddToPrepButton';
import ConfirmDeleteDialog from '@/components/ui/ConfirmDeleteDialog';
import PageTransition from '@/components/layout/PageTransition';

const CATEGORIES = [
  { value: 'appetizer', label: 'Appetizers' },
  { value: 'entree', label: 'Entrées' },
  { value: 'side', label: 'Sides' },
  { value: 'dessert', label: 'Desserts' },
  { value: 'sauce', label: 'Sauces' },
  { value: 'prep', label: 'Prep' },
  { value: 'beverage', label: 'Beverages' },
  { value: 'bread', label: 'Bread' },
  { value: 'other', label: 'Other' },
];

const FILTER_CATEGORIES = [{ value: 'all', label: 'All Categories' }, ...CATEGORIES];

export default function Recipes() {
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [showBulkUpload, setShowBulkUpload] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(null); // recipe to delete
  const queryClient = useQueryClient();

  const { data: recipes = [], isLoading } = useQuery({
    queryKey: ['recipes'],
    queryFn: () => base44.entities.Recipe.filter({ is_active: true }, '-updated_date'),
  });

  const handleNewRecipe = () => {
    window.location.href = '/recipes/new';
  };

  const duplicateMutation = useMutation({
    mutationFn: async (recipe) => {
      const { id, created_date, updated_date, created_by, ...data } = recipe;
      return base44.entities.Recipe.create({ ...data, name: `${data.name} (Copy)` });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['recipes'] });
      toast.success('Recipe duplicated');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (recipe) => base44.entities.Recipe.update(recipe.id, { is_active: false }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['recipes'] });
      toast.success('Recipe deleted');
    },
  });

  const filtered = recipes.filter(r => {
    const matchesSearch = !search || r.name?.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = categoryFilter === 'all' || r.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  const grouped = CATEGORIES.reduce((acc, cat) => {
    const items = filtered.filter(r => r.category === cat.value);
    if (items.length > 0) acc.push({ ...cat, items });
    return acc;
  }, []);
  const uncategorised = filtered.filter(r => !r.category);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold font-display">Recipes</h1>
          <p className="text-muted-foreground mt-1">{recipes.length} recipes in your kitchen</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => setShowBulkUpload(true)}>
            <Upload className="w-4 h-4 mr-2" /> Bulk Import
          </Button>
          <Button onClick={handleNewRecipe}>
            <Plus className="w-4 h-4 mr-2" /> New Recipe
          </Button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input className="pl-10" placeholder="Search recipes..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <Select value={categoryFilter} onValueChange={setCategoryFilter}>
          <SelectTrigger className="w-48"><SelectValue /></SelectTrigger>
          <SelectContent>
            {FILTER_CATEGORIES.map(c => <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      {/* Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array(6).fill(0).map((_, i) => <Skeleton key={i} className="h-48 rounded-xl" />)}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16 text-muted-foreground">
          <ChefHat className="w-12 h-12 mx-auto mb-3 opacity-30" />
          <p className="text-lg">No recipes found</p>
          <p className="text-sm mt-1">Create your first recipe to start costing</p>
        </div>
      ) : (
        <div className="space-y-10">
          {[...grouped, ...(uncategorised.length > 0 ? [{ value: 'uncategorised', label: 'Uncategorised', items: uncategorised }] : [])].map(({ label, items }) => (
            <section key={label}>
              <div className="flex items-center gap-3 mb-4">
                <h2 className="text-xl font-semibold font-display">{label}</h2>
                <div className="flex-1 h-px bg-border" />
                <span className="text-xs text-muted-foreground">{items.length} recipe{items.length !== 1 ? 's' : ''}</span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {items.map(recipe => (
                  <Link
                    key={recipe.id}
                    to={`/recipes/${recipe.id}`}
                    className="bg-card border border-border rounded-xl p-5 hover:border-primary/30 transition-all group"
                  >
                    <div className="flex items-start justify-between">
                      <h3 className="font-semibold text-lg group-hover:text-primary transition-colors">{recipe.name}</h3>
                      <div className="flex gap-1" onClick={e => e.preventDefault()}>
                        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => duplicateMutation.mutate(recipe)}>
                          <Copy className="w-3.5 h-3.5" />
                        </Button>
                        <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive" onClick={() => setConfirmDelete(recipe)}>
                          <Trash2 className="w-3.5 h-3.5" />
                        </Button>
                      </div>
                    </div>

                    <div className="mt-4 grid grid-cols-3 gap-3 text-center">
                      <div>
                        <DollarSign className="w-4 h-4 mx-auto text-primary" />
                        <p className="text-sm font-semibold mt-1">${(recipe.total_cost || 0).toFixed(2)}</p>
                        <p className="text-xs text-muted-foreground">Total Cost</p>
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-primary">{recipe.food_cost_percent || 0}%</p>
                        <p className="text-xs text-muted-foreground">Food Cost</p>
                      </div>
                      <div>
                        <Clock className="w-4 h-4 mx-auto text-muted-foreground" />
                        <p className="text-sm font-semibold mt-1">
                          {(recipe.prep_time_minutes || 0) + (recipe.cook_time_minutes || 0)}m
                        </p>
                        <p className="text-xs text-muted-foreground">Total Time</p>
                      </div>
                    </div>

                    <div className="mt-3 flex items-center justify-between gap-2">
                      {recipe.station && (
                        <p className="text-xs text-muted-foreground">Station: {recipe.station}</p>
                      )}
                      <div onClick={e => { e.preventDefault(); e.stopPropagation(); }} className="shrink-0">
                        <AddToPrepButton recipe={recipe} size="sm" />
                      </div>
                      <div className="ml-auto flex items-center gap-1.5">
                        {recipe.price_status && (
                          <span
                            title={recipe.price_note || undefined}
                            className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border cursor-default ${
                              recipe.price_status === 'underpriced'
                                ? 'bg-red-500/15 text-red-400 border-red-500/25'
                                : recipe.price_status === 'overpriced'
                                ? 'bg-orange-500/15 text-orange-400 border-orange-500/25'
                                : 'bg-green-500/15 text-green-400 border-green-500/25'
                            }`}
                          >
                            {recipe.price_status === 'underpriced' ? '↓ Underpriced' : recipe.price_status === 'overpriced' ? '↑ Overpriced' : '✓ Fair Price'}
                          </span>
                        )}
                        {recipe.trend_status && recipe.trend_status !== 'unknown' && (
                          <TrendBadge status={recipe.trend_status} />
                        )}
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
      <BulkRecipeUpload
        open={showBulkUpload}
        onClose={() => setShowBulkUpload(false)}
        onSuccess={() => {
          queryClient.invalidateQueries({ queryKey: ['recipes'] });
          setShowBulkUpload(false);
        }}
      />

      <ConfirmDeleteDialog
        open={!!confirmDelete}
        title={`Delete "${confirmDelete?.name}"?`}
        description="This recipe will be permanently removed from your kitchen. This action cannot be undone."
        onCancel={() => setConfirmDelete(null)}
        onConfirm={() => { deleteMutation.mutate(confirmDelete); setConfirmDelete(null); }}
      />
    </div>
  );
}