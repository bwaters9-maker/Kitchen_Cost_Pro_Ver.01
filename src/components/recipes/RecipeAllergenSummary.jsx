import AllergenBadges from '@/components/ingredients/AllergenBadges';
import { ShieldAlert, ShieldCheck } from 'lucide-react';

export default function RecipeAllergenSummary({ ingredientLines, allIngredients, allRecipes = [] }) {
  // Build a unified lookup: real ingredients + sub-recipes (with their collected allergens)
  const subRecipeAllergenMap = {};
  allRecipes.forEach(r => {
    const recipeAllergens = new Set();
    (r.ingredients || []).forEach(line => {
      const ing = allIngredients.find(i => i.id === line.ingredient_id);
      (ing?.allergens || []).forEach(a => recipeAllergens.add(a));
    });
    subRecipeAllergenMap[`recipe:${r.id}`] = Array.from(recipeAllergens);
  });

  const allergenSet = new Set();
  const allergenSources = {};

  ingredientLines.forEach(line => {
    const isSubRecipe = line.ingredient_id?.startsWith('recipe:');
    let allergens = [];
    if (isSubRecipe) {
      allergens = subRecipeAllergenMap[line.ingredient_id] || [];
    } else {
      const ing = allIngredients.find(i => i.id === line.ingredient_id);
      allergens = ing?.allergens || [];
    }
    allergens.forEach(a => {
      allergenSet.add(a);
      if (!allergenSources[a]) allergenSources[a] = [];
      allergenSources[a].push(line.ingredient_name);
    });
  });

  const allergens = Array.from(allergenSet);

  return (
    <div className="bg-card border border-border rounded-xl p-6 space-y-4">
      <div className="flex items-center gap-2">
        {allergens.length > 0
          ? <ShieldAlert className="w-5 h-5 text-yellow-400" />
          : <ShieldCheck className="w-5 h-5 text-green-400" />}
        <h3 className="text-lg font-semibold">Allergen Alerts</h3>
      </div>

      {allergens.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          {ingredientLines.length === 0
            ? 'Add ingredients to check for allergens.'
            : 'No allergens detected in this recipe.'}
        </p>
      ) : (
        <div className="space-y-3">
          <AllergenBadges allergens={allergens} />
          <div className="space-y-1.5 pt-1">
            {allergens.map(a => (
              <div key={a} className="text-xs text-muted-foreground">
                <span className="font-medium text-foreground capitalize">{a.replace(/_/g, ' ')}</span>
                {' — '}
                {allergenSources[a].join(', ')}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}