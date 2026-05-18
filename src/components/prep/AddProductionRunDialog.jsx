import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

export default function AddProductionRunDialog({ open, onClose, recipes, onAdd }) {
  const [recipeId, setRecipeId] = useState('');
  const [portions, setPortions] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [notes, setNotes] = useState('');

  const selected = recipes.find(r => r.id === recipeId);

  const handleAdd = () => {
    if (!recipeId || !portions || !date) return;
    onAdd({
      recipe_id: recipeId,
      recipe_name: selected?.name || '',
      portions: Number(portions),
      scheduled_date: date,
      station: selected?.station || '',
      notes,
      is_complete: false,
    });
    setRecipeId(''); setPortions(''); setNotes('');
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Add to Production Queue</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 mt-2">
          <div className="space-y-1.5">
            <Label>Recipe</Label>
            <Select value={recipeId} onValueChange={setRecipeId}>
              <SelectTrigger><SelectValue placeholder="Select a recipe…" /></SelectTrigger>
              <SelectContent>
                {recipes.map(r => (
                  <SelectItem key={r.id} value={r.id}>{r.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Portions</Label>
              <Input type="number" min="1" value={portions} onChange={e => setPortions(e.target.value)} placeholder="e.g. 50" />
            </div>
            <div className="space-y-1.5">
              <Label>Date</Label>
              <Input type="date" value={date} onChange={e => setDate(e.target.value)} />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label>Notes <span className="text-muted-foreground text-xs">(optional)</span></Label>
            <Input value={notes} onChange={e => setNotes(e.target.value)} placeholder="Any special instructions…" />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={onClose}>Cancel</Button>
            <Button onClick={handleAdd} disabled={!recipeId || !portions || !date}>Add to Queue</Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}