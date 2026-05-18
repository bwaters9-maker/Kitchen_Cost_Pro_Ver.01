import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Plus, Trash2 } from 'lucide-react';

export default function AddCateringEventDialog({ open, onClose, recipes, onAdd }) {
  const [name, setName] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [guestCount, setGuestCount] = useState('');
  const [location, setLocation] = useState('');
  const [notes, setNotes] = useState('');
  const [items, setItems] = useState([{ recipe_id: '', recipe_name: '', portions: '', station: '' }]);

  const updateItem = (i, field, value) => {
    const updated = [...items];
    updated[i] = { ...updated[i], [field]: value };
    if (field === 'recipe_id') {
      const recipe = recipes.find(r => r.id === value);
      updated[i].recipe_name = recipe?.name || '';
      updated[i].station = recipe?.station || '';
    }
    setItems(updated);
  };

  const addItem = () => setItems([...items, { recipe_id: '', recipe_name: '', portions: '', station: '' }]);
  const removeItem = (i) => setItems(items.filter((_, idx) => idx !== i));

  const handleSave = () => {
    if (!name || !date) return;
    const validItems = items.filter(it => it.recipe_id && it.portions);
    onAdd({
      name,
      event_date: date,
      guest_count: guestCount ? Number(guestCount) : undefined,
      location,
      notes,
      items: validItems.map(it => ({ ...it, portions: Number(it.portions) })),
    });
    setName(''); setDate(new Date().toISOString().split('T')[0]);
    setGuestCount(''); setLocation(''); setNotes('');
    setItems([{ recipe_id: '', recipe_name: '', portions: '', station: '' }]);
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Add Catering Event</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 mt-2">
          <div className="grid grid-cols-2 gap-3">
            <div className="col-span-2 space-y-1.5">
              <Label>Event Name / Client</Label>
              <Input value={name} onChange={e => setName(e.target.value)} placeholder="e.g. Smith Wedding" />
            </div>
            <div className="space-y-1.5">
              <Label>Date</Label>
              <Input type="date" value={date} onChange={e => setDate(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label>Guest Count</Label>
              <Input type="number" min="1" value={guestCount} onChange={e => setGuestCount(e.target.value)} placeholder="e.g. 120" />
            </div>
            <div className="col-span-2 space-y-1.5">
              <Label>Location <span className="text-muted-foreground text-xs">(optional)</span></Label>
              <Input value={location} onChange={e => setLocation(e.target.value)} placeholder="e.g. Grand Ballroom" />
            </div>
          </div>

          <div className="space-y-2">
            <Label>Menu Items</Label>
            {items.map((item, i) => (
              <div key={i} className="flex gap-2 items-center">
                <Select value={item.recipe_id} onValueChange={v => updateItem(i, 'recipe_id', v)}>
                  <SelectTrigger className="flex-1"><SelectValue placeholder="Recipe…" /></SelectTrigger>
                  <SelectContent>
                    {recipes.map(r => <SelectItem key={r.id} value={r.id}>{r.name}</SelectItem>)}
                  </SelectContent>
                </Select>
                <Input
                  type="number" min="1" placeholder="Qty"
                  className="w-20"
                  value={item.portions}
                  onChange={e => updateItem(i, 'portions', e.target.value)}
                />
                {items.length > 1 && (
                  <Button variant="ghost" size="icon" className="shrink-0 text-destructive" onClick={() => removeItem(i)}>
                    <Trash2 className="w-4 h-4" />
                  </Button>
                )}
              </div>
            ))}
            <Button variant="outline" size="sm" onClick={addItem} className="w-full gap-1">
              <Plus className="w-3.5 h-3.5" /> Add Item
            </Button>
          </div>

          <div className="space-y-1.5">
            <Label>Special Instructions <span className="text-muted-foreground text-xs">(optional)</span></Label>
            <Textarea value={notes} onChange={e => setNotes(e.target.value)} placeholder="Dietary restrictions, allergies, setup notes…" rows={2} />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={onClose}>Cancel</Button>
            <Button onClick={handleSave} disabled={!name || !date}>Save Event</Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}