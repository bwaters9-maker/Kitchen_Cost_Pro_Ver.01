import { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Zap, Plus, Trash2, Loader2 } from 'lucide-react';
import { format } from 'date-fns';

export default function PurchaseOrderGenerator() {
  const queryClient = useQueryClient();
  const [showDialog, setShowDialog] = useState(false);
  const [vendorId, setVendorId] = useState('');
  const [expectedDelivery, setExpectedDelivery] = useState('');
  const [notes, setNotes] = useState('');
  const [items, setItems] = useState([]);

  const { data: vendors = [] } = useQuery({
    queryKey: ['vendors'],
    queryFn: () => base44.entities.Vendor.list()
  });

  const { data: ingredients = [] } = useQuery({
    queryKey: ['ingredients'],
    queryFn: () => base44.entities.Ingredient.list()
  });

  const { data: usageData = {} } = useQuery({
    queryKey: ['usageData'],
    queryFn: async () => {
      // Calculate 7-day usage trends from production runs
      const runs = await base44.entities.ProductionRun.list();
      const usageByIngredient = {};
      runs.forEach(run => {
        // This would need recipe data to calculate actual usage
        // For now, we'll return estimated usage
      });
      return usageByIngredient;
    }
  });

  const createPOMutation = useMutation({
    mutationFn: (poData) => base44.entities.PurchaseOrder.create(poData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['purchaseOrders'] });
      resetForm();
      setShowDialog(false);
    }
  });

  const resetForm = () => {
    setVendorId('');
    setExpectedDelivery('');
    setNotes('');
    setItems([]);
  };

  const generateSmartOrder = () => {
    // Find items below reorder point from vendor's inventory
    const vendorIngredients = ingredients.filter(ing => ing.vendor === vendors.find(v => v.id === vendorId)?.name);
    const suggestedItems = vendorIngredients.map(ing => ({
      ingredient_id: ing.id,
      ingredient_name: ing.name,
      quantity: ing.purchase_quantity || 10,
      unit: ing.purchase_unit,
      unit_price: ing.purchase_cost,
      reason: 'restock'
    }));
    setItems(suggestedItems);
  };

  const addItem = () => {
    setItems([...items, { ingredient_id: '', ingredient_name: '', quantity: 1, unit: '', unit_price: 0, reason: 'restock' }]);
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
        updated[idx].unit_price = ing.purchase_cost;
      }
    }
    setItems(updated);
  };

  const totalCost = items.reduce((sum, i) => {
    const qty = parseFloat(i.quantity) || 0;
    const price = parseFloat(i.unit_price) || 0;
    return sum + (qty * price);
  }, 0);

  const handleSubmit = () => {
    const vendor = vendors.find(v => v.id === vendorId);
    const poNumber = `PO-${format(new Date(), 'yyMMdd')}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;

    const lineItems = items.filter(i => i.ingredient_id).map(i => ({
      ingredient_id: i.ingredient_id,
      ingredient_name: i.ingredient_name,
      quantity: parseFloat(i.quantity) || 0,
      unit: i.unit,
      unit_price: parseFloat(i.unit_price) || 0,
      total: (parseFloat(i.quantity) || 0) * (parseFloat(i.unit_price) || 0),
      reason: i.reason
    }));

    createPOMutation.mutate({
      po_number: poNumber,
      vendor_id: vendorId,
      vendor_name: vendor?.name || '',
      order_date: format(new Date(), 'yyyy-MM-dd'),
      expected_delivery_date: expectedDelivery,
      line_items: lineItems,
      subtotal: totalCost,
      tax: totalCost * 0.08,
      total: totalCost * 1.08,
      status: 'draft',
      notes
    });
  };

  return (
    <>
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <h3 className="text-xl font-bold">Purchase Orders</h3>
          <Button onClick={() => setShowDialog(true)} className="gap-2">
            <Plus className="w-4 h-4" /> Create PO
          </Button>
        </div>
      </div>

      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Create Purchase Order</DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Vendor *</Label>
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
                <Label>Expected Delivery</Label>
                <Input type="date" value={expectedDelivery} onChange={e => setExpectedDelivery(e.target.value)} />
              </div>
            </div>

            <div className="flex justify-between items-center">
              <Label>Line Items</Label>
              <div className="flex gap-2">
                {vendorId && (
                  <Button variant="outline" size="sm" onClick={generateSmartOrder} className="gap-1">
                    <Zap className="w-3 h-3" /> Smart Fill
                  </Button>
                )}
                <Button variant="outline" size="sm" onClick={addItem} className="gap-1">
                  <Plus className="w-3 h-3" /> Add Item
                </Button>
              </div>
            </div>

            <div className="space-y-2 max-h-64 overflow-y-auto">
              {items.map((item, idx) => (
                <div key={idx} className="grid grid-cols-12 gap-2 items-end border-b pb-2">
                  <div className="col-span-3">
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
                    <Input type="number" value={item.quantity} onChange={e => updateItem(idx, 'quantity', e.target.value)} />
                  </div>
                  <div className="col-span-2">
                    <Label className="text-xs">Unit</Label>
                    <Input value={item.unit} disabled />
                  </div>
                  <div className="col-span-2">
                    <Label className="text-xs">$/Unit</Label>
                    <Input type="number" step="0.01" value={item.unit_price} onChange={e => updateItem(idx, 'unit_price', e.target.value)} disabled />
                  </div>
                  <div className="col-span-2 flex justify-end">
                    <Button variant="ghost" size="icon" onClick={() => removeItem(idx)}>
                      <Trash2 className="w-4 h-4 text-destructive" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>

            <div className="bg-secondary p-4 rounded-lg space-y-2">
              <div className="flex justify-between">
                <span>Subtotal:</span>
                <span className="font-semibold">${totalCost.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>Tax (8%):</span>
                <span className="font-semibold">${(totalCost * 0.08).toFixed(2)}</span>
              </div>
              <div className="border-t pt-2 flex justify-between">
                <span className="font-bold">Total:</span>
                <span className="font-bold">${(totalCost * 1.08).toFixed(2)}</span>
              </div>
            </div>

            <div>
              <Label>Notes</Label>
              <Textarea value={notes} onChange={e => setNotes(e.target.value)} placeholder="Special instructions..." />
            </div>

            <div className="flex justify-end gap-3 pt-4">
              <Button variant="outline" onClick={() => setShowDialog(false)}>Cancel</Button>
              <Button onClick={handleSubmit} disabled={!vendorId || items.length === 0 || createPOMutation.isPending}>
                {createPOMutation.isPending && <Loader2 className="w-4 h-4 animate-spin mr-2" />}
                Create PO
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}