import { useState, useEffect, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { ArrowLeft, Save, Loader2 } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import RecipeHeader from '@/components/recipes/RecipeHeader';
import RecipeShareButton from '@/components/recipes/RecipeShareButton';
import RecipeIngredientLines from '@/components/recipes/RecipeIngredientLines';
import RecipeSteps from '@/components/recipes/RecipeSteps';
import RecipeCostSummary from '@/components/recipes/RecipeCostSummary';
import RecipeScaler from '@/components/recipes/RecipeScaler';
import FDALabelCard from '@/components/recipes/FDALabelCard';
import RecipeChecklist from '@/components/recipes/RecipeChecklist';
import RecipePrintCard from '@/components/recipes/RecipePrintCard';
import RecipeTrendCard from '@/components/recipes/RecipeTrendCard';
import DishOptimizerButton from '@/components/recipes/DishOptimizerButton';
import ChefCard from '@/components/profiles/ChefCard';
import { calculateRecipeCosts } from '@/lib/costEngine';
import { useToast } from '@/components/ui/use-toast';

export default function RecipeDetail() {
  const { id } = useParams();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [recipe, setRecipe] = useState(null);
  const [hasChanges, setHasChanges] = useState(false);

  const { data: fetchedRecipe, isLoading: loadingRecipe } = useQuery({
    queryKey: ['recipe', id],
    queryFn: () => base44.entities.Recipe.filter({ id }),
    select: (data) => data[0],
  });

  const { data: ingredients = [] } = useQuery({
    queryKey: ['ingredients'],
    queryFn: () => base44.entities.Ingredient.filter({ is_active: true }),
  });

  const { data: allRecipes = [] } = useQuery({
    queryKey: ['recipes'],
    queryFn: () => base44.entities.Recipe.filter({ is_active: true }),
  });

  const { data: currentUser } = useQuery({
    queryKey: ['currentUser'],
    queryFn: () => base44.auth.me(),
  });

  useEffect(() => {
    if (fetchedRecipe && !recipe) {
      setRecipe(fetchedRecipe);
    }
  }, [fetchedRecipe]);

  // Recalculate costs whenever recipe changes
  const recalculate = useCallback((r) => {
    if (!r) return r;
    const ingMap = {};
    ingredients.forEach(ing => { ingMap[ing.id] = ing; });
    // Add sub-recipe virtual entries
    allRecipes.filter(rec => rec.id !== id && rec.is_active !== false).forEach(rec => {
      ingMap[`recipe:${rec.id}`] = {
        id: `recipe:${rec.id}`,
        cost_per_usable_unit: rec.yield_quantity > 0 ? (rec.total_cost || 0) / (rec.yield_quantity || 1) : 0,
        usable_unit: rec.yield_unit || 'portion',
        purchase_unit: rec.yield_unit || 'portion',
      };
    });
    const costs = calculateRecipeCosts(r, ingMap);
    return { ...r, ...costs };
  }, [ingredients, allRecipes, id]);

  const handleChange = (updated) => {
    const withCosts = recalculate(updated);
    setRecipe(withCosts);
    setHasChanges(true);
  };

  const saveMutation = useMutation({
    mutationFn: async () => {
      const { id: _id, created_date, updated_date, created_by, ...data } = recipe;
      await base44.entities.Recipe.update(id, data);
    },
    onSuccess: () => {
      setHasChanges(false);
      queryClient.invalidateQueries({ queryKey: ['recipe', id] });
      queryClient.invalidateQueries({ queryKey: ['recipes'] });
      toast({ title: 'Recipe saved', description: 'All changes have been saved.' });
    },
  });


  if (loadingRecipe || !recipe) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-48" />
        <Skeleton className="h-64" />
        <Skeleton className="h-48" />
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-8">
      {/* Top bar */}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <Link to="/recipes" className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors">
          <ArrowLeft className="w-4 h-4" />
          <span className="text-sm">Back to Recipes</span>
        </Link>
        <div className="flex gap-2 flex-wrap">
          <RecipeShareButton recipe={recipe} />
          <RecipePrintCard recipe={recipe} chef={currentUser} />
          <DishOptimizerButton recipe={recipe} />
          <Button
            size="sm"
            onClick={() => saveMutation.mutate()}
            disabled={!hasChanges || saveMutation.isPending}
          >
            {saveMutation.isPending ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
            Save
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <RecipeHeader recipe={recipe} onChange={handleChange} />
          
          <RecipeIngredientLines
            lines={recipe.ingredients || []}
            allIngredients={ingredients}
            allRecipes={allRecipes}
            currentRecipeId={id}
            recipeName={recipe.name}
            recipeCategory={recipe.category}
            onChange={(lines) => handleChange({ ...recipe, ingredients: lines })}
          />

          <RecipeSteps
            steps={recipe.steps || []}
            recipe={recipe}
            onChange={(steps) => handleChange({ ...recipe, steps })}
          />

          <RecipeChecklist recipe={recipe} />

          {/* Chef's Notes */}
          <div className="bg-card border border-border rounded-xl p-6 space-y-3">
            <Label className="text-lg font-semibold">Chef's Notes</Label>
            <Textarea
              value={recipe.notes || ''}
              onChange={e => handleChange({ ...recipe, notes: e.target.value })}
              placeholder="Add prep tips, plating notes, variations..."
              rows={4}
            />
          </div>
        </div>

        <div className="space-y-6">
          <RecipeCostSummary recipe={recipe} />
          <RecipeTrendCard recipe={recipe} />
          <RecipeScaler recipe={recipe} />
          <FDALabelCard recipe={recipe} onChange={handleChange} />
          {currentUser && <ChefCard user={currentUser} />}
        </div>
      </div>
    </div>
  );
}