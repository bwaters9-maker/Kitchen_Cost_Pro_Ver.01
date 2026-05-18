import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { calculateCostPerUsableUnit } from '@/lib/costEngine';
import { X, Save, Sparkles, Loader2 } from 'lucide-react';
import { ALLERGEN_LABELS, ALLERGEN_COLORS } from './AllergenBadges';
import { base44 } from '@/api/base44Client';

const CATEGORIES = [
  { value: 'produce', label: 'Produce' },
  { value: 'protein', label: 'Protein' },
  { value: 'dairy', label: 'Dairy' },
  { value: 'dry_goods', label: 'Dry Goods' },
  { value: 'spices', label: 'Spices' },
  { value: 'oils_fats', label: 'Oils & Fats' },
  { value: 'sauces', label: 'Sauces' },
  { value: 'beverages', label: 'Beverages' },
  { value: 'frozen', label: 'Frozen' },
  { value: 'bakery', label: 'Bakery' },
  { value: 'other', label: 'Other' },
];

const PURCHASE_UNITS = ['lb', 'kg', 'oz', 'g', 'case', 'each', 'gallon', 'liter', 'bunch', 'bag'];
const USABLE_UNITS = ['g', 'oz', 'ml', 'each', 'lb', 'kg', 'cup', 'tbsp', 'tsp', 'liter'];

const ALLERGENS = ['gluten','dairy','eggs','fish','shellfish','tree_nuts','peanuts','soy','sesame','wheat','sulfites'];

const defaultData = {
  name: '', category: 'other', vendor: '', sku: '',
  purchase_unit: 'lb', purchase_quantity: 1, purchase_cost: 0,
  yield_percent: 100, usable_unit: 'oz', notes: '', is_active: true,
  allergens: [],
  calories_per_100g: '', protein_per_100g: '', carbs_per_100g: '',
  fat_per_100g: '', fiber_per_100g: '', sodium_per_100g: '',
};

