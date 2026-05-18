import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Link } from 'react-router-dom';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { DollarSign, Clock, TrendingUp, ChefHat } from 'lucide-react';

const CATEGORIES = [
  { value: 'appetizer', label: 'Appetizers' },
  { value: 'entree', label: 'Entrées' },
  { value: 'side', label: 'Sides' },
  { value: 'dessert', label: 'Desserts' },
  { value: 'beverage', label: 'Beverages' },
  { value: 'bread', label: 'Bread' },
  { value: 'sauce', label: 'Sauces' },
  { value: 'other', label: 'Other' },
];

function fcColor(pct) {
  if (!pct) return 'text-muted-foreground';
  if (pct <= 30) return 'text-green-400';
  if (pct <= 35) return 'text-yellow-400';
  return 'text-red-400';
}

export default function Menu() {
  const { data: recipes = [], isLoading } = useQuery({
    queryKey: ['recipes'],
    queryFn: () => base44.entities.Recipe.filter({ is_active: true }, 'name'),
  });

  const grouped = CATEGORIES.reduce((acc, cat) => {
    const items = recipes.filter(r => r.category === cat.value && r.menu_price > 0);
    if (items.length > 0) acc.push({ ...cat, items });
    return acc;
  }, []);

  const unpriced = recipes.filter(r => !r.menu_price || r.menu_price === 0);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold font-display">Menu</h1>
        <p className="text-muted-foreground mt-1">All priced recipes grouped by category</p>
      </div>

      {isLoading ? (
        <div className="space-y-6">
          {Array(3).fill(0).map((_, i) => (
            <div key={i} className="space-y-3">
              <Skeleton className="h-8 w-40" />
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {Array(3).fill(0).map((__, j) => <Skeleton key={j} className="h-36 rounded-xl" />)}
              </div>
            </div>
          ))}
        </div>
      ) : grouped.length === 0 ? (
        <div className="text-center py-20 text-muted-foreground">
          <ChefHat className="w-14 h-14 mx-auto mb-4 opacity-30" />
          <p className="text-lg font-medium">No menu items yet</p>
          <p className="text-sm mt-1">Set a menu price on your recipes to see them here.</p>
          <Link to="/recipes" className="text-primary hover:underline text-sm mt-3 inline-block">Go to Recipes →</Link>
        </div>
      ) : (
        <div className="space-y-10">
          {grouped.map(({ value, label, items }) => (
            <section key={value}>
              <div className="flex items-center gap-3 mb-4">
                <h2 className="text-xl font-semibold font-display">{label}</h2>
                <div className="flex-1 h-px bg-border" />
                <span className="text-xs text-muted-foreground">{items.length} item{items.length !== 1 ? 's' : ''}</span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {items.map(recipe => (
                  <Link
                    key={recipe.id}
                    to={`/recipes/${recipe.id}`}
                    className="bg-card border border-border rounded-xl p-5 hover:border-primary/40 transition-all group"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-semibold group-hover:text-primary transition-colors leading-tight">{recipe.name}</h3>
                      <span className="text-lg font-bold text-primary shrink-0">${recipe.menu_price.toFixed(2)}</span>
                    </div>

                    {recipe.station && (
                      <p className="text-xs text-muted-foreground mt-1">{recipe.station}</p>
                    )}

                    <div className="mt-4 flex items-center gap-4 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <DollarSign className="w-3.5 h-3.5" />
                        Cost: ${(recipe.cost_per_portion || 0).toFixed(2)}/serving
                      </span>
                      {recipe.food_cost_percent > 0 && (
                        <span className={`flex items-center gap-1 font-medium ${fcColor(recipe.food_cost_percent)}`}>
                          <TrendingUp className="w-3.5 h-3.5" />
                          {recipe.food_cost_percent}% FC
                        </span>
                      )}
                    </div>

                    {((recipe.prep_time_minutes || 0) + (recipe.cook_time_minutes || 0)) > 0 && (
                      <p className="text-xs text-muted-foreground mt-2 flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" />
                        {(recipe.prep_time_minutes || 0) + (recipe.cook_time_minutes || 0)} min
                      </p>
                    )}

                    {recipe.profit_per_portion !== null && recipe.profit_per_portion !== undefined && (
                      <div className={`mt-3 text-xs font-medium rounded-md px-2 py-1 inline-block ${
                        recipe.profit_per_portion >= 0
                          ? 'bg-green-500/10 text-green-400'
                          : 'bg-red-500/10 text-red-400'
                      }`}>
                        {recipe.profit_per_portion >= 0 ? '+' : ''}${recipe.profit_per_portion.toFixed(2)} profit/serving
                      </div>
                    )}
                  </Link>
                ))}
              </div>
            </section>
          ))}

          {/* Unpriced recipes notice */}
          {unpriced.length > 0 && (
            <div className="bg-secondary/50 border border-border rounded-xl p-5">
              <p className="text-sm font-medium text-muted-foreground">
                {unpriced.length} recipe{unpriced.length !== 1 ? 's' : ''} without a menu price (hidden from menu):
              </p>
              <div className="flex flex-wrap gap-2 mt-2">
                {unpriced.map(r => (
                  <Link key={r.id} to={`/recipes/${r.id}`}>
                    <Badge variant="secondary" className="hover:bg-secondary cursor-pointer capitalize">
                      {r.name}
                    </Badge>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}