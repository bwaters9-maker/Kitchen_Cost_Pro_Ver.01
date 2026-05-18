import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Plus, Users, X, Pencil } from 'lucide-react';
import { toast } from 'sonner';

export default function CateringClientList({ clients }) {
  const queryClient = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ name: '', company: '', email: '', phone: '', address: '', notes: '' });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.CateringClient.create({ ...data, is_active: true }),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['catering-clients'] }); setShowForm(false); resetForm(); toast.success('Client added'); },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.CateringClient.update(id, data),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['catering-clients'] }); setEditing(null); resetForm(); toast.success('Client updated'); },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.CateringClient.update(id, { is_active: false }),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['catering-clients'] }); toast.success('Client removed'); },
  });

  const resetForm = () => setForm({ name: '', company: '', email: '', phone: '', address: '', notes: '' });

  const startEdit = (client) => {
    setEditing(client.id);
    setForm({ name: client.name, company: client.company || '', email: client.email || '', phone: client.phone || '', address: client.address || '', notes: client.notes || '' });
  };

  const handleSave = () => {
    if (!form.name) return;
    if (editing) {
      updateMutation.mutate({ id: editing, data: form });
    } else {
      createMutation.mutate(form);
    }
  };

  const clientFormJSX = (
    <div className="bg-card border border-border rounded-xl p-5 space-y-3">
      <p className="font-semibold">{editing ? 'Edit Client' : 'New Client'}</p>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <Label className="text-xs mb-1 block">Name *</Label>
          <Input placeholder="Full name" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
        </div>
        <div>
          <Label className="text-xs mb-1 block">Company</Label>
          <Input placeholder="Organization" value={form.company} onChange={e => setForm(f => ({ ...f, company: e.target.value }))} />
        </div>
        <div>
          <Label className="text-xs mb-1 block">Email</Label>
          <Input placeholder="email@example.com" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} />
        </div>
        <div>
          <Label className="text-xs mb-1 block">Phone</Label>
          <Input placeholder="(555) 000-0000" value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} />
        </div>
        <div className="col-span-2">
          <Label className="text-xs mb-1 block">Address</Label>
          <Input placeholder="Billing address" value={form.address} onChange={e => setForm(f => ({ ...f, address: e.target.value }))} />
        </div>
        <div className="col-span-2">
          <Label className="text-xs mb-1 block">Notes (preferences, dietary, etc.)</Label>
          <Textarea rows={2} value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} />
        </div>
      </div>
      <div className="flex gap-2">
        <Button size="sm" disabled={!form.name} onClick={handleSave}>Save</Button>
        <Button size="sm" variant="outline" onClick={() => { setShowForm(false); setEditing(null); resetForm(); }}>Cancel</Button>
      </div>
    </div>
  );

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <p className="text-sm text-muted-foreground">{clients.length} clients</p>
        <Button size="sm" className="gap-2" onClick={() => { setShowForm(true); setEditing(null); resetForm(); }}>
          <Plus className="w-4 h-4" /> Add Client
        </Button>
      </div>

      {showForm && !editing && clientFormJSX}

      {clients.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground">
          <Users className="w-10 h-10 mx-auto mb-3 opacity-30" />
          <p>No clients yet</p>
        </div>
      ) : (
        <div className="space-y-3">
          {clients.map(client => (
            <div key={client.id}>
              {editing === client.id ? (
                clientFormJSX
              ) : (
                <div className="bg-card border border-border rounded-xl p-4 flex items-start justify-between gap-4">
                  <div>
                    <p className="font-semibold">{client.name}</p>
                    {client.company && <p className="text-sm text-muted-foreground">{client.company}</p>}
                    <div className="flex gap-4 mt-1 text-xs text-muted-foreground">
                      {client.email && <span>{client.email}</span>}
                      {client.phone && <span>{client.phone}</span>}
                    </div>
                    {client.notes && <p className="text-xs text-muted-foreground mt-1 italic">{client.notes}</p>}
                  </div>
                  <div className="flex gap-1 shrink-0">
                    <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => startEdit(client)}>
                      <Pencil className="w-3.5 h-3.5" />
                    </Button>
                    <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => deleteMutation.mutate(client.id)}>
                      <X className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}