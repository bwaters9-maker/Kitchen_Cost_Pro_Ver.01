import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { X, GraduationCap } from 'lucide-react';
import { toast } from 'sonner';

export default function AssignModuleModal({ staff, modules, onClose, onSuccess }) {
  const [staffId, setStaffId] = useState('');
  const [moduleId, setModuleId] = useState('');
  const [notes, setNotes] = useState('');
  const [timeSpent, setTimeSpent] = useState('');
  const [status, setStatus] = useState('in_progress');

  const selectedModule = modules.find(m => m.id === moduleId);
  const selectedStaff = staff.find(s => s.id === staffId);

  const assignMutation = useMutation({
    mutationFn: () =>
      base44.entities.ModuleCompletion.create({
        staff_id: staffId,
        staff_name: selectedStaff?.name || '',
        module_id: moduleId,
        module_title: selectedModule?.title || '',
        status,
        notes,
        time_spent_minutes: timeSpent ? parseInt(timeSpent) : undefined,
        completed_at: status !== 'in_progress' ? new Date().toISOString() : undefined,
      }),
    onSuccess: () => {
      toast.success('Module assigned successfully');
      onSuccess();
    },
  });

  const canSubmit = staffId && moduleId;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <Card className="w-full max-w-lg">
        <CardHeader className="flex flex-row items-center justify-between pb-4">
          <CardTitle className="flex items-center gap-2">
            <GraduationCap className="w-5 h-5 text-primary" />
            Assign Training Module
          </CardTitle>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground">
            <X className="w-5 h-5" />
          </button>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Staff */}
          <div className="space-y-1.5">
            <Label>Staff Member</Label>
            <Select value={staffId} onValueChange={setStaffId}>
              <SelectTrigger>
                <SelectValue placeholder="Select staff member…" />
              </SelectTrigger>
              <SelectContent>
                {staff.map(s => (
                  <SelectItem key={s.id} value={s.id}>
                    {s.name} · {s.role?.replace(/_/g, ' ')}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Module */}
          <div className="space-y-1.5">
            <Label>Training Module</Label>
            <Select value={moduleId} onValueChange={setModuleId}>
              <SelectTrigger>
                <SelectValue placeholder="Select module…" />
              </SelectTrigger>
              <SelectContent>
                {modules.map(m => (
                  <SelectItem key={m.id} value={m.id}>
                    {m.title} · {m.category.replace(/_/g, ' ')} · {m.difficulty}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Module preview */}
          {selectedModule && (
            <div className="bg-muted/40 border border-border rounded-lg p-3 text-sm space-y-1.5">
              <p className="font-medium">{selectedModule.title}</p>
              <p className="text-xs text-muted-foreground">{selectedModule.description}</p>
              {selectedModule.duration_minutes && (
                <p className="text-xs text-muted-foreground">Est. duration: {selectedModule.duration_minutes} min</p>
              )}
              {selectedModule.key_points?.length > 0 && (
                <ul className="list-disc list-inside text-xs text-muted-foreground space-y-0.5 mt-1">
                  {selectedModule.key_points.slice(0, 3).map((pt, i) => <li key={i}>{pt}</li>)}
                </ul>
              )}
            </div>
          )}

          {/* Status */}
          <div className="space-y-1.5">
            <Label>Initial Status</Label>
            <Select value={status} onValueChange={setStatus}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="in_progress">In Progress</SelectItem>
                <SelectItem value="completed">Completed (awaiting verification)</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Time spent */}
          {status === 'completed' && (
            <div className="space-y-1.5">
              <Label>Time Spent (minutes)</Label>
              <Input
                type="number"
                value={timeSpent}
                onChange={e => setTimeSpent(e.target.value)}
                placeholder="e.g., 90"
              />
            </div>
          )}

          {/* Notes */}
          <div className="space-y-1.5">
            <Label>Notes</Label>
            <Textarea
              value={notes}
              onChange={e => setNotes(e.target.value)}
              placeholder="Initial observations or instructions for the staff member…"
              rows={2}
            />
          </div>

          <div className="flex gap-2 justify-end pt-1">
            <Button variant="outline" onClick={onClose}>Cancel</Button>
            <Button
              onClick={() => assignMutation.mutate()}
              disabled={!canSubmit || assignMutation.isPending}
            >
              {assignMutation.isPending ? 'Assigning…' : 'Assign Module'}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}