import { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Plus, Truck, CheckCircle2, AlertCircle } from 'lucide-react';
import { format } from 'date-fns';

export default function DeliveryTracker() {
  const [showForm, setShowForm] = useState(false);
  const [vendorFilter, setVendorFilter] = useState('all');
  const queryClient = useQueryClient();

  const { data: deliveries = [], isLoading } = useQuery({
    queryKey: ['deliveries'],
    queryFn: () => base44.entities.Delivery.list()
  });

  const { data: vendors = [] } = useQuery({
    queryKey: ['vendors'],
    queryFn: () => base44.entities.Vendor.list()
  });

  const updateStatusMutation = useMutation({
    mutationFn: ({ id, status }) => base44.entities.Delivery.update(id, { status }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['deliveries'] })
  });

  const filtered = vendorFilter === 'all' 
    ? deliveries 
    : deliveries.filter(d => d.vendor_id === vendorFilter);

  const statusColors = {
    pending: 'bg-yellow-50 border-yellow-200',
    received: 'bg-blue-50 border-blue-200',
    verified: 'bg-green-50 border-green-200',
    cancelled: 'bg-gray-50 border-gray-200'
  };

  const statusIcons = {
    pending: <AlertCircle className="w-4 h-4 text-yellow-600" />,
    received: <Truck className="w-4 h-4 text-blue-600" />,
    verified: <CheckCircle2 className="w-4 h-4 text-green-600" />
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h3 className="text-xl font-bold">Delivery Tracking</h3>
        <Button onClick={() => setShowForm(!showForm)} size="sm" className="gap-2">
          <Plus className="w-4 h-4" /> Log Delivery
        </Button>
      </div>

      <div className="flex gap-2 items-center">
        <select
          value={vendorFilter}
          onChange={(e) => setVendorFilter(e.target.value)}
          className="px-3 py-2 border border-border rounded-lg text-sm"
        >
          <option value="all">All Vendors</option>
          {vendors.map(v => (
            <option key={v.id} value={v.id}>{v.name}</option>
          ))}
        </select>
      </div>

      {isLoading ? (
        <div className="text-center text-muted-foreground">Loading deliveries...</div>
      ) : filtered.length === 0 ? (
        <div className="text-center text-muted-foreground py-8">No deliveries logged</div>
      ) : (
        <div className="space-y-3">
          {filtered.map(delivery => (
            <div key={delivery.id} className={`border rounded-lg p-4 ${statusColors[delivery.status]}`}>
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  {statusIcons[delivery.status]}
                  <div>
                    <p className="font-semibold">{delivery.vendor_name}</p>
                    <p className="text-sm text-muted-foreground">
                      {format(new Date(delivery.delivery_date), 'MMM d, yyyy')}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-bold">${delivery.total_cost?.toFixed(2) || '0.00'}</p>
                  <span className={`text-xs px-2 py-1 rounded-full ${
                    delivery.status === 'verified' ? 'bg-green-200 text-green-700' :
                    delivery.status === 'received' ? 'bg-blue-200 text-blue-700' :
                    'bg-yellow-200 text-yellow-700'
                  }`}>
                    {delivery.status.charAt(0).toUpperCase() + delivery.status.slice(1)}
                  </span>
                </div>
              </div>

              {delivery.items?.length > 0 && (
                <div className="mb-3 space-y-1">
                  {delivery.items.slice(0, 3).map((item, idx) => (
                    <p key={idx} className="text-sm">
                      {item.ingredient_name}: {item.quantity_received} {item.unit}
                    </p>
                  ))}
                  {delivery.items.length > 3 && (
                    <p className="text-xs text-muted-foreground">+{delivery.items.length - 3} more items</p>
                  )}
                </div>
              )}

              {delivery.status !== 'verified' && (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => updateStatusMutation.mutate({ 
                    id: delivery.id, 
                    status: delivery.status === 'pending' ? 'received' : 'verified' 
                  })}
                >
                  Mark {delivery.status === 'pending' ? 'Received' : 'Verified'}
                </Button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}