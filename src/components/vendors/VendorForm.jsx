import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { X, Search, Loader2 } from 'lucide-react';
import { base44 } from '@/api/base44Client';

const CATEGORIES = [
  { value: 'produce', label: 'Produce' },
  { value: 'protein', label: 'Protein' },
  { value: 'dairy', label: 'Dairy' },
  { value: 'dry_goods', label: 'Dry Goods' },
  { value: 'beverage', label: 'Beverage' },
  { value: 'bakery', label: 'Bakery' },
  { value: 'general', label: 'General' },
  { value: 'other', label: 'Other' },
];

const DEFAULT = {
  name: '', contact_name: '', email: '', phone: '',
  address: '', website: '', category: 'general',
  delivery_days: '', minimum_order: '', payment_terms: '', notes: '',
};

export default function VendorForm({ vendor, onSave, onCancel }) {
  const [form, setForm] = useState(vendor || DEFAULT);
  const [lookupQuery, setLookupQuery] = useState('');
  const [lookupLoading, setLookupLoading] = useState(false);

  const set = (field, value) => setForm(f => ({ ...f, [field]: value }));

  const handleLookup = async () => {
    if (!lookupQuery.trim()) return;
    setLookupLoading(true);
    const result = await base44.integrations.Core.InvokeLLM({
      prompt: `Look up the business "${lookupQuery}" and return its contact details as JSON. If you can't find it, make reasonable guesses based on the name. Return only valid JSON.`,
      add_context_from_internet: true,
      response_json_schema: {
        type: 'object',
        properties: {
          name: { type: 'string' },
          contact_name: { type: 'string' },
          email: { type: 'string' },
          phone: { type: 'string' },
          address: { type: 'string' },
          website: { type: 'string' },
        },
      },
    });
    setLookupLoading(false);
    if (result) {
      setForm(f => ({
        ...f,
        name: result.name || f.name || lookupQuery,
        contact_name: result.contact_name || f.contact_name,
        email: result.email || f.email,
        phone: result.phone || f.phone,
        address: result.address || f.address,
        website: result.website || f.website,
      }));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave({ ...form, minimum_order: form.minimum_order ? Number(form.minimum_order) : undefined });
  };

  return (
    <div className="bg-card border border-border rounded-xl p-6 space-y-5">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">{vendor ? 'Edit Vendor' : 'New Vendor'}</h2>
        <button onClick={onCancel} className="text-muted-foreground hover:text-foreground"><X className="w-5 h-5" /></button>
      </div>

      {/* Lookup bar — only show when creating new */}
      {!vendor && (
        <div className="flex gap-2 p-3 bg-secondary/50 rounded-lg border border-border">
          <Input
            value={lookupQuery}
            onChange={e => setLookupQuery(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), handleLookup())}
            placeholder="Search vendor by name to auto-fill details..."
            className="flex-1"
          />
          <Button type="button" variant="outline" onClick={handleLookup} disabled={lookupLoading || !lookupQuery.trim()}>
            {lookupLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
            {lookupLoading ? 'Looking up...' : 'Lookup'}
          </Button>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1">
            <Label>Company Name *</Label>
            <Input value={form.name} onChange={e => set('name', e.target.value)} required placeholder="e.g. Fresh Fields Supply" />
          </div>
          <div className="space-y-1">
            <Label>Category</Label>
            <Select value={form.category} onValueChange={v => set('category', v)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>{CATEGORIES.map(c => <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div className="space-y-1">
            <Label>Contact Name</Label>
            <Input value={form.contact_name} onChange={e => set('contact_name', e.target.value)} placeholder="e.g. John Smith" />
          </div>
          <div className="space-y-1">
            <Label>Phone</Label>
            <Input value={form.phone} onChange={e => set('phone', e.target.value)} placeholder="e.g. (555) 123-4567" />
          </div>
          <div className="space-y-1">
            <Label>Email</Label>
            <Input type="email" value={form.email} onChange={e => set('email', e.target.value)} placeholder="orders@vendor.com" />
          </div>
          <div className="space-y-1">
            <Label>Website</Label>
            <Input value={form.website} onChange={e => set('website', e.target.value)} placeholder="https://vendor.com" />
          </div>
          <div className="space-y-1">
            <Label>Delivery Days</Label>
            <Input value={form.delivery_days} onChange={e => set('delivery_days', e.target.value)} placeholder="e.g. Mon, Wed, Fri" />
          </div>
          <div className="space-y-1">
            <Label>Min. Order ($)</Label>
            <Input type="number" value={form.minimum_order} onChange={e => set('minimum_order', e.target.value)} placeholder="e.g. 150" />
          </div>
          <div className="space-y-1 sm:col-span-2">
            <Label>Payment Terms</Label>
            <Input value={form.payment_terms} onChange={e => set('payment_terms', e.target.value)} placeholder="e.g. Net 30, COD" />
          </div>
          <div className="space-y-1 sm:col-span-2">
            <Label>Address</Label>
            <Input value={form.address} onChange={e => set('address', e.target.value)} placeholder="123 Market St, City, State" />
          </div>
          <div className="space-y-1 sm:col-span-2">
            <Label>Notes</Label>
            <Textarea value={form.notes} onChange={e => set('notes', e.target.value)} rows={3} placeholder="Any special notes about this vendor..." />
          </div>
        </div>

        <div className="flex gap-2 justify-end">
          <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button>
          <Button type="submit">Save Vendor</Button>
        </div>
      </form>
    </div>
  );
}