export default function IngredientForm({ ingredient, onSave, onCancel }) {
  const [form, setForm] = useState(ingredient ? { ...defaultData, ...ingredient } : defaultData);
  const [aiLoading, setAiLoading] = useState(false);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    const cpu = calculateCostPerUsableUnit(form);
    setForm(f => ({ ...f, cost_per_usable_unit: cpu }));
  }, [form.purchase_cost, form.purchase_quantity, form.purchase_unit, form.yield_percent, form.usable_unit]);

  const handleChange = (field, value) => {
    setForm(f => ({ ...f, [field]: value }));
  };

  const handleAiFill = async () => {
    if (!form.name.trim()) return;
    setAiLoading(true);
    const result = await base44.integrations.Core.InvokeLLM({
      prompt: `You are a culinary database expert. Given the ingredient name "${form.name}", provide realistic data for a professional restaurant kitchen.
Return a JSON object with these exact fields:
- category: one of [produce, protein, dairy, dry_goods, spices, oils_fats, sauces, beverages, frozen, bakery, other]
- purchase_unit: one of [lb, kg, oz, g, case, each, gallon, liter, bunch, bag]
- purchase_quantity: number (typical case/pack size, e.g. 40 for a 40lb case of chicken)
- purchase_cost: number (realistic 2025 US wholesale price in USD for that quantity)
- yield_percent: number 1-100 (after trimming/prep loss)
- usable_unit: one of [g, oz, ml, each, lb, kg, cup, tbsp, tsp, liter]
- allergens: array of applicable allergens from [gluten, dairy, eggs, fish, shellfish, tree_nuts, peanuts, soy, sesame, wheat, sulfites]
- calories_per_100g: number
- protein_per_100g: number
- carbs_per_100g: number
- fat_per_100g: number
- fiber_per_100g: number
- sodium_per_100g: number (in mg)
- notes: short string with storage/prep tip`,
      response_json_schema: {
        type: 'object',
        properties: {
          category: { type: 'string' },
          purchase_unit: { type: 'string' },
          purchase_quantity: { type: 'number' },
          purchase_cost: { type: 'number' },
          yield_percent: { type: 'number' },
          usable_unit: { type: 'string' },
          allergens: { type: 'array', items: { type: 'string' } },
          calories_per_100g: { type: 'number' },
          protein_per_100g: { type: 'number' },
          carbs_per_100g: { type: 'number' },
          fat_per_100g: { type: 'number' },
          fiber_per_100g: { type: 'number' },
          sodium_per_100g: { type: 'number' },
          notes: { type: 'string' },
        },
      },
    });
    setForm(f => ({ ...f, ...result }));
    setAiLoading(false);
  };

  const toggleAllergen = (a) => {
    setForm(f => ({
      ...f,
      allergens: f.allergens?.includes(a)
        ? f.allergens.filter(x => x !== a)
        : [...(f.allergens || []), a],
    }));
  };

  const validate = () => {
    const errs = {};
    if (!form.name.trim()) errs.name = 'Name is required';
    if (!form.purchase_cost || form.purchase_cost <= 0) errs.purchase_cost = 'Enter a cost greater than $0';
    if (!form.purchase_quantity || form.purchase_quantity <= 0) errs.purchase_quantity = 'Must be greater than 0';
    return errs;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setErrors({});
    onSave(form);
  };

  return (
    <form onSubmit={handleSubmit} className="bg-card border border-border rounded-xl p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">{ingredient ? 'Edit Ingredient' : 'New Ingredient'}</h2>
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleAiFill}
            disabled={aiLoading || !form.name.trim()}
            className="text-primary border-primary/30 hover:bg-primary/10"
          >
            {aiLoading ? <Loader2 className="w-4 h-4 mr-1.5 animate-spin" /> : <Sparkles className="w-4 h-4 mr-1.5" />}
            AI Autofill
          </Button>
          <Button type="button" variant="ghost" size="icon" onClick={onCancel}>
            <X className="w-4 h-4" />
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <div className="space-y-2 lg:col-span-2">
          <Label htmlFor="ing-name">Name *</Label>
          <Input
            id="ing-name"
            value={form.name}
            onChange={e => { handleChange('name', e.target.value); setErrors(er => ({ ...er, name: undefined })); }}
            placeholder="e.g. Ribeye Steak"
            aria-invalid={!!errors.name}
            className={errors.name ? 'border-destructive focus-visible:ring-destructive' : ''}
          />
          {errors.name && <p className="text-xs text-destructive">{errors.name}</p>}
        </div>
        <div className="space-y-2">
          <Label>Category</Label>
          <Select value={form.category} onValueChange={v => handleChange('category', v)}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              {CATEGORIES.map(c => <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label>Vendor</Label>
          <Input value={form.vendor} onChange={e => handleChange('vendor', e.target.value)} placeholder="Supplier name" />
        </div>
        <div className="space-y-2">
          <Label>SKU</Label>
          <Input value={form.sku} onChange={e => handleChange('sku', e.target.value)} placeholder="Product code" />
        </div>
      </div>

      <div className="border-t border-border pt-4">
        <h3 className="text-sm font-medium text-muted-foreground mb-3 uppercase tracking-wider">Purchase Info</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="space-y-2">
            <Label htmlFor="ing-cost">Purchase Cost ($) *</Label>
            <Input
              id="ing-cost"
              type="number" step="0.01" min="0"
              value={form.purchase_cost}
              onChange={e => { handleChange('purchase_cost', parseFloat(e.target.value) || 0); setErrors(er => ({ ...er, purchase_cost: undefined })); }}
              aria-invalid={!!errors.purchase_cost}
              className={errors.purchase_cost ? 'border-destructive focus-visible:ring-destructive' : ''}
            />
            {errors.purchase_cost && <p className="text-xs text-destructive">{errors.purchase_cost}</p>}
          </div>
          <div className="space-y-2">
            <Label htmlFor="ing-qty">Purchase Quantity</Label>
            <Input
              id="ing-qty"
              type="number" step="0.01" min="0.01"
              value={form.purchase_quantity}
              onChange={e => { handleChange('purchase_quantity', parseFloat(e.target.value) || 1); setErrors(er => ({ ...er, purchase_quantity: undefined })); }}
              aria-invalid={!!errors.purchase_quantity}
              className={errors.purchase_quantity ? 'border-destructive focus-visible:ring-destructive' : ''}
            />
            {errors.purchase_quantity && <p className="text-xs text-destructive">{errors.purchase_quantity}</p>}
          </div>
          <div className="space-y-2">
            <Label>Purchase Unit *</Label>
            <Select value={form.purchase_unit} onValueChange={v => handleChange('purchase_unit', v)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {PURCHASE_UNITS.map(u => <SelectItem key={u} value={u}>{u}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      <div className="border-t border-border pt-4">
        <h3 className="text-sm font-medium text-muted-foreground mb-3 uppercase tracking-wider">Yield & Usable Unit</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="space-y-2">
            <Label>Yield %</Label>
            <Input type="number" step="1" min="1" max="100" value={form.yield_percent} onChange={e => handleChange('yield_percent', parseFloat(e.target.value) || 100)} />
          </div>
          <div className="space-y-2">
            <Label>Usable Unit</Label>
            <Select value={form.usable_unit} onValueChange={v => handleChange('usable_unit', v)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {USABLE_UNITS.map(u => <SelectItem key={u} value={u}>{u}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>Cost per Usable Unit</Label>
            <div className="h-10 flex items-center px-3 bg-secondary rounded-lg text-primary font-semibold">
              ${(form.cost_per_usable_unit || 0).toFixed(4)} / {form.usable_unit}
            </div>
          </div>
        </div>
      </div>

      {/* Allergens */}
      <div className="border-t border-border pt-4">
        <h3 className="text-sm font-medium text-muted-foreground mb-3 uppercase tracking-wider">Allergen Alerts</h3>
        <div className="flex flex-wrap gap-2">
          {ALLERGENS.map(a => {
            const active = form.allergens?.includes(a);
            return (
              <button
                key={a}
                type="button"
                onClick={() => toggleAllergen(a)}
                className={`text-xs px-2.5 py-1 rounded border font-medium transition-all ${
                  active
                    ? (ALLERGEN_COLORS[a] || 'bg-primary/20 text-primary border-primary/30')
                    : 'bg-secondary text-muted-foreground border-border hover:border-primary/30'
                }`}
              >
                {ALLERGEN_LABELS[a]}
              </button>
            );
          })}
        </div>
      </div>

      {/* Nutrition */}
      <div className="border-t border-border pt-4">
        <h3 className="text-sm font-medium text-muted-foreground mb-3 uppercase tracking-wider">Nutrition per 100g (optional)</h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {[
            { field: 'calories_per_100g', label: 'Calories' },
            { field: 'protein_per_100g', label: 'Protein (g)' },
            { field: 'carbs_per_100g', label: 'Carbs (g)' },
            { field: 'fat_per_100g', label: 'Fat (g)' },
            { field: 'fiber_per_100g', label: 'Fiber (g)' },
            { field: 'sodium_per_100g', label: 'Sodium (mg)' },
          ].map(({ field, label }) => (
            <div key={field} className="space-y-1">
              <Label className="text-xs">{label}</Label>
              <Input
                type="number" step="0.1" min="0"
                value={form[field] ?? ''}
                onChange={e => handleChange(field, e.target.value === '' ? '' : parseFloat(e.target.value))}
                placeholder="—"
              />
            </div>
          ))}
        </div>
      </div>

      <div className="space-y-2">
        <Label>Notes</Label>
        <Textarea value={form.notes || ''} onChange={e => handleChange('notes', e.target.value)} placeholder="Storage info, prep notes, etc." rows={2} />
      </div>

      <div className="flex justify-end gap-3 pt-2">
        <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button>
        <Button type="submit">
          <Save className="w-4 h-4 mr-2" />
          {ingredient ? 'Update' : 'Save'} Ingredient
        </Button>
      </div>
    </form>
  );
}