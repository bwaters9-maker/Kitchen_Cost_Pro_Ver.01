import { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plus, Trash2, Loader2 } from 'lucide-react';
import { format } from 'date-fns';

export default function LogDeliveryDialog({ open, onClose }) {
  const queryClient = useQueryClient();
  const [vendorId, setVendorId] = useState('');
  const [deliveryDate, setDeliveryDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [receivedBy, setReceivedBy] = useState('');
  const [notes, setNotes] = useState('');
  const [items, setItems] = useState([{ ingredient_id: '', ingredient_name: '', quantity_received: '', unit: '', unit_cost: '' }]);

  const { data: vendors = [] } = useQuery({
    queryKey: ['vendors'],
    queryFn: () => base44.entities.Vendor.list()
  });

  const { data: ingredients = [] } = useQuery({
    queryKey: ['ingredients'],
    queryFn: () => base44.entities.Ingredient.list()
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.Delivery.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['deliveries'] });
      resetForm();
      onClose();
    }
  });

  const resetForm = () => {
    setVendorId('');
    setDeliveryDate(format(new Date(), 'yyyy-MM-dd'));
    setReceivedBy('');
    setNotes('');
    setItems([{ ingredient_id: '', ingredient_name: '', quantity_received: '', unit: '', unit_cost: '' }]);
  };

  const addItem = () => {
    setItems([...items, { ingredient_id: '', ingredient_name: '', quantity_received: '', unit: '', unit_cost: '' }]);
  };

  const removeItem = (idx) => {
    setItems(items.filter((_, i) => i !== idx));
  };

  const updateItem = (idx, field, value) => {
    const updated = [...items];
    updated[idx] = { ...updated[idx], [field]: value };
    if (field === 'ingredient_id') {
      const ing = ingredients.find(i => i.id === value);
      if (ing) {
        updated[idx].ingredient_name = ing.name;
        updated[idx].unit = ing.purchase_unit;
        updated[idx].unit_cost = ing.purchase_cost || 0;
      }
    }
    setItems(updated);
  };

  const handleSubmit = () => {
    const vendor = vendors.find(v => v.id === vendorId);
    const processedItems = items.filter(i => i.ingredient_id).map(i => ({
      ...i,
      quantity_received: parseFloat(i.quantity_received) || 0,
      unit_cost: parseFloat(i.unit_cost) || 0,
      total_cost: (parseFloat(i.quantity_received) || 0) * (parseFloat(i.unit_cost) || 0)
    }));

    const totalCost = processedItems.reduce((sum, i) => sum + i.total_cost, 0);

    createMutation.mutate({
      vendor_id: vendorId,
      vendor_name: vendor?.name || '',
      delivery_date: deliveryDate,
      received_by: receivedBy,
      notes,
      items: processedItems,
      total_cost: totalCost,
      status: 'received'
    });
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Log Delivery</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Vendor</Label>
              <Select value={vendorId} onValueChange={setVendorId}>
                <SelectTrigger><SelectValue placeholder="Select vendor" /></SelectTrigger>
                <SelectContent>
                  {vendors.map(v => (
                    <SelectItem key={v.id} value={v.id}>{v.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Delivery Date</Label>
              <Input type="date" value={deliveryDate} onChange={e => setDeliveryDate(e.target.value)} />
            </div>
          </div>

          <div>
            <Label>Received By</Label>
            <Input value={receivedBy} onChange={e => setReceivedBy(e.target.value)} placeholder="Staff name" />
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label>Items</Label>
              <Button variant="outline" size="sm" onClick={addItem} className="gap-1">
                <Plus className="w-3 h-3" /> Add Item
              </Button>
            </div>
            {items.map((item, idx) => (
              <div key={idx} className="grid grid-cols-12 gap-2 items-end border-b pb-3">
                <div className="col-span-4">
                  <Label className="text-xs">Ingredient</Label>
                  <Select value={item.ingredient_id} onValueChange={v => updateItem(idx, 'ingredient_id', v)}>
                    <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                    <SelectContent>
                      {ingredients.map(ing => (
                        <SelectItem key={ing.id} value={ing.id}>{ing.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="col-span-2">
                  <Label className="text-xs">Qty</Label>
                  <Input type="number" value={item.quantity_received} onChange={e => updateItem(idx, 'quantity_received', e.target.value)} />
                </div>
                <div className="col-span-2">
                  <Label className="text-xs">Unit</Label>
                  <Input value={item.unit} onChange={e => updateItem(idx, 'unit', e.target.value)} />
                </div>
                <div className="col-span-2">
                  <Label className="text-xs">$/Unit</Label>
                  <Input type="number" step="0.01" value={item.unit_cost} onChange={e => updateItem(idx, 'unit_cost', e.target.value)} />
                </div>
                <div className="col-span-2 flex justify-end">
                  {items.length > 1 && (
                    <Button variant="ghost" size="icon" onClick={() => removeItem(idx)}>
                      <Trash2 className="w-4 h-4 text-destructive" />
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>

          <div>
            <Label>Notes</Label>
            <Textarea value={notes} onChange={e => setNotes(e.target.value)} placeholder="Quality issues, damages, etc." />
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <Button variant="outline" onClick={onClose}>Cancel</Button>
            <Button onClick={handleSubmit} disabled={!vendorId || createMutation.isPending}>
              {createMutation.isPending && <Loader2 className="w-4 h-4 animate-spin mr-2" />}
              Log Delivery
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}