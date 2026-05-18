import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Warehouse, ChefHat, DollarSign, TrendingUp, Plus } from 'lucide-react';
import StatCard from '@/components/dashboard/StatCard';
import DailyCribSheet from '@/components/dashboard/DailyCribSheet';
import CharacterInsightCard from '@/components/dashboard/CharacterInsightCard';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';

export default function Dashboard() {
  const { data: ingredients = [], isLoading: loadingIng } = useQuery({
    queryKey: ['ingredients'],
    queryFn: () => base44.entities.Ingredient.filter({ is_active: true }),
  });

  const { data: recipes = [], isLoading: loadingRec } = useQuery({
    queryKey: ['recipes'],
    queryFn: () => base44.entities.Recipe.filter({ is_active: true }),
  });

  const isLoading = loadingIng || loadingRec;

  const totalIngredientCost = ingredients.reduce((sum, i) => sum + (i.purchase_cost || 0), 0);
  const avgFoodCost = recipes.length > 0
    ? recipes.reduce((sum, r) => sum + (r.food_cost_percent || 0), 0) / recipes.filter(r => r.food_cost_percent > 0).length
    : 0;

  const recentRecipes = [...recipes].sort((a, b) => new Date(b.updated_date) - new Date(a.updated_date)).slice(0, 5);

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-3xl font-bold font-display">Dashboard</h1>
          <p className="text-muted-foreground mt-1">Your kitchen at a glance</p>
        </div>
        {!isLoading && recipes.length === 0 && (
          <Button asChild>
            <Link to="/recipes/new">
              <Plus className="w-4 h-4 mr-2" aria-hidden="true" />
              Create First Recipe
            </Link>
          </Button>
        )}
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {isLoading ? (
          Array(4).fill(0).map((_, i) => (
            <Skeleton key={i} className="h-32 rounded-xl" />
          ))
        ) : (
          <>
            <StatCard title="Ingredients" value={ingredients.length} icon={Warehouse} />
            <StatCard title="Recipes" value={recipes.length} icon={ChefHat} />
            <StatCard
              title="Total Ingredient Spend"
              value={`$${totalIngredientCost.toFixed(2)}`}
              icon={DollarSign}
            />
            <StatCard
              title="Avg Food Cost %"
              value={avgFoodCost > 0 ? `${avgFoodCost.toFixed(1)}%` : '—'}
              icon={TrendingUp}
            />
          </>
        )}
      </div>

      {/* Character Insights */}
      <CharacterInsightCard />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Daily Crib Sheet */}
        <div className="bg-card border border-border rounded-xl p-6">
          <h2 className="text-lg font-semibold mb-4">Today's Crib Sheet</h2>
          <DailyCribSheet />
        </div>

        {/* Recent recipes */}
        <div className="bg-card border border-border rounded-xl p-6">
          <h2 className="text-lg font-semibold mb-4">Recently Updated Recipes</h2>
          {isLoading ? (
            <div className="space-y-3">
              {Array(5).fill(0).map((_, i) => <Skeleton key={i} className="h-12" />)}
            </div>
          ) : recentRecipes.length === 0 ? (
            <div className="flex flex-col items-center py-8 gap-3 text-center">
              <ChefHat className="w-10 h-10 opacity-20" aria-hidden="true" />
              <p className="text-muted-foreground text-sm">No recipes yet</p>
              <Button asChild size="sm">
                <Link to="/recipes/new"><Plus className="w-3.5 h-3.5 mr-1.5" aria-hidden="true" />New Recipe</Link>
              </Button>
            </div>
          ) : (
            <div className="space-y-2">
              {recentRecipes.map(recipe => (
                <Link
                  key={recipe.id}
                  to={`/recipes/${recipe.id}`}
                  className="flex items-center justify-between p-3 rounded-lg hover:bg-secondary transition-colors"
                >
                  <div>
                    <p className="font-medium text-sm">{recipe.name}</p>
                    <p className="text-xs text-muted-foreground capitalize">{recipe.category?.replace(/_/g, ' ') || 'Uncategorized'}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium text-primary">${(recipe.total_cost || 0).toFixed(2)}</p>
                    {recipe.food_cost_percent > 0 && (
                      <p className="text-xs text-muted-foreground">{recipe.food_cost_percent}% FC</p>
                    )}
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}