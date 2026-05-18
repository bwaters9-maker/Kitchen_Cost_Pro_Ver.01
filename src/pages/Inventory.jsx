import { useState, useMemo } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Search, Plus, AlertTriangle, Package, CheckCircle2, MinusCircle } from 'lucide-react';
import InventoryRow from '@/components/inventory/InventoryRow';
import InventoryStockEditor from '@/components/inventory/InventoryStockEditor';
import AddInventoryItemDialog from '@/components/inventory/AddInventoryItemDialog';

const STATUS_FILTERS = [
  { value: 'all', label: 'All Items' },
  { value: 'low', label: 'Low Stock' },
  { value: 'out', label: 'Out of Stock' },
  { value: 'ok', label: 'In Stock' },
];

export default function Inventory() {
  const qc = useQueryClient();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [editingItem, setEditingItem] = useState(null);
  const [showAddDialog, setShowAddDialog] = useState(false);

  const { data: inventory = [], isLoading: loadingInv } = useQuery({
    queryKey: ['inventory'],
    queryFn: () => base44.entities.InventoryItem.list('-updated_date', 200),
  });

  const { data: ingredients = [] } = useQuery({
    queryKey: ['ingredients'],
    queryFn: () => base44.entities.Ingredient.filter({ is_active: true }, 'name', 300),
  });

  const { data: recipes = [] } = useQuery({
    queryKey: ['recipes'],
    queryFn: () => base44.entities.Recipe.filter({ is_active: true }, 'name', 200),
  });

  // Map ingredient_id → recipe names that use it
  const ingredientToRecipes = useMemo(() => {
    const map = {};
    recipes.forEach(recipe => {
      (recipe.ingredients || []).forEach(line => {
        if (!map[line.ingredient_id]) map[line.ingredient_id] = [];
        if (!map[line.ingredient_id].includes(recipe.name)) {
          map[line.ingredient_id].push(recipe.name);
        }
      });
    });
    return map;
  }, [recipes]);

  const existingIds = useMemo(() => new Set(inventory.map(i => i.ingredient_id)), [inventory]);

  const saveItemMutation = useMutation({
    mutationFn: (item) =>
      item.id
        ? base44.entities.InventoryItem.update(item.id, item)
        : base44.entities.InventoryItem.create(item),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['inventory'] }),
  });

  const handleSave = (item) => saveItemMutation.mutate(item);

  const handleAddNew = (itemData) => saveItemMutation.mutate(itemData);

  // Stats
  const stats = useMemo(() => {
    const low = inventory.filter(i => i.reorder_point > 0 && (i.current_stock ?? 0) <= i.reorder_point && (i.current_stock ?? 0) > 0);
    const out = inventory.filter(i => (i.current_stock ?? 0) === 0);
    const ok = inventory.filter(i => (i.current_stock ?? 0) > 0 && !(i.reorder_point > 0 && (i.current_stock ?? 0) <= i.reorder_point));
    return { total: inventory.length, low: low.length, out: out.length, ok: ok.length };
  }, [inventory]);

  // Filtered + searched list
  const filtered = useMemo(() => {
    return inventory.filter(item => {
      const current = item.current_stock ?? 0;
      const reorder = item.reorder_point ?? 0;
      const matchSearch = item.ingredient_name?.toLowerCase().includes(search.toLowerCase()) ||
        item.location?.toLowerCase().includes(search.toLowerCase());
      const matchStatus =
        statusFilter === 'all' ? true :
        statusFilter === 'out' ? current === 0 :
        statusFilter === 'low' ? current > 0 && reorder > 0 && current <= reorder :
        statusFilter === 'ok' ? current > 0 && !(reorder > 0 && current <= reorder) : true;
      return matchSearch && matchStatus;
    });
  }, [inventory, search, statusFilter]);

  return (
    <div className="p-6 space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold">Inventory</h1>
          <p className="text-muted-foreground text-sm mt-1">Track stock levels and get alerted when ingredients run low</p>
        </div>
        <Button onClick={() => setShowAddDialog(true)}>
          <Plus className="w-4 h-4 mr-2" /> Add Ingredient
        </Button>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <StatCard label="Total Tracked" value={stats.total} icon={<Package className="w-5 h-5 text-primary" />} />
        <StatCard label="In Stock" value={stats.ok} icon={<CheckCircle2 className="w-5 h-5 text-green-500" />} color="text-green-500" />
        <StatCard label="Low Stock" value={stats.low} icon={<AlertTriangle className="w-5 h-5 text-yellow-500" />} color="text-yellow-500" alert={stats.low > 0} />
        <StatCard label="Out of Stock" value={stats.out} icon={<MinusCircle className="w-5 h-5 text-destructive" />} color="text-destructive" alert={stats.out > 0} />
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1 max-w-xs">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input className="pl-9" placeholder="Search ingredients or location…" value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-40">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {STATUS_FILTERS.map(f => (
              <SelectItem key={f.value} value={f.value}>{f.label}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Low-stock alert banner */}
      {(stats.low > 0 || stats.out > 0) && (
        <div className="flex items-start gap-3 bg-yellow-500/10 border border-yellow-500/30 rounded-xl px-4 py-3">
          <AlertTriangle className="w-5 h-5 text-yellow-500 mt-0.5 shrink-0" />
          <div className="text-sm">
            <span className="font-semibold text-yellow-400">Attention: </span>
            <span className="text-muted-foreground">
              {stats.out > 0 && <>{stats.out} ingredient{stats.out > 1 ? 's' : ''} out of stock</>}
              {stats.out > 0 && stats.low > 0 && ' · '}
              {stats.low > 0 && <>{stats.low} ingredient{stats.low > 1 ? 's' : ''} at or below reorder point</>}
              . Review and reorder as needed.
            </span>
          </div>
        </div>
      )}

      {/* Inventory Table */}
      <div className="border border-border rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-secondary/50 border-b border-border">
                <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Ingredient</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Status</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Stock</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Reorder At</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Par Level</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Used In Recipes</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Last Counted</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody>
              {loadingInv ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i} className="border-b border-border">
                    {Array.from({ length: 8 }).map((_, j) => (
                      <td key={j} className="px-4 py-3"><Skeleton className="h-4 w-full" /></td>
                    ))}
                  </tr>
                ))
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-4 py-16 text-center text-muted-foreground text-sm">
                    {inventory.length === 0
                      ? 'No ingredients tracked yet. Click "Add Ingredient" to get started.'
                      : 'No ingredients match your filters.'}
                  </td>
                </tr>
              ) : (
                filtered.map(item => (
                  <InventoryRow
                    key={item.id}
                    item={item}
                    usedInRecipes={ingredientToRecipes[item.ingredient_id] || []}
                    onEdit={setEditingItem}
                  />
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modals */}
      {editingItem && (
        <InventoryStockEditor
          item={editingItem}
          open={!!editingItem}
          onClose={() => setEditingItem(null)}
          onSave={handleSave}
        />
      )}

      <AddInventoryItemDialog
        open={showAddDialog}
        onClose={() => setShowAddDialog(false)}
        ingredients={ingredients}
        existingIds={existingIds}
        onAdd={handleAddNew}
      />
    </div>
  );
}

function StatCard({ label, value, icon, color = 'text-foreground', alert = false }) {
  return (
    <div className={`bg-card border rounded-xl p-4 flex items-center gap-3 ${alert ? 'border-yellow-500/40' : 'border-border'}`}>
      <div className="shrink-0">{icon}</div>
      <div>
        <div className={`text-2xl font-bold ${color}`}>{value}</div>
        <div className="text-xs text-muted-foreground">{label}</div>
      </div>
    </div>
  );
}