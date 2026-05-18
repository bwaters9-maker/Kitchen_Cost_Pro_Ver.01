import { useState, useMemo } from 'react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { format, parseISO } from 'date-fns';
import { cn } from '@/lib/utils';

const PRICE_TREND_VALUE = { high: 5, rising: 4, steady: 3, falling: 2, low: 1 };
const PRICE_TREND_LABEL = { 5: 'High', 4: 'Rising', 3: 'Steady', 2: 'Falling', 1: 'Low' };

const LINE_COLORS = [
  '#f97316', '#22c55e', '#3b82f6', '#a855f7', '#eab308',
  '#ec4899', '#14b8a6', '#f43f5e', '#84cc16', '#06b6d4',
];

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-card border border-border rounded-lg px-3 py-2 text-xs shadow-xl">
      <p className="text-muted-foreground mb-1">{label}</p>
      {payload.map((p, i) => (
        <div key={i} className="flex items-center gap-2">
          <span style={{ color: p.color }}>●</span>
          <span className="text-foreground">{p.name}:</span>
          <span className="font-semibold" style={{ color: p.color }}>{p.value}</span>
        </div>
      ))}
    </div>
  );
};

const RecipeScoreTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-card border border-border rounded-lg px-3 py-2 text-xs shadow-xl">
      <p className="text-muted-foreground mb-1">{label}</p>
      {payload.map((p, i) => (
        <div key={i} className="flex items-center gap-2">
          <span style={{ color: p.color }}>●</span>
          <span className="text-foreground">{p.name}:</span>
          <span className="font-semibold" style={{ color: p.color }}>{p.value}/10</span>
        </div>
      ))}
    </div>
  );
};

const PriceTrendTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-card border border-border rounded-lg px-3 py-2 text-xs shadow-xl">
      <p className="text-muted-foreground mb-1">{label}</p>
      {payload.map((p, i) => (
        <div key={i} className="flex items-center gap-2">
          <span style={{ color: p.color }}>●</span>
          <span className="text-foreground">{p.name}:</span>
          <span className="font-semibold" style={{ color: p.color }}>{PRICE_TREND_LABEL[p.value] || p.value}</span>
        </div>
      ))}
    </div>
  );
};

export default function TrendHistoryCharts({ reports }) {
  const [view, setView] = useState('recipes'); // 'recipes' | 'ingredients'

  // Sorted oldest → newest for chart left-to-right
  const sorted = useMemo(() =>
    [...reports].sort((a, b) => new Date(a.report_date) - new Date(b.report_date)),
    [reports]
  );

  // Collect all recipe names across all reports
  const recipeNames = useMemo(() => {
    const names = new Set();
    sorted.forEach(r => r.recipe_scores?.forEach(s => names.add(s.recipe_name)));
    return [...names].slice(0, 10); // cap at 10 lines
  }, [sorted]);

  // Collect all ingredient names across all reports
  const ingredientNames = useMemo(() => {
    const names = new Set();
    sorted.forEach(r => r.ingredient_price_trends?.forEach(i => names.add(i.ingredient_name)));
    return [...names].slice(0, 10);
  }, [sorted]);

  // Build chart data: one point per report date
  const recipeChartData = useMemo(() =>
    sorted.map(report => {
      const point = { date: format(parseISO(report.report_date), 'MMM d') };
      recipeNames.forEach(name => {
        const score = report.recipe_scores?.find(s => s.recipe_name === name);
        point[name] = score?.trend_score ?? null;
      });
      return point;
    }),
    [sorted, recipeNames]
  );

  const ingredientChartData = useMemo(() =>
    sorted.map(report => {
      const point = { date: format(parseISO(report.report_date), 'MMM d') };
      ingredientNames.forEach(name => {
        const ipt = report.ingredient_price_trends?.find(i => i.ingredient_name === name);
        point[name] = ipt ? (PRICE_TREND_VALUE[ipt.price_trend] ?? null) : null;
      });
      return point;
    }),
    [sorted, ingredientNames]
  );

  const hasEnoughData = sorted.length >= 2;

  return (
    <div className="space-y-4">
      {/* Toggle */}
      <div className="flex bg-secondary rounded-lg p-1 gap-1">
        <button
          onClick={() => setView('recipes')}
          className={cn('flex-1 text-xs py-1.5 rounded-md font-medium transition-colors', view === 'recipes' ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground')}
        >
          Recipe Scores
        </button>
        <button
          onClick={() => setView('ingredients')}
          className={cn('flex-1 text-xs py-1.5 rounded-md font-medium transition-colors', view === 'ingredients' ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground')}
        >
          Ingredient Prices
        </button>
      </div>

      {!hasEnoughData ? (
        <div className="text-center py-8 text-muted-foreground">
          <p className="text-sm font-medium">Not enough data yet</p>
          <p className="text-xs mt-1">Run at least 2 analyses to see trends over time.</p>
        </div>
      ) : view === 'recipes' ? (
        <div>
          <p className="text-xs text-muted-foreground mb-3">Trend score (1–10) per analysis run</p>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={recipeChartData} margin={{ top: 4, right: 4, bottom: 0, left: -20 }}>
              <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#888' }} axisLine={false} tickLine={false} />
              <YAxis domain={[0, 10]} tick={{ fontSize: 10, fill: '#888' }} axisLine={false} tickLine={false} />
              <Tooltip content={<RecipeScoreTooltip />} />
              <Legend wrapperStyle={{ fontSize: 10, paddingTop: 8 }} />
              {recipeNames.map((name, i) => (
                <Line
                  key={name}
                  type="monotone"
                  dataKey={name}
                  stroke={LINE_COLORS[i % LINE_COLORS.length]}
                  strokeWidth={2}
                  dot={{ r: 3, fill: LINE_COLORS[i % LINE_COLORS.length] }}
                  connectNulls
                />
              ))}
            </LineChart>
          </ResponsiveContainer>
        </div>
      ) : (
        <div>
          <p className="text-xs text-muted-foreground mb-3">Price level per analysis run (1=Low → 5=High)</p>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={ingredientChartData} margin={{ top: 4, right: 4, bottom: 0, left: -20 }}>
              <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#888' }} axisLine={false} tickLine={false} />
              <YAxis domain={[1, 5]} ticks={[1, 2, 3, 4, 5]} tickFormatter={v => PRICE_TREND_LABEL[v] || v} tick={{ fontSize: 9, fill: '#888' }} axisLine={false} tickLine={false} />
              <Tooltip content={<PriceTrendTooltip />} />
              <Legend wrapperStyle={{ fontSize: 10, paddingTop: 8 }} />
              {ingredientNames.map((name, i) => (
                <Line
                  key={name}
                  type="monotone"
                  dataKey={name}
                  stroke={LINE_COLORS[i % LINE_COLORS.length]}
                  strokeWidth={2}
                  dot={{ r: 3, fill: LINE_COLORS[i % LINE_COLORS.length] }}
                  connectNulls
                />
              ))}
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}