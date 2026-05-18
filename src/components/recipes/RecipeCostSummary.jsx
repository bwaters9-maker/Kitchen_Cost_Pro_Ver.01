import { DollarSign, TrendingUp, Target, Lightbulb, TrendingDown } from 'lucide-react';

export default function RecipeCostSummary({ recipe }) {
  const costPerPortion = recipe.cost_per_portion || 0;
  const foodCostPct = recipe.food_cost_percent || 0;
  const suggestedPrice = recipe.suggested_price || 0;
  const totalCost = recipe.total_cost || 0;
  const profitPerPortion = recipe.profit_per_portion ?? null;
  const profitMarginPct = recipe.profit_margin_percent ?? null;

  const fcColor = foodCostPct === 0
    ? 'text-muted-foreground'
    : foodCostPct <= 30 ? 'text-green-400'
    : foodCostPct <= 35 ? 'text-yellow-400'
    : 'text-red-400';

  const profitColor = profitPerPortion === null
    ? 'text-muted-foreground'
    : profitPerPortion >= 0 ? 'text-green-400' : 'text-red-400';

  return (
    <div className="bg-card border border-border rounded-xl p-6 space-y-4">
      <h3 className="text-lg font-semibold">Cost Summary</h3>

      <div className="space-y-3">
        <div className="flex items-center justify-between py-2 border-b border-border">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <DollarSign className="w-4 h-4" /> Total Recipe Cost
          </div>
          <span className="font-bold text-lg">${totalCost.toFixed(2)}</span>
        </div>

        <div className="flex items-center justify-between py-2 border-b border-border">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <DollarSign className="w-4 h-4" /> Cost per Portion
          </div>
          <span className="font-bold text-lg">${costPerPortion.toFixed(2)}</span>
        </div>

        <div className="flex items-center justify-between py-2 border-b border-border">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <TrendingUp className="w-4 h-4" /> Food Cost %
          </div>
          <span className={`font-bold text-lg ${fcColor}`}>
            {foodCostPct > 0 ? `${foodCostPct}%` : '—'}
          </span>
        </div>

        <div className="flex items-center justify-between py-2 border-b border-border">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Target className="w-4 h-4" /> Menu Price
          </div>
          <span className="font-bold text-lg">
            {recipe.menu_price ? `$${recipe.menu_price.toFixed(2)}` : '—'}
          </span>
        </div>

        {/* Profit per Serving */}
        <div className="flex items-center justify-between py-2 border-b border-border">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <TrendingDown className="w-4 h-4" /> Profit / Serving
          </div>
          <div className="text-right">
            <span className={`font-bold text-lg ${profitColor}`}>
              {profitPerPortion !== null ? `$${profitPerPortion.toFixed(2)}` : '—'}
            </span>
            {profitMarginPct !== null && (
              <p className={`text-xs ${profitColor}`}>{profitMarginPct}% margin</p>
            )}
          </div>
        </div>

        <div className="flex items-center justify-between py-2">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Lightbulb className="w-4 h-4" /> Suggested Price
          </div>
          <span className="font-bold text-lg text-primary">
            {suggestedPrice > 0 ? `$${suggestedPrice.toFixed(2)}` : '—'}
          </span>
        </div>
      </div>

      {/* Summary highlight when menu price set */}
      {profitPerPortion !== null && (
        <div className={`rounded-lg p-3 text-center text-sm font-medium ${
          profitPerPortion >= 0
            ? 'bg-green-500/10 text-green-400 border border-green-500/20'
            : 'bg-red-500/10 text-red-400 border border-red-500/20'
        }`}>
          {profitPerPortion >= 0
            ? `+$${profitPerPortion.toFixed(2)} profit per serving (${profitMarginPct}% margin)`
            : `⚠ Selling below cost by $${Math.abs(profitPerPortion).toFixed(2)} per serving`}
        </div>
      )}
    </div>
  );
}