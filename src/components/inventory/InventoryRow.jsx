import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Pencil, AlertTriangle, CheckCircle2, MinusCircle } from 'lucide-react';

function StockBar({ current, par, reorder }) {
  const max = Math.max(par || 0, current || 0) * 1.2 || 1;
  const pct = Math.min((current / max) * 100, 100);
  const isLow = reorder > 0 && current <= reorder;
  const isEmpty = current === 0;

  return (
    <div className="w-full bg-secondary rounded-full h-1.5 mt-1">
      <div
        className={`h-1.5 rounded-full transition-all ${isEmpty ? 'bg-destructive' : isLow ? 'bg-yellow-500' : 'bg-green-500'}`}
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}

export default function InventoryRow({ item, usedInRecipes, onEdit }) {
  const current = item.current_stock ?? 0;
  const reorder = item.reorder_point ?? 0;
  const par = item.par_level ?? 0;

  const isEmpty = current === 0;
  const isLow = !isEmpty && reorder > 0 && current <= reorder;
  const isOk = !isEmpty && !isLow;

  const statusIcon = isEmpty
    ? <MinusCircle className="w-4 h-4 text-destructive" />
    : isLow
      ? <AlertTriangle className="w-4 h-4 text-yellow-500" />
      : <CheckCircle2 className="w-4 h-4 text-green-500" />;

  const statusLabel = isEmpty ? 'Out of Stock' : isLow ? 'Low Stock' : 'In Stock';
  const statusColor = isEmpty ? 'text-destructive' : isLow ? 'text-yellow-500' : 'text-green-500';

  return (
    <tr className="border-b border-border hover:bg-secondary/20 transition-colors">
      <td className="py-3 px-4">
        <div className="font-medium text-sm">{item.ingredient_name}</div>
        {item.location && <div className="text-xs text-muted-foreground">{item.location}</div>}
      </td>
      <td className="py-3 px-4">
        <div className="flex items-center gap-1.5">
          {statusIcon}
          <span className={`text-xs font-medium ${statusColor}`}>{statusLabel}</span>
        </div>
      </td>
      <td className="py-3 px-4">
        <div className="text-sm font-semibold">{current} <span className="text-muted-foreground font-normal text-xs">{item.stock_unit}</span></div>
        <StockBar current={current} par={par} reorder={reorder} />
      </td>
      <td className="py-3 px-4 text-sm text-muted-foreground">
        {reorder > 0 ? `${reorder} ${item.stock_unit || ''}` : '—'}
      </td>
      <td className="py-3 px-4 text-sm text-muted-foreground">
        {par > 0 ? `${par} ${item.stock_unit || ''}` : '—'}
      </td>
      <td className="py-3 px-4">
        {usedInRecipes.length > 0 ? (
          <div className="flex flex-wrap gap-1 max-w-[180px]">
            {usedInRecipes.slice(0, 2).map((r, i) => (
              <Badge key={i} variant="secondary" className="text-xs truncate max-w-[80px]">{r}</Badge>
            ))}
            {usedInRecipes.length > 2 && (
              <Badge variant="secondary" className="text-xs">+{usedInRecipes.length - 2}</Badge>
            )}
          </div>
        ) : <span className="text-xs text-muted-foreground">—</span>}
      </td>
      <td className="py-3 px-4 text-xs text-muted-foreground">
        {item.last_counted ? new Date(item.last_counted).toLocaleDateString() : '—'}
      </td>
      <td className="py-3 px-4">
        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => onEdit(item)}>
          <Pencil className="w-3.5 h-3.5" />
        </Button>
      </td>
    </tr>
  );
}