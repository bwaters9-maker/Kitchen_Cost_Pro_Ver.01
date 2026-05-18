import { X } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import AllergenBadges from './AllergenBadges';

export default function IngredientDetailModal({ ingredient, onClose, onEdit }) {
  if (!ingredient) return null;

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto p-8 space-y-6">
        <div className="flex items-start justify-between">
          <div>
            <h2 className="text-3xl font-bold font-display">{ingredient.name}</h2>
            <p className="text-muted-foreground mt-1 capitalize">{ingredient.category}</p>
          </div>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Purchase & Cost Info */}
        <div className="grid grid-cols-2 gap-6">
          <div className="space-y-3">
            <h3 className="font-semibold text-sm uppercase tracking-wider text-muted-foreground">Purchase Details</h3>
            <div className="space-y-2">
              <div>
                <p className="text-xs text-muted-foreground">Vendor</p>
                <p className="font-medium">{ingredient.vendor || '—'}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">SKU</p>
                <p className="font-medium">{ingredient.sku || '—'}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Purchase Unit</p>
                <p className="font-medium">{ingredient.purchase_quantity} {ingredient.purchase_unit}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Purchase Cost</p>
                <p className="font-medium">${(ingredient.purchase_cost || 0).toFixed(2)}</p>
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <h3 className="font-semibold text-sm uppercase tracking-wider text-muted-foreground">Usable Yield</h3>
            <div className="space-y-2">
              <div>
                <p className="text-xs text-muted-foreground">Yield %</p>
                <p className="font-medium">{ingredient.yield_percent || 100}%</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Usable Unit</p>
                <p className="font-medium">{ingredient.usable_unit || ingredient.purchase_unit}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Cost per Usable Unit</p>
                <p className="font-bold text-lg text-primary">${(ingredient.cost_per_usable_unit || 0).toFixed(4)}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Allergens */}
        {ingredient.allergens?.length > 0 && (
          <div className="border-t border-border pt-6 space-y-3">
            <h3 className="font-semibold text-sm uppercase tracking-wider text-muted-foreground">FDA Allergens</h3>
            <div className="flex flex-wrap gap-2">
              <AllergenBadges allergens={ingredient.allergens} />
            </div>
          </div>
        )}

        {/* Nutrition Lab */}
        {(ingredient.calories_per_100g || ingredient.protein_per_100g || ingredient.carbs_per_100g || ingredient.fat_per_100g) && (
          <div className="border-t border-border pt-6 space-y-3">
            <h3 className="font-semibold text-sm uppercase tracking-wider text-muted-foreground">Nutritional Lab (per 100g)</h3>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
              {ingredient.calories_per_100g !== undefined && (
                <div className="bg-secondary/50 rounded-lg p-3 text-center">
                  <p className="text-xs text-muted-foreground">Calories</p>
                  <p className="font-semibold">{ingredient.calories_per_100g}</p>
                </div>
              )}
              {ingredient.protein_per_100g !== undefined && (
                <div className="bg-secondary/50 rounded-lg p-3 text-center">
                  <p className="text-xs text-muted-foreground">Protein</p>
                  <p className="font-semibold">{ingredient.protein_per_100g}g</p>
                </div>
              )}
              {ingredient.carbs_per_100g !== undefined && (
                <div className="bg-secondary/50 rounded-lg p-3 text-center">
                  <p className="text-xs text-muted-foreground">Carbs</p>
                  <p className="font-semibold">{ingredient.carbs_per_100g}g</p>
                </div>
              )}
              {ingredient.fat_per_100g !== undefined && (
                <div className="bg-secondary/50 rounded-lg p-3 text-center">
                  <p className="text-xs text-muted-foreground">Fat</p>
                  <p className="font-semibold">{ingredient.fat_per_100g}g</p>
                </div>
              )}
              {ingredient.fiber_per_100g !== undefined && (
                <div className="bg-secondary/50 rounded-lg p-3 text-center">
                  <p className="text-xs text-muted-foreground">Fiber</p>
                  <p className="font-semibold">{ingredient.fiber_per_100g}g</p>
                </div>
              )}
              {ingredient.sodium_per_100g !== undefined && (
                <div className="bg-secondary/50 rounded-lg p-3 text-center">
                  <p className="text-xs text-muted-foreground">Sodium</p>
                  <p className="font-semibold">{ingredient.sodium_per_100g}mg</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Notes */}
        {ingredient.notes && (
          <div className="border-t border-border pt-6 space-y-3">
            <h3 className="font-semibold text-sm uppercase tracking-wider text-muted-foreground">Notes</h3>
            <p className="text-sm leading-relaxed">{ingredient.notes}</p>
          </div>
        )}

        {/* Actions */}
        <div className="border-t border-border pt-6 flex gap-2">
          <Button variant="outline" className="flex-1" onClick={onClose}>Close</Button>
          <Button onClick={() => { onEdit(ingredient); onClose(); }} className="flex-1">Edit</Button>
        </div>
      </Card>
    </div>
  );
}