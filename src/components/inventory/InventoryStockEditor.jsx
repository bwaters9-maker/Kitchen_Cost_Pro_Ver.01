import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Save } from 'lucide-react';

export default function InventoryStockEditor({ item, open, onClose, onSave }) {
  const [form, setForm] = useState({
    current_stock: item?.current_stock ?? 0,
    stock_unit: item?.stock_unit || '',
    reorder_point: item?.reorder_point ?? 0,
    reorder_quantity: item?.reorder_quantity ?? 0,
    par_level: item?.par_level ?? 0,
    location: item?.location || '',
    last_counted: item?.last_counted || new Date().toISOString().split('T')[0],
    notes: item?.notes || '',
  });

  const set = (field, value) => setForm(f => ({ ...f, [field]: value }));

  const handleSave = () => {
    onSave({ ...item, ...form });
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Edit Stock — {item?.ingredient_name}</DialogTitle>
        </DialogHeader>

        <div className="space-y-4 pt-2">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label>Current Stock</Label>
              <Input type="number" min="0" step="0.01" value={form.current_stock}
                onChange={e => set('current_stock', parseFloat(e.target.value) || 0)} />
            </div>
            <div className="space-y-1">
              <Label>Stock Unit</Label>
              <Input value={form.stock_unit} placeholder="e.g. lb, kg, each"
                onChange={e => set('stock_unit', e.target.value)} />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label>Reorder Point</Label>
              <Input type="number" min="0" step="0.01" value={form.reorder_point}
                onChange={e => set('reorder_point', parseFloat(e.target.value) || 0)} />
            </div>
            <div className="space-y-1">
              <Label>Reorder Quantity</Label>
              <Input type="number" min="0" step="0.01" value={form.reorder_quantity}
                onChange={e => set('reorder_quantity', parseFloat(e.target.value) || 0)} />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label>Par Level</Label>
              <Input type="number" min="0" step="0.01" value={form.par_level}
                onChange={e => set('par_level', parseFloat(e.target.value) || 0)} />
            </div>
            <div className="space-y-1">
              <Label>Storage Location</Label>
              <Input value={form.location} placeholder="Walk-in, Dry Storage…"
                onChange={e => set('location', e.target.value)} />
            </div>
          </div>

          <div className="space-y-1">
            <Label>Last Counted</Label>
            <Input type="date" value={form.last_counted}
              onChange={e => set('last_counted', e.target.value)} />
          </div>

          <div className="space-y-1">
            <Label>Notes</Label>
            <Input value={form.notes} placeholder="Optional notes"
              onChange={e => set('notes', e.target.value)} />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={onClose}>Cancel</Button>
            <Button onClick={handleSave}>
              <Save className="w-4 h-4 mr-2" /> Save
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}