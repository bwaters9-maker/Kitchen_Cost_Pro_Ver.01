import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

const CATEGORIES = [
  { value: 'appetizer', label: 'Appetizer' },
  { value: 'entree', label: 'Entrée' },
  { value: 'side', label: 'Side' },
  { value: 'dessert', label: 'Dessert' },
  { value: 'sauce', label: 'Sauce' },
  { value: 'prep', label: 'Prep' },
  { value: 'beverage', label: 'Beverage' },
  { value: 'bread', label: 'Bread' },
  { value: 'other', label: 'Other' },
];

export default function RecipeHeader({ recipe, onChange }) {
  const update = (field, value) => onChange({ ...recipe, [field]: value });

  return (
    <div className="bg-card border border-border rounded-xl p-6 space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2 md:col-span-2">
          <Label>Recipe Name</Label>
          <Input
            value={recipe.name || ''}
            onChange={e => update('name', e.target.value)}
            className="text-xl font-semibold h-12"
            placeholder="Recipe name"
          />
        </div>
        <div className="space-y-2">
          <Label>Category</Label>
          <Select value={recipe.category || 'other'} onValueChange={v => update('category', v)}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              {CATEGORIES.map(c => <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label>Station</Label>
          <Input value={recipe.station || ''} onChange={e => update('station', e.target.value)} placeholder="e.g. Grill, Sauté, Pastry" />
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="space-y-2">
          <Label>Yield Qty</Label>
          <Input type="number" min="1" step="1" value={recipe.yield_quantity || 1} onChange={e => update('yield_quantity', parseFloat(e.target.value) || 1)} />
        </div>
        <div className="space-y-2">
          <Label>Yield Unit</Label>
          <Input value={recipe.yield_unit || ''} onChange={e => update('yield_unit', e.target.value)} placeholder="portions" />
        </div>
        <div className="space-y-2">
          <Label>Menu Price ($)</Label>
          <Input type="number" min="0" step="0.01" value={recipe.menu_price || ''} onChange={e => update('menu_price', parseFloat(e.target.value) || 0)} placeholder="0.00" />
        </div>
        <div className="space-y-2">
          <Label>Target FC %</Label>
          <Input type="number" min="1" max="100" value={recipe.target_food_cost_percent || 30} onChange={e => update('target_food_cost_percent', parseFloat(e.target.value) || 30)} />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label>Prep Time (min)</Label>
          <Input type="number" min="0" value={recipe.prep_time_minutes || ''} onChange={e => update('prep_time_minutes', parseInt(e.target.value) || 0)} />
        </div>
        <div className="space-y-2">
          <Label>Cook Time (min)</Label>
          <Input type="number" min="0" value={recipe.cook_time_minutes || ''} onChange={e => update('cook_time_minutes', parseInt(e.target.value) || 0)} />
        </div>
      </div>
    </div>
  );
}