import { TrendingUp, TrendingDown } from 'lucide-react';

export default function RecipeTrendCard({ recipe }) {
  if (!recipe.trend_status) {
    return null;
  }

  const trendIcon = recipe.trend_status === 'declining' ? (
    <TrendingDown className="w-5 h-5 text-destructive" />
  ) : (
    <TrendingUp className="w-5 h-5 text-accent" />
  );

  const statusColors = {
    hot: 'bg-accent/20 text-accent border-accent/30',
    trending: 'bg-accent/10 text-accent border-accent/20',
    stable: 'bg-primary/10 text-primary border-primary/20',
    declining: 'bg-destructive/10 text-destructive border-destructive/20',
    unknown: 'bg-muted/10 text-muted-foreground border-muted/20',
  };

  return (
    <div className={`bg-card border rounded-xl p-6 space-y-4 border-border ${statusColors[recipe.trend_status]}`}>
      <div className="flex items-start justify-between">
        <div>
          <h3 className="text-lg font-semibold flex items-center gap-2">
            {trendIcon}
            Trend Status
          </h3>
        </div>
        <span className={`text-sm font-bold px-3 py-1 rounded-full ${statusColors[recipe.trend_status]}`}>
          {recipe.trend_status.charAt(0).toUpperCase() + recipe.trend_status.slice(1)}
        </span>
      </div>

      {recipe.trend_insight && (
        <p className="text-sm text-foreground leading-relaxed">
          {recipe.trend_insight}
        </p>
      )}

      {recipe.trend_score && (
        <div className="flex items-center gap-3 pt-2 border-t border-border/50">
          <span className="text-xs text-muted-foreground uppercase tracking-wider">Trend Score</span>
          <div className="flex items-center gap-1">
            <div className="w-24 h-2 bg-muted rounded-full overflow-hidden">
              <div
                className="h-full bg-accent rounded-full"
                style={{ width: `${(recipe.trend_score / 10) * 100}%` }}
              />
            </div>
            <span className="text-sm font-bold">{recipe.trend_score}/10</span>
          </div>
        </div>
      )}

      {recipe.trend_updated && (
        <p className="text-xs text-muted-foreground">
          Last updated {new Date(recipe.trend_updated).toLocaleDateString()}
        </p>
      )}
    </div>
  );
}