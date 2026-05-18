import { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import DeliveryTracker from '@/components/vendors/DeliveryTracker';
import LogDeliveryDialog from '@/components/vendors/LogDeliveryDialog';
import StockAlertCenter from '@/components/vendors/StockAlertCenter';
import PurchaseOrderGenerator from '@/components/vendors/PurchaseOrderGenerator';
import PageTransition from '@/components/layout/PageTransition';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Truck, AlertTriangle, ShoppingCart, TrendingDown } from 'lucide-react';

export default function VendorManagement() {
  const [showDeliveryDialog, setShowDeliveryDialog] = useState(false);

  const { data: deliveries = [] } = useQuery({
    queryKey: ['deliveries'],
    queryFn: () => base44.entities.Delivery.list()
  });

  const { data: alerts = [] } = useQuery({
    queryKey: ['stockAlerts'],
    queryFn: () => base44.entities.StockAlert.list()
  });

  const { data: purchaseOrders = [] } = useQuery({
    queryKey: ['purchaseOrders'],
    queryFn: () => base44.entities.PurchaseOrder.list()
  });

  const stats = {
    totalDeliveries: deliveries.length,
    pendingOrders: purchaseOrders.filter(p => p.status === 'draft' || p.status === 'submitted').length,
    activeAlerts: alerts.filter(a => a.status === 'active').length,
    criticalAlerts: alerts.filter(a => a.status === 'active' && a.alert_type === 'critical').length
  };

  return (
    <PageTransition>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Vendor Management</h1>
          <p className="text-muted-foreground">Deliveries, stock alerts, and purchase orders</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <Truck className="w-4 h-4" /> Recent Deliveries
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold">{stats.totalDeliveries}</p>
              <p className="text-xs text-muted-foreground">Total logged</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <AlertTriangle className="w-4 h-4" /> Active Alerts
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold text-yellow-600">{stats.activeAlerts}</p>
              <p className="text-xs text-muted-foreground">
                {stats.criticalAlerts > 0 ? `${stats.criticalAlerts} critical` : 'All healthy'}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <ShoppingCart className="w-4 h-4" /> Purchase Orders
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold">{stats.pendingOrders}</p>
              <p className="text-xs text-muted-foreground">Pending submission</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <TrendingDown className="w-4 h-4" /> Usage Trends
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold">Coming Soon</p>
              <p className="text-xs text-muted-foreground">AI-powered analysis</p>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="alerts" className="space-y-4">
          <TabsList>
            <TabsTrigger value="alerts">Stock Alerts</TabsTrigger>
            <TabsTrigger value="deliveries">Deliveries</TabsTrigger>
            <TabsTrigger value="orders">Purchase Orders</TabsTrigger>
          </TabsList>

          <TabsContent value="alerts" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Stock Level Monitoring</CardTitle>
              </CardHeader>
              <CardContent>
                <StockAlertCenter />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="deliveries" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Vendor Deliveries</CardTitle>
              </CardHeader>
              <CardContent>
                <DeliveryTracker />
              </CardContent>
            </Card>
            <LogDeliveryDialog open={showDeliveryDialog} onClose={() => setShowDeliveryDialog(false)} />
          </TabsContent>

          <TabsContent value="orders" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Purchase Order Management</CardTitle>
              </CardHeader>
              <CardContent>
                <PurchaseOrderGenerator />
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </PageTransition>
  );
}