import { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ArrowLeft, Save, Loader2, ChefHat } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';
import RecipeIngredientLines from '@/components/recipes/RecipeIngredientLines';
import RecipeCostSummary from '@/components/recipes/RecipeCostSummary';
import RecipeAllergenSummary from '@/components/recipes/RecipeAllergenSummary';
import { calculateRecipeCosts } from '@/lib/costEngine';

const CATEGORIES = [
  { value: 'appetizer', label: 'Appetizer' },
  { value: 'entree', label: 'Entrée' },
  { value: 'side', label: 'Side' },
  { value: 'dessert', label: 'Dessert' },
  { value: 'sauce', label: 'Sauce' },
  { value: 'prep', label: 'Prep' },
  { value: 'beverage', label: 'Beverage' },
  { value: 'bread', label: 'Bread' },
  { value: 'other', label: 'Other' },
];

const emptyRecipe = {
  name: '',
  category: 'entree',
  station: '',
  yield_quantity: 1,
  yield_unit: 'portions',
  menu_price: '',
  target_food_cost_percent: 30,
  prep_time_minutes: '',
  cook_time_minutes: '',
  notes: '',
  ingredients: [],
  steps: [],
  is_active: true,
};

export default function RecipeBuilder() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [recipe, setRecipe] = useState(emptyRecipe);

  const { data: allIngredients = [] } = useQuery({
    queryKey: ['ingredients'],
    queryFn: () => base44.entities.Ingredient.filter({ is_active: true }),
  });

  const { data: allRecipes = [] } = useQuery({
    queryKey: ['recipes'],
    queryFn: () => base44.entities.Recipe.filter({ is_active: true }),
  });

  // Build a combined lookup map: real ingredients + other recipes as virtual ingredients
  const recipeVirtualIngredients = allRecipes
    .filter(r => r.is_active !== false)
    .map(r => ({
      id: `recipe:${r.id}`,
      cost_per_usable_unit: r.yield_quantity > 0 ? (r.total_cost || 0) / (r.yield_quantity || 1) : 0,
      usable_unit: r.yield_unit || 'portion',
      purchase_unit: r.yield_unit || 'portion',
    }));
  const ingMap = Object.fromEntries([
    ...allIngredients.map(i => [i.id, i]),
    ...recipeVirtualIngredients.map(v => [v.id, v]),
  ]);

  const recalculate = useCallback((r) => {
    const costs = calculateRecipeCosts(r, ingMap);
    return { ...r, ...costs };
  }, [ingMap]);

  const handleChange = (field, value) => {
    setRecipe(r => recalculate({ ...r, [field]: value }));
  };

  const handleIngredientsChange = (lines) => {
    setRecipe(r => recalculate({ ...r, ingredients: lines }));
  };

  const saveMutation = useMutation({
    mutationFn: () => {
      const { id, created_date, updated_date, created_by, ...data } = recipe;
      return base44.entities.Recipe.create({
        ...data,
        menu_price: data.menu_price ? parseFloat(data.menu_price) : undefined,
        prep_time_minutes: data.prep_time_minutes ? parseInt(data.prep_time_minutes) : undefined,
        cook_time_minutes: data.cook_time_minutes ? parseInt(data.cook_time_minutes) : undefined,
      });
    },
    onSuccess: (created) => {
      queryClient.invalidateQueries({ queryKey: ['recipes'] });
      toast({ title: 'Recipe created!', description: `${recipe.name} has been saved.` });
      navigate(`/recipes/${created.id}`);
    },
  });

  const totalTime = (parseInt(recipe.prep_time_minutes) || 0) + (parseInt(recipe.cook_time_minutes) || 0);

  return (
    <div className="space-y-6 pb-10">
      {/* Header */}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/recipes')}
            className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors text-sm"
          >
            <ArrowLeft className="w-4 h-4" /> Recipes
          </button>
          <span className="text-border">/</span>
          <div className="flex items-center gap-2">
            <ChefHat className="w-5 h-5 text-primary" />
            <h1 className="text-xl font-bold font-display">New Recipe</h1>
          </div>
        </div>
        <Button
          onClick={() => saveMutation.mutate()}
          disabled={!recipe.name.trim() || saveMutation.isPending}
        >
          {saveMutation.isPending
            ? <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            : <Save className="w-4 h-4 mr-2" />}
          Save Recipe
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: main form */}
        <div className="lg:col-span-2 space-y-6">

          {/* Basic Info */}
          <div className="bg-card border border-border rounded-xl p-6 space-y-4">
            <h2 className="font-semibold text-base">Recipe Details</h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2 md:col-span-2">
                <Label>Recipe Name *</Label>
                <Input
                  value={recipe.name}
                  onChange={e => handleChange('name', e.target.value)}
                  placeholder="e.g. Pan-Seared Salmon"
                  className="text-lg h-12 font-semibold"
                />
              </div>
              <div className="space-y-2">
                <Label>Category</Label>
                <Select value={recipe.category} onValueChange={v => handleChange('category', v)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {CATEGORIES.map(c => <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Station</Label>
                <Input value={recipe.station} onChange={e => handleChange('station', e.target.value)} placeholder="e.g. Grill, Sauté, Pastry" />
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="space-y-2">
                <Label>Yield Qty</Label>
                <Input type="number" min="1" value={recipe.yield_quantity} onChange={e => handleChange('yield_quantity', parseFloat(e.target.value) || 1)} />
              </div>
              <div className="space-y-2">
                <Label>Yield Unit</Label>
                <Input value={recipe.yield_unit} onChange={e => handleChange('yield_unit', e.target.value)} placeholder="portions" />
              </div>
              <div className="space-y-2">
                <Label>Menu Price ($)</Label>
                <Input type="number" min="0" step="0.01" value={recipe.menu_price} onChange={e => handleChange('menu_price', e.target.value)} placeholder="0.00" />
              </div>
              <div className="space-y-2">
                <Label>Target FC %</Label>
                <Input type="number" min="1" max="100" value={recipe.target_food_cost_percent} onChange={e => handleChange('target_food_cost_percent', parseFloat(e.target.value) || 30)} />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Prep Time (min)</Label>
                <Input type="number" min="0" value={recipe.prep_time_minutes} onChange={e => handleChange('prep_time_minutes', e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>Cook Time (min)</Label>
                <Input type="number" min="0" value={recipe.cook_time_minutes} onChange={e => handleChange('cook_time_minutes', e.target.value)} />
              </div>
            </div>
            {totalTime > 0 && (
              <p className="text-xs text-muted-foreground">Total time: {totalTime} min</p>
            )}
          </div>

          {/* Ingredients */}
          <RecipeIngredientLines
            lines={recipe.ingredients}
            allIngredients={allIngredients}
            allRecipes={allRecipes}
            recipeName={recipe.name}
            recipeCategory={recipe.category}
            onChange={handleIngredientsChange}
          />

          {/* Notes */}
          <div className="bg-card border border-border rounded-xl p-6 space-y-3">
            <Label className="text-base font-semibold">Chef's Notes</Label>
            <Textarea
              value={recipe.notes}
              onChange={e => handleChange('notes', e.target.value)}
              placeholder="Prep tips, plating notes, variations..."
              rows={3}
            />
          </div>
        </div>

        {/* Right: cost + allergens */}
        <div className="space-y-6">
          <RecipeCostSummary recipe={recipe} />
          <RecipeAllergenSummary
            ingredientLines={recipe.ingredients}
            allIngredients={allIngredients}
            allRecipes={allRecipes}
          />
        </div>
      </div>
    </div>
  );
}