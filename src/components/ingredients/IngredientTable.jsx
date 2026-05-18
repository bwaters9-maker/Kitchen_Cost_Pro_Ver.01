import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Pencil, Trash2 } from 'lucide-react';
import AllergenBadges from './AllergenBadges';
import PriceBadge from '@/components/trends/PriceBadge';
import AddToPrepButton from '@/components/prep/AddToPrepButton';

const CATEGORY_LABELS = {
  produce: 'Produce', protein: 'Protein', dairy: 'Dairy',
  dry_goods: 'Dry Goods', spices: 'Spices', oils_fats: 'Oils & Fats',
  sauces: 'Sauces', beverages: 'Beverages', frozen: 'Frozen',
  bakery: 'Bakery', other: 'Other',
};

export default function IngredientTable({ ingredients, onEdit, onDelete, onOpenDetail }) {
  return (
    <div className="border border-border rounded-xl overflow-hidden">
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow className="bg-secondary/50">
              <TableHead className="cursor-pointer">Name</TableHead>
              <TableHead>Category</TableHead>
              <TableHead>Allergens</TableHead>
              <TableHead>Vendor</TableHead>
              <TableHead className="text-right">Purchase</TableHead>
              <TableHead className="text-right">Yield</TableHead>
              <TableHead className="text-right">Cost/Unit</TableHead>
              <TableHead className="w-40"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {ingredients.map(ing => (
              <TableRow key={ing.id} className="hover:bg-secondary/30 transition-colors cursor-pointer" onClick={() => onOpenDetail?.(ing)}>
                <TableCell className="font-medium">{ing.name}</TableCell>
                <TableCell>
                  <Badge variant="secondary" className="text-xs">
                    {CATEGORY_LABELS[ing.category] || ing.category || '—'}
                  </Badge>
                </TableCell>
                <TableCell>
                  {ing.allergens?.length ? <AllergenBadges allergens={ing.allergens} /> : <span className="text-muted-foreground text-xs">—</span>}
                </TableCell>
                <TableCell className="text-muted-foreground text-sm">{ing.vendor || '—'}</TableCell>
                <TableCell className="text-right text-sm">
                  ${(ing.purchase_cost || 0).toFixed(2)} / {ing.purchase_quantity || 1} {ing.purchase_unit}
                </TableCell>
                <TableCell className="text-right text-sm">{ing.yield_percent || 100}%</TableCell>
                <TableCell className="text-right font-medium text-primary">
                  <div className="flex items-center justify-end gap-2">
                    <span>${(ing.cost_per_usable_unit || 0).toFixed(4)}/{ing.usable_unit || ing.purchase_unit}</span>
                    {ing.price_trend && (
                      <PriceBadge trend={ing.price_trend} tooltip={ing.price_trend_note} />
                    )}
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex gap-1 justify-end items-center">
                    <AddToPrepButton ingredient={{ name: ing.name, unit: ing.usable_unit || ing.purchase_unit }} size="sm" />
                    <Button variant="ghost" size="icon" onClick={() => onEdit(ing)} className="h-8 w-8">
                      <Pencil className="w-3.5 h-3.5" />
                    </Button>
                    <Button variant="ghost" size="icon" onClick={() => onDelete(ing)} className="h-8 w-8 text-destructive hover:text-destructive">
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}