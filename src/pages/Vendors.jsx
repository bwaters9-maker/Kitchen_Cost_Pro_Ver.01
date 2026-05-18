import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plus, Search, Truck } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { toast } from 'sonner';
import VendorForm from '@/components/vendors/VendorForm';
import VendorCard from '@/components/vendors/VendorCard';
import ConfirmDeleteDialog from '@/components/ui/ConfirmDeleteDialog';
import PageTransition from '@/components/layout/PageTransition';

const CATEGORY_FILTERS = [
  { value: 'all', label: 'All Categories' },
  { value: 'produce', label: 'Produce' },
  { value: 'protein', label: 'Protein' },
  { value: 'dairy', label: 'Dairy' },
  { value: 'dry_goods', label: 'Dry Goods' },
  { value: 'beverage', label: 'Beverage' },
  { value: 'bakery', label: 'Bakery' },
  { value: 'general', label: 'General' },
  { value: 'other', label: 'Other' },
];

export default function Vendors() {
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [showForm, setShowForm] = useState(false);
  const [editingVendor, setEditingVendor] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const queryClient = useQueryClient();

  const { data: vendors = [], isLoading } = useQuery({
    queryKey: ['vendors'],
    queryFn: () => base44.entities.Vendor.filter({ is_active: true }, 'name'),
  });

  const { data: ingredients = [] } = useQuery({
    queryKey: ['ingredients'],
    queryFn: () => base44.entities.Ingredient.filter({ is_active: true }),
  });

  // Count how many ingredients are linked to each vendor (by vendor name)
  const ingredientCountByVendor = vendors.reduce((acc, vendor) => {
    acc[vendor.name] = ingredients.filter(i => i.vendor === vendor.name).length;
    return acc;
  }, {});

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.Vendor.create({ ...data, is_active: true }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['vendors'] });
      setShowForm(false);
      toast.success('Vendor added');
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Vendor.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['vendors'] });
      setEditingVendor(null);
      toast.success('Vendor updated');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (vendor) => base44.entities.Vendor.update(vendor.id, { is_active: false }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['vendors'] });
      toast.success('Vendor removed');
    },
  });

  const handleSave = (data) => {
    if (editingVendor) {
      updateMutation.mutate({ id: editingVendor.id, data });
    } else {
      createMutation.mutate(data);
    }
  };

  const handleEdit = (vendor) => {
    setEditingVendor(vendor);
    setShowForm(false);
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditingVendor(null);
  };

  const filtered = vendors.filter(v => {
    const matchesSearch = !search || v.name?.toLowerCase().includes(search.toLowerCase()) ||
      v.contact_name?.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = categoryFilter === 'all' || v.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold font-display">Vendors</h1>
          <p className="text-muted-foreground mt-1">{vendors.length} supplier{vendors.length !== 1 ? 's' : ''} in your network</p>
        </div>
        <Button onClick={() => { setShowForm(true); setEditingVendor(null); }}>
          <Plus className="w-4 h-4 mr-2" /> Add Vendor
        </Button>
      </div>

      {(showForm || editingVendor) && (
        <VendorForm
          vendor={editingVendor}
          onSave={handleSave}
          onCancel={handleCancel}
        />
      )}

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input className="pl-10" placeholder="Search vendors..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <Select value={categoryFilter} onValueChange={setCategoryFilter}>
          <SelectTrigger className="w-48"><SelectValue /></SelectTrigger>
          <SelectContent>
            {CATEGORY_FILTERS.map(c => <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array(6).fill(0).map((_, i) => <Skeleton key={i} className="h-48 rounded-xl" />)}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16 text-muted-foreground">
          <Truck className="w-12 h-12 mx-auto mb-3 opacity-30" />
          <p className="text-lg">No vendors found</p>
          <p className="text-sm mt-1">Add your first supplier to get started</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map(vendor => (
            <VendorCard
              key={vendor.id}
              vendor={vendor}
              ingredientCount={ingredientCountByVendor[vendor.name] || 0}
              onEdit={handleEdit}
              onDelete={(v) => setConfirmDelete(v)}
            />
          ))}
        </div>
      )}
      <ConfirmDeleteDialog
        open={!!confirmDelete}
        title={`Remove "${confirmDelete?.name}"?`}
        description="This vendor will be removed from your supplier network."
        onCancel={() => setConfirmDelete(null)}
        onConfirm={() => { deleteMutation.mutate(confirmDelete); setConfirmDelete(null); }}
      />
    </div>
  );
}