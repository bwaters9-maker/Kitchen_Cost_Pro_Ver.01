import { useState, useMemo } from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Scale } from 'lucide-react';

export default function RecipeScaler({ recipe }) {
  const originalPortions = recipe.yield_quantity || 1;
  const [targetPortions, setTargetPortions] = useState(originalPortions);

  const scaleFactor = targetPortions > 0 ? targetPortions / originalPortions : 1;

  const scaledIngredients = useMemo(() =>
    (recipe.ingredients || []).map(ing => ({
      ...ing,
      scaledQty: (ing.quantity || 0) * scaleFactor,
    })),
    [recipe.ingredients, scaleFactor]
  );

  const formatQty = (num) => {
    if (!num) return '0';
    // Show up to 3 significant decimals, strip trailing zeros
    return parseFloat(num.toFixed(3)).toString();
  };

  return (
    <div className="bg-card border border-border rounded-xl p-6 space-y-4">
      <div className="flex items-center gap-2">
        <Scale className="w-5 h-5 text-primary" />
        <h3 className="font-semibold text-base">Recipe Scaler</h3>
      </div>

      <p className="text-xs text-muted-foreground">
        Original yield: <span className="text-foreground font-medium">{originalPortions} {recipe.yield_unit || 'portions'}</span>. Adjust below — the master recipe stays unchanged.
      </p>

      <div className="flex items-center gap-3">
        <Label className="text-sm whitespace-nowrap">Target portions</Label>
        <Input
          type="number"
          min={1}
          step={1}
          value={targetPortions}
          onChange={e => setTargetPortions(Math.max(1, Number(e.target.value)))}
          className="w-24 text-center"
        />
        <span className="text-xs text-muted-foreground">
          {scaleFactor !== 1 && `(${scaleFactor > 1 ? '+' : ''}${((scaleFactor - 1) * 100).toFixed(0)}%)`}
        </span>
      </div>

      {scaledIngredients.length > 0 && (
        <div className="space-y-1 pt-1">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">Scaled Quantities</p>
          <div className="divide-y divide-border rounded-lg border border-border overflow-hidden">
            {scaledIngredients.map((ing, i) => (
              <div key={i} className="flex items-center justify-between px-3 py-2 text-sm bg-secondary/20">
                <span className="truncate text-foreground">{ing.ingredient_name || 'Ingredient'}</span>
                <span className="font-semibold text-primary ml-3 whitespace-nowrap">
                  {formatQty(ing.scaledQty)} <span className="text-muted-foreground font-normal">{ing.unit}</span>
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {recipe.total_cost > 0 && (
        <div className="flex items-center justify-between text-sm pt-2 border-t border-border">
          <span className="text-muted-foreground">Scaled total cost</span>
          <span className="font-semibold text-primary">${((recipe.total_cost || 0) * scaleFactor).toFixed(2)}</span>
        </div>
      )}
    </div>
  );
}