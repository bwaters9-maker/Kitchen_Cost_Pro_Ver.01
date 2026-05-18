import { useState, useMemo } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { AlertTriangle, X } from 'lucide-react';
import { toast } from 'sonner';

function timeToMinutes(t) {
  if (!t) return 0;
  const [h, m] = t.split(':').map(Number);
  return h * 60 + (m || 0);
}

function shiftsOverlap(a, b) {
  if (a.shift_date !== b.shift_date) return false;
  const aStart = timeToMinutes(a.start_time);
  const aEnd   = timeToMinutes(a.end_time);
  const bStart = timeToMinutes(b.start_time);
  const bEnd   = timeToMinutes(b.end_time);
  return aStart < bEnd && bStart < aEnd;
}

export default function AddShiftDialog({ staff, allShifts, prefillDate, prefillStaff, onClose, onSaved }) {
  const queryClient = useQueryClient();
  const [form, setForm] = useState({
    staff_id: prefillStaff?.id || '',
    shift_date: prefillDate || '',
    start_time: '09:00',
    end_time: '17:00',
    position: '',
    notes: '',
    hourly_rate: prefillStaff?.hourly_rate?.toString() || '',
  });

  const selectedStaff = staff.find(s => s.id === form.staff_id);

  // Detect conflicts in real-time as user fills out the form
  const conflicts = useMemo(() => {
    if (!form.staff_id || !form.shift_date || !form.start_time || !form.end_time) return [];
    const candidate = {
      staff_name: selectedStaff?.name,
      shift_date: form.shift_date,
      start_time: form.start_time,
      end_time: form.end_time,
    };
    return allShifts.filter(existing =>
      existing.staff_name === candidate.staff_name &&
      shiftsOverlap(existing, candidate)
    );
  }, [form.staff_id, form.shift_date, form.start_time, form.end_time, selectedStaff, allShifts]);

  const mutation = useMutation({
    mutationFn: (data) => base44.entities.StaffShift.create(data),
    onSuccess: () => {
      onSaved();
      toast.success('Shift added');
      onClose();
    },
  });

  const handleSave = () => {
    if (!form.staff_id || !form.shift_date || !form.start_time || !form.end_time) {
      toast.error('Please fill in all required fields');
      return;
    }
    if (timeToMinutes(form.end_time) <= timeToMinutes(form.start_time)) {
      toast.error('End time must be after start time');
      return;
    }
    mutation.mutate({
      staff_id: form.staff_id,
      staff_name: selectedStaff?.name || '',
      staff_role: selectedStaff?.role || '',
      shift_date: form.shift_date,
      start_time: form.start_time,
      end_time: form.end_time,
      shift_type: 'restaurant',
      position: form.position,
      notes: form.notes,
      hourly_rate: parseFloat(form.hourly_rate) || selectedStaff?.hourly_rate || null,
    });
  };

  const set = (key, val) => setForm(f => ({ ...f, [key]: val }));

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-card border border-border rounded-2xl shadow-xl w-full max-w-md">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-border">
          <h2 className="text-lg font-bold font-display">Add Restaurant Shift</h2>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          {/* Staff */}
          <div>
            <Label className="text-xs mb-1.5 block">Staff Member *</Label>
            <Select value={form.staff_id} onValueChange={v => {
              const s = staff.find(m => m.id === v);
              set('staff_id', v);
              if (s?.hourly_rate) set('hourly_rate', s.hourly_rate.toString());
            }}>
              <SelectTrigger><SelectValue placeholder="Select staff member..." /></SelectTrigger>
              <SelectContent>
                {staff.map(s => (
                  <SelectItem key={s.id} value={s.id}>
                    {s.name} — {s.role?.replace(/_/g, ' ')}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Date */}
          <div>
            <Label className="text-xs mb-1.5 block">Date *</Label>
            <Input type="date" value={form.shift_date} onChange={e => set('shift_date', e.target.value)} />
          </div>

          {/* Times */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label className="text-xs mb-1.5 block">Start Time *</Label>
              <Input type="time" value={form.start_time} onChange={e => set('start_time', e.target.value)} />
            </div>
            <div>
              <Label className="text-xs mb-1.5 block">End Time *</Label>
              <Input type="time" value={form.end_time} onChange={e => set('end_time', e.target.value)} />
            </div>
          </div>

          {/* Position & Rate */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label className="text-xs mb-1.5 block">Position / Station</Label>
              <Input placeholder="e.g. Bar, Host" value={form.position} onChange={e => set('position', e.target.value)} />
            </div>
            <div>
              <Label className="text-xs mb-1.5 block">Hourly Rate ($)</Label>
              <Input type="number" placeholder={selectedStaff?.hourly_rate || ''} value={form.hourly_rate} onChange={e => set('hourly_rate', e.target.value)} />
            </div>
          </div>

          {/* Conflict warnings */}
          {conflicts.length > 0 && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-3 space-y-1">
              <p className="text-sm font-semibold text-red-700 flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4" /> Scheduling Conflict
              </p>
              {conflicts.map((c, i) => (
                <p key={i} className="text-xs text-red-600">
                  {c.shift_type === 'catering'
                    ? `Already assigned to catering: "${c.catering_event_name}" (${c.start_time}–${c.end_time})`
                    : `Already has a restaurant shift (${c.start_time}–${c.end_time})`}
                </p>
              ))}
              <p className="text-xs text-red-500 mt-1">You can still save, but this staff member is double-booked.</p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex gap-2 justify-end px-6 py-4 border-t border-border">
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button
            onClick={handleSave}
            disabled={mutation.isPending}
            className={conflicts.length > 0 ? 'bg-orange-500 hover:bg-orange-600' : ''}
          >
            {conflicts.length > 0 ? 'Save Anyway' : 'Save Shift'}
          </Button>
        </div>
      </div>
    </div>
  );
}