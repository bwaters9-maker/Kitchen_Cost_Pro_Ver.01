import { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';

const STATIONS = ['Grill', 'Sauté', 'Garde Manger', 'Pastry', 'Prep', 'Fry', 'Expo', 'Dishwash'];
const PRIORITIES = ['critical', 'high', 'medium', 'low'];

export default function CreateTaskDialog({ open, onClose, staff, selectedDate, onCreated }) {
  const [form, setForm] = useState({
    title: '',
    description: '',
    station: '',
    priority: 'medium',
    assigned_to_staff_id: '',
    assigned_to_name: '',
    assigned_to_role: '',
    time_estimate_minutes: '',
    task_date: selectedDate,
    status: 'assigned',
  });
  const [saving, setSaving] = useState(false);

  if (!open) return null;

  const handleStaffChange = (staffId) => {
    const member = staff.find(s => s.id === staffId);
    setForm(f => ({
      ...f,
      assigned_to_staff_id: staffId,
      assigned_to_name: member?.name || '',
      assigned_to_role: member?.role || '',
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title || !form.station || !form.assigned_to_staff_id) {
      toast.error('Title, station, and assignee are required');
      return;
    }
    setSaving(true);
    await base44.entities.KitchenTask.create({
      ...form,
      time_estimate_minutes: form.time_estimate_minutes ? Number(form.time_estimate_minutes) : undefined,
    });
    toast.success('Task created');
    setSaving(false);
    onCreated();
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-card rounded-2xl shadow-xl w-full max-w-lg border border-border">
        <div className="flex items-center justify-between px-6 py-4 border-b border-border">
          <h2 className="text-lg font-bold">New Kitchen Task</h2>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground text-xl leading-none">✕</button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <Label>Title <span className="text-destructive">*</span></Label>
            <Input
              value={form.title}
              onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
              placeholder="e.g., Prep brunoise mirepoix for stock"
              className="mt-1"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Station <span className="text-destructive">*</span></Label>
              <select
                value={form.station}
                onChange={e => setForm(f => ({ ...f, station: e.target.value }))}
                className="mt-1 w-full px-3 py-2 border border-border rounded-md text-sm bg-background"
              >
                <option value="">Select station…</option>
                {STATIONS.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div>
              <Label>Priority</Label>
              <select
                value={form.priority}
                onChange={e => setForm(f => ({ ...f, priority: e.target.value }))}
                className="mt-1 w-full px-3 py-2 border border-border rounded-md text-sm bg-background"
              >
                {PRIORITIES.map(p => <option key={p} value={p}>{p.charAt(0).toUpperCase() + p.slice(1)}</option>)}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Assigned To <span className="text-destructive">*</span></Label>
              <select
                value={form.assigned_to_staff_id}
                onChange={e => handleStaffChange(e.target.value)}
                className="mt-1 w-full px-3 py-2 border border-border rounded-md text-sm bg-background"
              >
                <option value="">Select staff…</option>
                {staff.map(s => <option key={s.id} value={s.id}>{s.name} ({s.role?.replace(/_/g, ' ')})</option>)}
              </select>
            </div>
            <div>
              <Label>Est. Minutes</Label>
              <Input
                type="number"
                value={form.time_estimate_minutes}
                onChange={e => setForm(f => ({ ...f, time_estimate_minutes: e.target.value }))}
                placeholder="30"
                min="1"
                className="mt-1"
              />
            </div>
          </div>
          <div>
            <Label>Date</Label>
            <Input
              type="date"
              value={form.task_date}
              onChange={e => setForm(f => ({ ...f, task_date: e.target.value }))}
              className="mt-1"
            />
          </div>
          <div>
            <Label>Description</Label>
            <textarea
              value={form.description}
              onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
              placeholder="Detailed instructions..."
              rows={3}
              className="mt-1 w-full px-3 py-2 border border-border rounded-md text-sm bg-background resize-none"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
            <Button type="submit" disabled={saving}>{saving ? 'Creating…' : 'Create Task'}</Button>
          </div>
        </form>
      </div>
    </div>
  );
}