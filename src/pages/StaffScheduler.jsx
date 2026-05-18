import { useState, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { format, startOfWeek, addDays, addWeeks, subWeeks, parseISO, isSameDay } from 'date-fns';
import { ChevronLeft, ChevronRight, Plus, AlertTriangle, Clock, Users, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import AddShiftDialog from '@/components/scheduling/AddShiftDialog';

const ROLE_COLOR = {
  chef:          'bg-purple-100 text-purple-800 border-purple-200',
  sous_chef:     'bg-violet-100 text-violet-800 border-violet-200',
  line_cook:     'bg-indigo-100 text-indigo-800 border-indigo-200',
  prep_cook:     'bg-blue-100 text-blue-800 border-blue-200',
  server:        'bg-emerald-100 text-emerald-800 border-emerald-200',
  bartender:     'bg-amber-100 text-amber-800 border-amber-200',
  event_captain: 'bg-orange-100 text-orange-800 border-orange-200',
  dishwasher:    'bg-slate-100 text-slate-700 border-slate-200',
  other:         'bg-gray-100 text-gray-700 border-gray-200',
};

function timeToMinutes(t) {
  if (!t) return 0;
  const [h, m] = t.split(':').map(Number);
  return h * 60 + (m || 0);
}

function shiftsOverlap(a, b) {
  if (a.shift_date !== b.shift_date) return false;
  if (a.id && b.id && a.id === b.id) return false;
  const aStart = timeToMinutes(a.start_time);
  const aEnd   = timeToMinutes(a.end_time);
  const bStart = timeToMinutes(b.start_time);
  const bEnd   = timeToMinutes(b.end_time);
  return aStart < bEnd && bStart < aEnd;
}

export default function StaffScheduler() {
  const queryClient = useQueryClient();
  const [weekStart, setWeekStart] = useState(startOfWeek(new Date(), { weekStartsOn: 1 }));
  const [showAdd, setShowAdd] = useState(false);
  const [prefillDay, setPrefillDay] = useState(null);
  const [prefillStaff, setPrefillStaff] = useState(null);

  const days = useMemo(() => Array.from({ length: 7 }, (_, i) => addDays(weekStart, i)), [weekStart]);
  const weekDateRange = {
    from: format(weekStart, 'yyyy-MM-dd'),
    to:   format(addDays(weekStart, 6), 'yyyy-MM-dd'),
  };

  const { data: staff = [] } = useQuery({
    queryKey: ['staff-members'],
    queryFn: () => base44.entities.StaffMember.filter({ is_active: true }, 'name'),
  });

  // Load restaurant shifts for this week
  const { data: restaurantShifts = [] } = useQuery({
    queryKey: ['staff-shifts-restaurant', weekDateRange.from],
    queryFn: () => base44.entities.StaffShift.filter({ shift_type: 'restaurant' }),
  });

  // Load catering events with staff for conflict detection
  const { data: cateringEvents = [] } = useQuery({
    queryKey: ['catering-events-all'],
    queryFn: () => base44.entities.CateringEvent.list('-event_date', 200),
  });

  // Build all catering "shifts" from event.staff arrays for conflict checking
  const cateringShifts = useMemo(() => {
    return cateringEvents.flatMap(evt =>
      (evt.staff || []).map(s => ({
        id: `catering-${evt.id}-${s.name}`,
        staff_name: s.name,
        shift_date: evt.event_date,
        start_time: evt.start_time || '00:00',
        end_time: evt.end_time || '23:59',
        shift_type: 'catering',
        catering_event_name: evt.name,
      }))
    );
  }, [cateringEvents]);

  const allShifts = useMemo(() => [...restaurantShifts, ...cateringShifts], [restaurantShifts, cateringShifts]);

  // Check if a new shift conflicts with existing ones for the same staff member
  const getConflicts = (candidateShift) => {
    return allShifts.filter(existing =>
      existing.staff_name === candidateShift.staff_name &&
      shiftsOverlap(existing, candidateShift)
    );
  };

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.StaffShift.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['staff-shifts-restaurant'] });
      toast.success('Shift removed');
    },
  });

  // Shifts for this week only (filter client-side from full list)
  const weekShifts = useMemo(() =>
    restaurantShifts.filter(s => {
      const d = s.shift_date;
      return d >= weekDateRange.from && d <= weekDateRange.to;
    }),
    [restaurantShifts, weekDateRange.from, weekDateRange.to]
  );

  const shiftsOnDay = (day, staffId) =>
    weekShifts.filter(s => s.shift_date === format(day, 'yyyy-MM-dd') && s.staff_id === staffId);

  const cateringOnDay = (day, staffName) =>
    cateringShifts.filter(s => s.shift_date === format(day, 'yyyy-MM-dd') && s.staff_name === staffName);

  const weekHours = (staffId) =>
    weekShifts
      .filter(s => s.staff_id === staffId)
      .reduce((sum, s) => sum + (timeToMinutes(s.end_time) - timeToMinutes(s.start_time)) / 60, 0);

  const handleCellClick = (day, member) => {
    setPrefillDay(format(day, 'yyyy-MM-dd'));
    setPrefillStaff(member);
    setShowAdd(true);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-3xl font-bold font-display">Staff Schedule</h1>
          <p className="text-muted-foreground mt-1">Restaurant shifts with catering conflict detection</p>
        </div>
        <Button className="gap-2" onClick={() => { setPrefillDay(null); setPrefillStaff(null); setShowAdd(true); }}>
          <Plus className="w-4 h-4" /> Add Shift
        </Button>
      </div>

      {/* Week nav */}
      <div className="flex items-center gap-2">
        <Button variant="outline" size="icon" onClick={() => setWeekStart(w => subWeeks(w, 1))}>
          <ChevronLeft className="w-4 h-4" />
        </Button>
        <span className="text-sm font-semibold min-w-[200px] text-center">
          {format(weekStart, 'MMM d')} – {format(addDays(weekStart, 6), 'MMM d, yyyy')}
        </span>
        <Button variant="outline" size="icon" onClick={() => setWeekStart(w => addWeeks(w, 1))}>
          <ChevronRight className="w-4 h-4" />
        </Button>
        <Button variant="ghost" size="sm" onClick={() => setWeekStart(startOfWeek(new Date(), { weekStartsOn: 1 }))}>
          This Week
        </Button>
      </div>

      {/* Legend */}
      <div className="flex gap-4 text-xs text-muted-foreground flex-wrap">
        <div className="flex items-center gap-1.5"><span className="w-3 h-3 rounded bg-primary/20 border border-primary/40 inline-block" /> Restaurant shift</div>
        <div className="flex items-center gap-1.5"><span className="w-3 h-3 rounded bg-orange-100 border border-orange-300 inline-block" /> Catering event</div>
        <div className="flex items-center gap-1.5"><AlertTriangle className="w-3 h-3 text-red-500" /> Conflict</div>
      </div>

      {/* Schedule grid */}
      {staff.length === 0 ? (
        <div className="text-center py-16 text-muted-foreground">
          <Users className="w-12 h-12 mx-auto mb-3 opacity-30" />
          <p>No staff members yet. Add staff in the Catering → Staff tab first.</p>
        </div>
      ) : (
        <div className="bg-card border border-border rounded-xl overflow-x-auto">
          <table className="w-full text-sm min-w-[900px]">
            <thead>
              <tr className="border-b border-border bg-secondary/30">
                <th className="text-left px-4 py-3 font-semibold text-muted-foreground w-40 sticky left-0 bg-secondary/30 z-10">Staff</th>
                {days.map(day => {
                  const isToday = isSameDay(day, new Date());
                  return (
                    <th key={day.toISOString()} className={`px-3 py-3 text-center font-semibold min-w-[120px] ${isToday ? 'text-primary' : 'text-muted-foreground'}`}>
                      <span className="block text-xs uppercase tracking-wider">{format(day, 'EEE')}</span>
                      <span className={`text-base font-bold ${isToday ? 'text-primary' : ''}`}>{format(day, 'MMM d')}</span>
                    </th>
                  );
                })}
                <th className="px-4 py-3 text-center font-semibold text-muted-foreground text-xs">Week Hrs</th>
              </tr>
            </thead>
            <tbody>
              {staff.map(member => (
                <tr key={member.id} className="border-t border-border hover:bg-secondary/10 transition-colors">
                  {/* Staff name cell */}
                  <td className="px-4 py-3 sticky left-0 bg-card z-10 border-r border-border">
                    <p className="font-semibold text-sm">{member.name}</p>
                    <span className={`text-xs px-1.5 py-0.5 rounded capitalize ${ROLE_COLOR[member.role] || ROLE_COLOR.other}`}>
                      {member.role?.replace(/_/g, ' ')}
                    </span>
                  </td>

                  {/* Day cells */}
                  {days.map(day => {
                    const rShifts = shiftsOnDay(day, member.id);
                    const cShifts = cateringOnDay(day, member.name);
                    const hasConflict = rShifts.some(rs =>
                      cShifts.some(cs => shiftsOverlap(rs, cs)) ||
                      rShifts.filter(rs2 => rs2.id !== rs.id).some(rs2 => shiftsOverlap(rs, rs2))
                    );
                    const isEmpty = rShifts.length === 0 && cShifts.length === 0;

                    return (
                      <td
                        key={day.toISOString()}
                        className={`px-2 py-2 align-top border-r border-border last:border-0 cursor-pointer hover:bg-secondary/20 transition-colors ${isSameDay(day, new Date()) ? 'bg-primary/5' : ''}`}
                        onClick={() => handleCellClick(day, member)}
                      >
                        <div className="space-y-1 min-h-[48px]">
                          {isEmpty && (
                            <div className="flex items-center justify-center h-12 opacity-0 hover:opacity-100 transition-opacity">
                              <Plus className="w-3.5 h-3.5 text-muted-foreground" />
                            </div>
                          )}

                          {/* Restaurant shifts */}
                          {rShifts.map(shift => {
                            const conflictsWithCatering = cShifts.some(cs => shiftsOverlap(shift, cs));
                            return (
                              <div key={shift.id}
                                className={`rounded-md px-2 py-1 text-xs border relative group ${conflictsWithCatering ? 'bg-red-50 border-red-300 text-red-800' : 'bg-primary/10 border-primary/30 text-primary'}`}
                                onClick={e => e.stopPropagation()}
                              >
                                {conflictsWithCatering && <AlertTriangle className="w-3 h-3 inline mr-1 text-red-500" />}
                                <span className="font-semibold">{shift.start_time}–{shift.end_time}</span>
                                {shift.position && <span className="block text-[10px] opacity-70">{shift.position}</span>}
                                <button
                                  className="absolute top-0.5 right-0.5 opacity-0 group-hover:opacity-100 text-red-400 hover:text-red-600 transition-opacity"
                                  onClick={e => { e.stopPropagation(); deleteMutation.mutate(shift.id); }}
                                >
                                  <X className="w-3 h-3" />
                                </button>
                              </div>
                            );
                          })}

                          {/* Catering blocks */}
                          {cShifts.map((shift, i) => (
                            <div key={i} className="rounded-md px-2 py-1 text-xs border bg-orange-50 border-orange-200 text-orange-800">
                              <span className="font-semibold block truncate">🍽 {shift.catering_event_name}</span>
                              <span className="text-[10px] opacity-70">{shift.start_time}–{shift.end_time}</span>
                            </div>
                          ))}
                        </div>
                      </td>
                    );
                  })}

                  {/* Week hours */}
                  <td className="px-4 py-3 text-center text-sm font-semibold text-muted-foreground">
                    {weekHours(member.id).toFixed(1)}h
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {showAdd && (
        <AddShiftDialog
          staff={staff}
          allShifts={allShifts}
          prefillDate={prefillDay}
          prefillStaff={prefillStaff}
          onClose={() => { setShowAdd(false); setPrefillDay(null); setPrefillStaff(null); }}
          onSaved={() => queryClient.invalidateQueries({ queryKey: ['staff-shifts-restaurant'] })}
        />
      )}
    </div>
  );
}