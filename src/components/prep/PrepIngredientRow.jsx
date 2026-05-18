import { useState } from 'react';
import { Checkbox } from '@/components/ui/checkbox';
import { cn } from '@/lib/utils';

export default function PrepIngredientRow({ ingredient, checkKey, checked, onToggle }) {
  const qty = ingredient.quantity;
  const displayQty = qty % 1 === 0 ? qty : qty.toFixed(2);

  return (
    <div
      className={cn(
        'flex items-center gap-4 px-5 py-3 transition-all duration-200 group',
        checked ? 'opacity-40 bg-green-50/50' : 'hover:bg-muted/30'
      )}
    >
      <Checkbox
        id={checkKey}
        checked={!!checked}
        onCheckedChange={() => onToggle(checkKey)}
        className="print:hidden shrink-0"
      />
      <label
        htmlFor={checkKey}
        className={cn(
          'flex-1 text-sm font-medium cursor-pointer select-none',
          checked && 'line-through text-muted-foreground'
        )}
      >
        {ingredient.name}
      </label>
      <span className="text-sm font-mono text-right shrink-0 tabular-nums">
        {displayQty} <span className="text-muted-foreground text-xs">{ingredient.unit}</span>
      </span>
      {ingredient.sources?.length > 0 && (
        <span className="hidden md:block text-xs text-muted-foreground truncate max-w-40" title={ingredient.sources.join(', ')}>
          {ingredient.sources.join(' · ')}
        </span>
      )}
      {/* Print box */}
      <span className="hidden print:inline text-xs text-gray-400 ml-2">□</span>
    </div>
  );
}