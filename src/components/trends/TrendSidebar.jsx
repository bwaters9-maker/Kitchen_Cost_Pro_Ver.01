import { useState } from 'react';
import { createPortal } from 'react-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { TrendingUp, X, RefreshCw, Loader2, Flame, TrendingDown, Lightbulb, ChevronDown, ChevronUp, DollarSign, AlertTriangle, BarChart2 } from 'lucide-react';
import TrendHistoryCharts from './TrendHistoryCharts';
import { cn } from '@/lib/utils';
import TrendBadge from './TrendBadge';
import PriceBadge from './PriceBadge';
import { format } from 'date-fns';

export default function TrendSidebar() {
  const [open, setOpen] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [activeTab, setActiveTab] = useState('trends');
  const queryClient = useQueryClient();

  const { data: reports = [] } = useQuery({
    queryKey: ['trend-reports'],
    queryFn: () => base44.entities.TrendReport.list('-report_date', 12),
    enabled: open,
  });

  const latestReport = reports[0];

  const analyzeMutation = useMutation({
    mutationFn: () => base44.functions.invoke('analyzeTrends', {}),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['trend-reports'] });
      queryClient.invalidateQueries({ queryKey: ['recipes'] });
    },
  });

  return (
    <>
      {/* Trigger button in sidebar nav — rendered as a floating button */}
      <button
        onClick={() => setOpen(true)}
        className="flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-secondary transition-all w-full"
      >
        <TrendingUp className="w-5 h-5 text-orange-400" />
        Trend Report
        {latestReport && (
          <span className="ml-auto text-[10px] bg-orange-500/20 text-orange-400 rounded-full px-1.5 py-0.5">
            NEW
          </span>
        )}
      </button>

      {createPortal(
        <>
          {/* Overlay */}
          {open && (
            <div
              className="fixed inset-0 bg-black/50 z-[200]"
              onClick={() => setOpen(false)}
            />
          )}

          {/* Slide-out panel */}
          <div className={cn(
            'fixed top-0 right-0 h-full w-96 bg-card border-l border-border z-[201] flex flex-col transition-transform duration-300',
            open ? 'translate-x-0' : 'translate-x-full'
          )}>
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-border">
          <div>
            <h2 className="font-display text-lg font-bold">Trend Report</h2>
            {latestReport && (
              <p className="text-xs text-muted-foreground mt-0.5">
                Last updated: {format(new Date(latestReport.report_date), 'MMM d, yyyy')}
              </p>
            )}
          </div>
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={() => analyzeMutation.mutate()}
              disabled={analyzeMutation.isPending}
            >
              {analyzeMutation.isPending ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin mr-1.5" />
              ) : (
                <RefreshCw className="w-3.5 h-3.5 mr-1.5" />
              )}
              {analyzeMutation.isPending ? 'Analyzing…' : 'Refresh'}
            </Button>
            <Button size="icon" variant="ghost" onClick={() => setOpen(false)}>
              <X className="w-4 h-4" />
            </Button>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-border">
          <button
            onClick={() => setActiveTab('trends')}
            className={cn('flex-1 text-xs font-medium py-2.5 transition-colors', activeTab === 'trends' ? 'text-primary border-b-2 border-primary' : 'text-muted-foreground hover:text-foreground')}
          >
            Food Trends
          </button>
          <button
            onClick={() => setActiveTab('costs')}
            className={cn('flex-1 text-xs font-medium py-2.5 transition-colors', activeTab === 'costs' ? 'text-primary border-b-2 border-primary' : 'text-muted-foreground hover:text-foreground')}
          >
            Cost & Pricing
          </button>
          <button
            onClick={() => setActiveTab('history')}
            className={cn('flex-1 text-xs font-medium py-2.5 transition-colors flex items-center justify-center gap-1', activeTab === 'history' ? 'text-primary border-b-2 border-primary' : 'text-muted-foreground hover:text-foreground')}
          >
            <BarChart2 className="w-3 h-3" />
            History
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-5 space-y-6">
          {analyzeMutation.isPending && (
            <div className="bg-primary/10 border border-primary/20 rounded-lg p-4 text-sm text-primary text-center">
              <Loader2 className="w-5 h-5 animate-spin mx-auto mb-2" />
              Analyzing your menu against current food trends…
            </div>
          )}

          {!latestReport && !analyzeMutation.isPending && (
            <div className="text-center py-12 text-muted-foreground">
              <TrendingUp className="w-12 h-12 mx-auto mb-3 opacity-30" />
              <p className="font-medium">No trend data yet</p>
              <p className="text-sm mt-1">Click Refresh to run your first analysis.</p>
            </div>
          )}

          {latestReport && activeTab === 'trends' && (
            <>
              {/* Summary */}
              <div className="bg-secondary/50 rounded-lg p-4">
                <p className="text-sm leading-relaxed">{latestReport.summary}</p>
              </div>

              {/* Hot Trends */}
              {latestReport.hot_trends?.length > 0 && (
                <div>
                  <div className="flex items-center gap-2 mb-3">
                    <Flame className="w-4 h-4 text-orange-400" />
                    <h3 className="font-semibold text-sm">What's Hot Right Now</h3>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {latestReport.hot_trends.map((trend, i) => (
                      <span key={i} className="bg-orange-500/15 text-orange-400 border border-orange-500/25 text-xs px-2.5 py-1 rounded-full">
                        {trend}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Declining */}
              {latestReport.declining_trends?.length > 0 && (
                <div>
                  <div className="flex items-center gap-2 mb-3">
                    <TrendingDown className="w-4 h-4 text-red-400" />
                    <h3 className="font-semibold text-sm">Fading Out</h3>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {latestReport.declining_trends.map((trend, i) => (
                      <span key={i} className="bg-red-500/15 text-red-400 border border-red-500/25 text-xs px-2.5 py-1 rounded-full">
                        {trend}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Recipe Scores */}
              {latestReport.recipe_scores?.length > 0 && (
                <div>
                  <h3 className="font-semibold text-sm mb-3">Your Menu Items</h3>
                  <div className="space-y-2">
                    {[...latestReport.recipe_scores]
                      .sort((a, b) => (b.trend_score || 0) - (a.trend_score || 0))
                      .map((score, i) => (
                        <div key={i} className="bg-secondary/40 rounded-lg p-3">
                          <div className="flex items-center justify-between gap-2 mb-1">
                            <span className="text-sm font-medium truncate">{score.recipe_name}</span>
                            <TrendBadge status={score.trend_status} />
                          </div>
                          {score.trend_insight && (
                            <p className="text-xs text-muted-foreground leading-relaxed">{score.trend_insight}</p>
                          )}
                          {score.trend_score && (
                            <div className="mt-2">
                              <div className="flex justify-between text-[10px] text-muted-foreground mb-1">
                                <span>Trend Score</span>
                                <span>{score.trend_score}/10</span>
                              </div>
                              <div className="h-1.5 bg-secondary rounded-full overflow-hidden">
                                <div
                                  className={cn('h-full rounded-full transition-all', {
                                    'bg-orange-400': score.trend_score >= 8,
                                    'bg-green-400': score.trend_score >= 6 && score.trend_score < 8,
                                    'bg-blue-400': score.trend_score >= 4 && score.trend_score < 6,
                                    'bg-red-400': score.trend_score < 4,
                                  })}
                                  style={{ width: `${(score.trend_score / 10) * 100}%` }}
                                />
                              </div>
                            </div>
                          )}
                        </div>
                      ))}
                  </div>
                </div>
              )}

              {/* New Suggestions */}
              {latestReport.new_menu_suggestions?.length > 0 && (
                <div>
                  <button
                    className="flex items-center gap-2 w-full text-left"
                    onClick={() => setShowSuggestions(!showSuggestions)}
                  >
                    <Lightbulb className="w-4 h-4 text-yellow-400" />
                    <h3 className="font-semibold text-sm flex-1">New Item Suggestions</h3>
                    {showSuggestions ? <ChevronUp className="w-4 h-4 text-muted-foreground" /> : <ChevronDown className="w-4 h-4 text-muted-foreground" />}
                  </button>
                  {showSuggestions && (
                    <ul className="mt-3 space-y-2">
                      {latestReport.new_menu_suggestions.map((s, i) => (
                        <li key={i} className="text-sm text-muted-foreground bg-yellow-500/5 border border-yellow-500/15 rounded-lg px-3 py-2">
                          {s}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
            </>
          )}

          {latestReport && activeTab === 'costs' && (
            <>
              {/* Cost Summary */}
              <div className="bg-secondary/50 rounded-lg p-4">
                <p className="text-sm leading-relaxed">{latestReport.cost_summary || 'No cost summary available. Run a refresh to generate cost analysis.'}</p>
              </div>

              {/* Cost Watch Alerts */}
              {latestReport.cost_watch_alerts?.length > 0 && (
                <div>
                  <div className="flex items-center gap-2 mb-3">
                    <AlertTriangle className="w-4 h-4 text-yellow-400" />
                    <h3 className="font-semibold text-sm">Cost Watch Alerts</h3>
                  </div>
                  <ul className="space-y-2">
                    {latestReport.cost_watch_alerts.map((alert, i) => (
                      <li key={i} className="text-xs text-yellow-300 bg-yellow-500/10 border border-yellow-500/20 rounded-lg px-3 py-2">
                        {alert}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Menu Pricing Analysis */}
              {latestReport.menu_pricing_analysis?.length > 0 && (
                <div>
                  <div className="flex items-center gap-2 mb-3">
                    <DollarSign className="w-4 h-4 text-primary" />
                    <h3 className="font-semibold text-sm">Menu Pricing Health</h3>
                  </div>
                  <div className="space-y-2">
                    {latestReport.menu_pricing_analysis.map((item, i) => {
                      const statusColor = item.price_status === 'underpriced'
                        ? 'text-red-400 bg-red-500/10 border-red-500/20'
                        : item.price_status === 'overpriced'
                        ? 'text-orange-400 bg-orange-500/10 border-orange-500/20'
                        : 'text-green-400 bg-green-500/10 border-green-500/20';
                      return (
                        <div key={i} className="bg-secondary/40 rounded-lg p-3">
                          <div className="flex items-center justify-between gap-2 mb-1">
                            <span className="text-sm font-medium truncate">{item.recipe_name}</span>
                            <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border capitalize ${statusColor}`}>
                              {item.price_status || 'fair'}
                            </span>
                          </div>
                          <div className="flex items-center gap-3 text-xs text-muted-foreground mb-1">
                            {item.current_price > 0 && <span>Current: <span className="text-foreground font-medium">${item.current_price.toFixed(2)}</span></span>}
                            {item.recommended_price > 0 && (
                              <span>Suggested: <span className="text-primary font-medium">${item.recommended_price.toFixed(2)}</span></span>
                            )}
                            {item.food_cost_percent > 0 && <span>FC: {item.food_cost_percent.toFixed(1)}%</span>}
                          </div>
                          {item.price_note && (
                            <p className="text-xs text-muted-foreground leading-relaxed">{item.price_note}</p>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Ingredient Price Trends */}
              {latestReport.ingredient_price_trends?.length > 0 && (
                <div>
                  <h3 className="font-semibold text-sm mb-3">Ingredient Market Prices</h3>
                  <div className="space-y-1.5">
                    {latestReport.ingredient_price_trends.map((ipt, i) => (
                      <div key={i} className="flex items-start justify-between gap-3 bg-secondary/30 rounded-lg px-3 py-2">
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium truncate">{ipt.ingredient_name}</p>
                          {ipt.price_note && <p className="text-[11px] text-muted-foreground mt-0.5 leading-snug">{ipt.price_note}</p>}
                        </div>
                        <PriceBadge trend={ipt.price_trend} className="shrink-0 mt-0.5" />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {!latestReport.cost_summary && !latestReport.menu_pricing_analysis?.length && (
                <div className="text-center py-8 text-muted-foreground">
                  <DollarSign className="w-10 h-10 mx-auto mb-2 opacity-30" />
                  <p className="text-sm">No cost data yet.</p>
                  <p className="text-xs mt-1">Click Refresh to run cost analysis.</p>
                </div>
              )}
            </>
          )}

          {activeTab === 'history' && (
            <>
              <div className="bg-secondary/50 rounded-lg p-3 text-xs text-muted-foreground">
                Charts show how recipe trend scores and ingredient price levels have changed across your last {reports.length} analysis run{reports.length !== 1 ? 's' : ''}.
              </div>
              {reports.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <BarChart2 className="w-10 h-10 mx-auto mb-2 opacity-30" />
                  <p className="text-sm">No analyses run yet.</p>
                  <p className="text-xs mt-1">Click Refresh to generate your first report.</p>
                </div>
              ) : (
                <TrendHistoryCharts reports={reports} />
              )}
            </>
          )}
        </div>
      </div>
        </>,
        document.body
      )}
    </>
  );
}