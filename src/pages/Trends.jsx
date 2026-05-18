import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { RefreshCw, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { Skeleton } from '@/components/ui/skeleton';
import TrendHistoryCharts from '@/components/trends/TrendHistoryCharts';
import TrendDetailModal from '@/components/trends/TrendDetailModal';

const FOOD_PHOTOS = [
  '1504674900247-0877df9cc836',
  '1512621776951-a57141f2eefd',
  '1498837167922-ddd27525d352',
  '1555939594-58d7cb561ad1',
  '1482049016688-2d3e1b311543',
  '1490645935967-10de6ba17061',
  '1565299624946-b28f40a0ae38',
  '1567620905732-2d1ec7ab7445',
  '1540189549259-59d36d3a9c18',
  '1476224203421-74177f19e8d9',
  '1547592166-23ac45744acd',
  '1473093226795-af9932fe5856',
];

function getTrendImageUrl(index) {
  const id = FOOD_PHOTOS[index % FOOD_PHOTOS.length];
  return `https://images.unsplash.com/photo-${id}?w=400&h=225&fit=crop&auto=format&q=80`;
}

function TrendCard({ trend, index, onClick, dim }) {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <div
      className={`group cursor-pointer ${dim ? 'opacity-75 hover:opacity-100' : ''} transition-opacity`}
      onClick={() => onClick(trend)}
    >
      <div className="relative bg-secondary rounded-lg overflow-hidden mb-3 aspect-video">
        {!imgFailed ? (
          <img
            src={getTrendImageUrl(index)}
            alt={trend}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            onError={() => setImgFailed(true)}
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-4xl">🍽️</div>
        )}
      </div>
      <p className={`font-medium text-sm hover:underline underline-offset-2 ${dim ? 'text-muted-foreground' : 'text-foreground'}`}>
        {trend}
      </p>
    </div>
  );
}

export default function Trends() {
  const [selectedTopic, setSelectedTopic] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const { data: trendReports = [], isLoading, refetch } = useQuery({
    queryKey: ['trendReports'],
    queryFn: () => base44.entities.TrendReport.list('-report_date', 50),
  });

  const latestReport = trendReports[0];

  const handleTrendClick = (topic) => {
    setSelectedTopic(topic);
    setModalOpen(true);
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      await base44.functions.invoke('analyzeTrends', {});
      await refetch();
      toast.success('Trends updated successfully');
    } catch (error) {
      toast.error('Failed to update trends');
    } finally {
      setIsRefreshing(false);
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-48" />
        <Skeleton className="h-96" />
        <Skeleton className="h-96" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold font-display">Market Trends</h1>
          <p className="text-muted-foreground mt-1">
            {latestReport ? `Last updated ${new Date(latestReport.report_date).toLocaleDateString()}` : 'No data yet'}
          </p>
        </div>
        <Button onClick={handleRefresh} disabled={isRefreshing}>
          {isRefreshing ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <RefreshCw className="w-4 h-4 mr-2" />}
          {isRefreshing ? 'Analyzing...' : 'Refresh'}
        </Button>
      </div>

      {!latestReport ? (
        <div className="bg-card border border-border rounded-xl p-12 text-center">
          <p className="text-muted-foreground mb-4">No trend data available yet.</p>
          <Button onClick={handleRefresh} disabled={isRefreshing}>
            {isRefreshing ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <RefreshCw className="w-4 h-4 mr-2" />}
            {isRefreshing ? 'Analyzing...' : 'Generate First Report'}
          </Button>
        </div>
      ) : (
        <div className="space-y-6">
          <div className="bg-card border border-border rounded-xl p-6">
            <h2 className="text-xl font-semibold font-display mb-4">Summary</h2>
            <p className="text-foreground leading-relaxed">{latestReport.summary}</p>
          </div>

          {latestReport.hot_trends?.length > 0 && (
            <div className="bg-card border border-border rounded-xl p-6">
              <h2 className="text-xl font-semibold font-display mb-4">🔥 Hot Trends</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {latestReport.hot_trends.map((trend, i) => (
                  <TrendCard key={i} trend={trend} index={i} onClick={handleTrendClick} dim={false} />
                ))}
              </div>
            </div>
          )}

          {latestReport.declining_trends?.length > 0 && (
            <div className="bg-card border border-border rounded-xl p-6">
              <h2 className="text-xl font-semibold font-display mb-4">📉 Declining Trends</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {latestReport.declining_trends.map((trend, i) => (
                  <TrendCard key={i} trend={trend} index={(latestReport.hot_trends?.length || 0) + i} onClick={handleTrendClick} dim={true} />
                ))}
              </div>
            </div>
          )}

          {latestReport.recipe_scores?.length > 0 && (
            <div className="bg-card border border-border rounded-xl p-6">
              <h2 className="text-xl font-semibold font-display mb-4">Recipe Trend Alignment</h2>
              <div className="space-y-4">
                {latestReport.recipe_scores.map((score, i) => (
                  <div key={i} className="pb-4 border-b border-border last:border-b-0 last:pb-0">
                    <div className="flex items-center justify-between mb-2">
                      <p className="font-medium">{score.recipe_name}</p>
                      <button
                        onClick={() => handleTrendClick(`Why is "${score.recipe_name}" labeled as "${score.trend_status}"? ${score.trend_insight}`)}
                        className={`text-sm font-semibold px-2 py-1 rounded hover:opacity-80 transition-opacity cursor-pointer ${
                          score.trend_status === 'hot' ? 'bg-accent/20 text-accent' :
                          score.trend_status === 'trending' ? 'bg-accent/10 text-accent' :
                          score.trend_status === 'stable' ? 'bg-primary/10 text-primary' :
                          'bg-muted/20 text-muted-foreground'
                        }`}
                      >
                        {score.trend_status}
                      </button>
                    </div>
                    <p className="text-sm text-muted-foreground">{score.trend_insight}</p>
                    <div className="text-xs text-muted-foreground mt-2">Score: {score.trend_score}/10</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {latestReport.menu_pricing_analysis?.length > 0 && (
            <div className="bg-card border border-border rounded-xl p-6">
              <h2 className="text-xl font-semibold font-display mb-4">Pricing Analysis</h2>
              <div className="space-y-4">
                {latestReport.menu_pricing_analysis.map((item, i) => (
                  <div key={i} className="pb-4 border-b border-border last:border-b-0 last:pb-0">
                    <div className="flex items-center justify-between mb-2">
                      <p className="font-medium">{item.recipe_name}</p>
                      <button
                        onClick={() => handleTrendClick(`Why is "${item.recipe_name}" priced as "${item.price_status}"? ${item.price_note}`)}
                        className={`text-sm font-semibold px-2 py-1 rounded hover:opacity-80 transition-opacity cursor-pointer ${
                          item.price_status === 'underpriced' ? 'bg-accent/20 text-accent' :
                          item.price_status === 'fair' ? 'bg-primary/10 text-primary' :
                          'bg-destructive/10 text-destructive'
                        }`}
                      >
                        {item.price_status}
                      </button>
                    </div>
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <p className="text-muted-foreground">Current Price</p>
                        <p className="font-semibold">${item.current_price?.toFixed(2)}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Recommended</p>
                        <p className="font-semibold text-accent">${item.recommended_price?.toFixed(2)}</p>
                      </div>
                    </div>
                    <p className="text-xs text-muted-foreground mt-2">{item.price_note}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          <TrendHistoryCharts reports={trendReports} />
        </div>
      )}

      <TrendDetailModal open={modalOpen} onOpenChange={setModalOpen} topic={selectedTopic} />
    </div>
  );
}