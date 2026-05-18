import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plus, Search, ScanLine } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { toast } from 'sonner';
import IngredientForm from '@/components/ingredients/IngredientForm';
import IngredientTable from '@/components/ingredients/IngredientTable';
import InvoiceScanDialog from '@/components/ingredients/InvoiceScanDialog';
import IngredientDetailModal from '@/components/ingredients/IngredientDetailModal';
import { calculateCostPerUsableUnit } from '@/lib/costEngine';
import { AnimatePresence, motion } from 'framer-motion';
import ConfirmDeleteDialog from '@/components/ui/ConfirmDeleteDialog';
import PageTransition from '@/components/layout/PageTransition';
import IngredientAdvisorChat from '@/components/ingredients/IngredientAdvisorChat';

const CATEGORIES = [
  { value: 'all', label: 'All Categories' },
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

export default function Ingredients() {
  const [showForm, setShowForm] = useState(false);
  const [showInvoiceScan, setShowInvoiceScan] = useState(false);
  const [editingIngredient, setEditingIngredient] = useState(null);
  const [selectedDetail, setSelectedDetail] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const queryClient = useQueryClient();

  const { data: ingredients = [], isLoading } = useQuery({
    queryKey: ['ingredients'],
    queryFn: () => base44.entities.Ingredient.filter({ is_active: true }, '-updated_date'),
  });

  const saveMutation = useMutation({
    mutationFn: async (data) => {
      const costPerUnit = calculateCostPerUsableUnit(data);
      const payload = { ...data, cost_per_usable_unit: costPerUnit };
      if (editingIngredient) {
        return base44.entities.Ingredient.update(editingIngredient.id, payload);
      }
      return base44.entities.Ingredient.create(payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['ingredients'] });
      setShowForm(false);
      setEditingIngredient(null);
      toast.success(editingIngredient ? 'Ingredient updated' : 'Ingredient added');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (ing) => base44.entities.Ingredient.update(ing.id, { is_active: false }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['ingredients'] });
      toast.success('Ingredient removed');
    },
  });

  const filtered = ingredients.filter(ing => {
    const matchesSearch = !search || ing.name?.toLowerCase().includes(search.toLowerCase()) || ing.vendor?.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = categoryFilter === 'all' || ing.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  const handleEdit = (ing) => {
    setEditingIngredient(ing);
    setShowForm(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold font-display">Ingredients</h1>
          <p className="text-muted-foreground mt-1">{ingredients.length} ingredients in your library</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => setShowInvoiceScan(true)}>
            <ScanLine className="w-4 h-4 mr-2" />
            Scan Invoice
          </Button>
          <Button onClick={() => { setEditingIngredient(null); setShowForm(true); }}>
            <Plus className="w-4 h-4 mr-2" />
            Add Ingredient
          </Button>
        </div>
      </div>

      <AnimatePresence>
        {showForm && (
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
            <IngredientForm
              ingredient={editingIngredient}
              onSave={(data) => saveMutation.mutate(data)}
              onCancel={() => { setShowForm(false); setEditingIngredient(null); }}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            className="pl-10"
            placeholder="Search ingredients..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        <Select value={categoryFilter} onValueChange={setCategoryFilter}>
          <SelectTrigger className="w-48">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {CATEGORIES.map(c => <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      {/* Table */}
      {isLoading ? (
        <div className="space-y-3">
          {Array(5).fill(0).map((_, i) => <Skeleton key={i} className="h-14 rounded-lg" />)}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16 text-muted-foreground">
          <p className="text-lg">No ingredients found</p>
          <p className="text-sm mt-1">Add your first ingredient to get started</p>
        </div>
      ) : (
        <IngredientTable
           ingredients={filtered}
           onEdit={handleEdit}
           onDelete={(ing) => setConfirmDelete(ing)}
           onOpenDetail={setSelectedDetail}
         />
      )}

      <InvoiceScanDialog
        open={showInvoiceScan}
        onClose={() => setShowInvoiceScan(false)}
        ingredients={ingredients}
      />

      <ConfirmDeleteDialog
        open={!!confirmDelete}
        title={`Remove "${confirmDelete?.name}"?`}
        description="This ingredient will be removed from your library. Any recipes using it will retain their cached cost data."
        onCancel={() => setConfirmDelete(null)}
        onConfirm={() => { deleteMutation.mutate(confirmDelete); setConfirmDelete(null); }}
      />

      <IngredientDetailModal
        ingredient={selectedDetail}
        onClose={() => setSelectedDetail(null)}
        onEdit={(ing) => { setSelectedDetail(null); handleEdit(ing); }}
      />

      <IngredientAdvisorChat />
    </div>
  );
}