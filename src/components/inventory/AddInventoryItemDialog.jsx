import { useState, useMemo } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Search, Plus } from 'lucide-react';

export default function AddInventoryItemDialog({ open, onClose, ingredients, existingIds, onAdd }) {
  const [search, setSearch] = useState('');

  const available = useMemo(() => {
    return ingredients
      .filter(ing => !existingIds.has(ing.id))
      .filter(ing => ing.name.toLowerCase().includes(search.toLowerCase()));
  }, [ingredients, existingIds, search]);

  const handleAdd = (ing) => {
    onAdd({
      ingredient_id: ing.id,
      ingredient_name: ing.name,
      stock_unit: ing.usable_unit || ing.purchase_unit || '',
      current_stock: 0,
      reorder_point: 0,
      reorder_quantity: 0,
      par_level: 0,
      location: '',
      last_counted: new Date().toISOString().split('T')[0],
    });
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Add Ingredient to Inventory</DialogTitle>
        </DialogHeader>
        <div className="space-y-3 pt-1">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              className="pl-9"
              placeholder="Search ingredients…"
              value={search}
              onChange={e => setSearch(e.target.value)}
              autoFocus
            />
          </div>
          <div className="max-h-72 overflow-y-auto space-y-1">
            {available.length === 0 && (
              <p className="text-center text-sm text-muted-foreground py-6">
                {search ? 'No matching ingredients' : 'All ingredients already tracked'}
              </p>
            )}
            {available.map(ing => (
              <button
                key={ing.id}
                onClick={() => handleAdd(ing)}
                className="w-full flex items-center justify-between px-3 py-2.5 rounded-lg hover:bg-secondary transition-colors text-left group"
              >
                <div>
                  <div className="text-sm font-medium">{ing.name}</div>
                  <div className="text-xs text-muted-foreground capitalize">{ing.category?.replace(/_/g, ' ')} · {ing.usable_unit || ing.purchase_unit}</div>
                </div>
                <Plus className="w-4 h-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
              </button>
            ))}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}