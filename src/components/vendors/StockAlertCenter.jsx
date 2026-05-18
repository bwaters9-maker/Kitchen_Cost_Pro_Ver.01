import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { AlertCircle, CheckCircle2, TrendingDown } from 'lucide-react';
import { format } from 'date-fns';

export default function StockAlertCenter() {
  const queryClient = useQueryClient();

  const { data: alerts = [], isLoading } = useQuery({
    queryKey: ['stockAlerts'],
    queryFn: () => base44.entities.StockAlert.list()
  });

  const acknowledgeAlertMutation = useMutation({
    mutationFn: (alertId) => base44.entities.StockAlert.update(alertId, {
      status: 'acknowledged',
      acknowledged_by: 'current_user',
      acknowledged_at: new Date().toISOString()
    }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['stockAlerts'] })
  });

  const resolveAlertMutation = useMutation({
    mutationFn: ({ alertId, notes }) => base44.entities.StockAlert.update(alertId, {
      status: 'resolved',
      resolution_notes: notes
    }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['stockAlerts'] })
  });

  const activeAlerts = alerts.filter(a => a.status === 'active');
  const criticAlerts = activeAlerts.filter(a => a.alert_type === 'critical');
  const lowStockAlerts = activeAlerts.filter(a => a.alert_type === 'low_stock');

  const alertIcons = {
    critical: <AlertCircle className="w-5 h-5 text-red-600" />,
    low_stock: <TrendingDown className="w-5 h-5 text-yellow-600" />,
    overstock: <AlertCircle className="w-5 h-5 text-blue-600" />
  };

  const alertColors = {
    critical: 'bg-red-50 border-red-200',
    low_stock: 'bg-yellow-50 border-yellow-200',
    overstock: 'bg-blue-50 border-blue-200'
  };

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-xl font-bold mb-4">Stock Alerts</h3>
        <div className="grid grid-cols-3 gap-4 mb-6">
          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <p className="text-red-700 font-semibold">{criticAlerts.length} Critical</p>
            <p className="text-sm text-red-600">Immediate action needed</p>
          </div>
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
            <p className="text-yellow-700 font-semibold">{lowStockAlerts.length} Low Stock</p>
            <p className="text-sm text-yellow-600">Monitor closely</p>
          </div>
          <div className="bg-green-50 border border-green-200 rounded-lg p-4">
            <p className="text-green-700 font-semibold">{alerts.length - activeAlerts.length} Resolved</p>
            <p className="text-sm text-green-600">This session</p>
          </div>
        </div>
      </div>

      {isLoading ? (
        <div className="text-center text-muted-foreground">Loading alerts...</div>
      ) : activeAlerts.length === 0 ? (
        <div className="text-center py-8 text-muted-foreground">
          <CheckCircle2 className="w-8 h-8 mx-auto mb-2 text-green-600" />
          All stock levels are healthy
        </div>
      ) : (
        <div className="space-y-3">
          {activeAlerts.map(alert => (
            <div key={alert.id} className={`border rounded-lg p-4 ${alertColors[alert.alert_type]}`}>
              <div className="flex items-start justify-between mb-2">
                <div className="flex items-center gap-3">
                  {alertIcons[alert.alert_type]}
                  <div>
                    <p className="font-semibold">{alert.ingredient_name}</p>
                    <p className="text-sm text-muted-foreground">
                      {alert.alert_type === 'critical' ? 'Critical level' :
                       alert.alert_type === 'low_stock' ? 'Below reorder point' :
                       'Above par level'}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-bold">{alert.current_stock}</p>
                  <p className="text-xs text-muted-foreground">
                    {alert.alert_type === 'critical' ? `Reorder: ${alert.reorder_point}` :
                     alert.alert_type === 'low_stock' ? `Par: ${alert.par_level}` :
                     `Over par by ${alert.current_stock - alert.par_level}`}
                  </p>
                </div>
              </div>
              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => acknowledgeAlertMutation.mutate(alert.id)}
                >
                  Acknowledge
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => resolveAlertMutation.mutate({ alertId: alert.id, notes: 'Resolved by user' })}
                >
                  Resolve
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}