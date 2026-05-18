import { useState } from 'react';
import { format, startOfWeek, addDays, addWeeks, subWeeks, parseISO, isSameDay } from 'date-fns';
import { ChevronLeft, ChevronRight, Users, Clock, DollarSign, CalendarDays } from 'lucide-react';
import { Button } from '@/components/ui/button';

const STATUS_COLOR = {
  inquiry: 'bg-gray-100 text-gray-700 border-gray-200',
  proposal_sent: 'bg-blue-100 text-blue-700 border-blue-200',
  confirmed: 'bg-green-100 text-green-700 border-green-200',
  in_progress: 'bg-yellow-100 text-yellow-700 border-yellow-200',
  completed: 'bg-primary/10 text-primary border-primary/20',
  cancelled: 'bg-red-100 text-red-600 border-red-200',
};

const ROLE_COLOR = {
  chef: 'bg-purple-100 text-purple-700',
  sous_chef: 'bg-violet-100 text-violet-700',
  line_cook: 'bg-indigo-100 text-indigo-700',
  prep_cook: 'bg-blue-100 text-blue-700',
  server: 'bg-emerald-100 text-emerald-700',
  bartender: 'bg-amber-100 text-amber-700',
  event_captain: 'bg-orange-100 text-orange-700',
  dishwasher: 'bg-slate-100 text-slate-600',
  other: 'bg-gray-100 text-gray-600',
};

export default function StaffSchedule({ events, staff }) {
  const [weekStart, setWeekStart] = useState(startOfWeek(new Date(), { weekStartsOn: 1 }));
  const [view, setView] = useState('week'); // 'week' | 'staff'

  const days = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));

  // Events that fall within this week
  const weekEvents = events.filter(evt => {
    const d = parseISO(evt.event_date);
    return days.some(day => isSameDay(day, d));
  });

  // Compute per-staff summary across all events
  const staffSummary = staff.map(member => {
    const assignments = events.flatMap(evt =>
      (evt.staff || [])
        .filter(s => s.name === member.name)
        .map(s => ({ ...s, event: evt }))
    );
    const totalHours = assignments.reduce((sum, a) => sum + (a.hours || 0), 0);
    const totalEarnings = assignments.reduce((sum, a) => sum + (a.hours || 0) * (a.hourly_rate || member.hourly_rate || 0), 0);
    return { ...member, assignments, totalHours, totalEarnings };
  });

  const eventsOnDay = (day) => weekEvents.filter(evt => isSameDay(parseISO(evt.event_date), day));

  return (
    <div className="space-y-4">
      {/* Controls */}
      <div className="flex items-center justify-between">
        <div className="flex gap-1 bg-secondary rounded-lg p-1">
          {['week', 'staff'].map(v => (
            <button key={v} onClick={() => setView(v)}
              className={`px-3 py-1.5 rounded-md text-sm font-medium capitalize transition-colors ${view === v ? 'bg-card shadow-sm text-foreground' : 'text-muted-foreground hover:text-foreground'}`}>
              {v === 'week' ? 'Week View' : 'By Staff'}
            </button>
          ))}
        </div>

        {view === 'week' && (
          <div className="flex items-center gap-2">
            <Button variant="outline" size="icon" onClick={() => setWeekStart(w => subWeeks(w, 1))}>
              <ChevronLeft className="w-4 h-4" />
            </Button>
            <span className="text-sm font-medium min-w-[160px] text-center">
              {format(weekStart, 'MMM d')} – {format(addDays(weekStart, 6), 'MMM d, yyyy')}
            </span>
            <Button variant="outline" size="icon" onClick={() => setWeekStart(w => addWeeks(w, 1))}>
              <ChevronRight className="w-4 h-4" />
            </Button>
            <Button variant="ghost" size="sm" onClick={() => setWeekStart(startOfWeek(new Date(), { weekStartsOn: 1 }))}>
              Today
            </Button>
          </div>
        )}
      </div>

      {/* Week View */}
      {view === 'week' && (
        <div className="bg-card border border-border rounded-xl overflow-hidden">
          <div className="grid grid-cols-7 border-b border-border bg-secondary/30">
            {days.map(day => {
              const isToday = isSameDay(day, new Date());
              return (
                <div key={day.toISOString()} className={`px-3 py-2 text-center border-r border-border last:border-0 ${isToday ? 'bg-primary/5' : ''}`}>
                  <p className="text-xs text-muted-foreground uppercase tracking-wider">{format(day, 'EEE')}</p>
                  <p className={`text-base font-bold mt-0.5 ${isToday ? 'text-primary' : ''}`}>{format(day, 'd')}</p>
                </div>
              );
            })}
          </div>

          <div className="grid grid-cols-7 min-h-[300px]">
            {days.map(day => {
              const dayEvents = eventsOnDay(day);
              const isToday = isSameDay(day, new Date());
              return (
                <div key={day.toISOString()} className={`border-r border-border last:border-0 p-2 space-y-2 ${isToday ? 'bg-primary/5' : ''}`}>
                  {dayEvents.length === 0 ? (
                    <p className="text-xs text-muted-foreground text-center pt-4 opacity-50">—</p>
                  ) : (
                    dayEvents.map(evt => {
                      const staffList = evt.staff || [];
                      const sc = STATUS_COLOR[evt.status] || STATUS_COLOR.inquiry;
                      return (
                        <div key={evt.id} className={`rounded-lg border p-2 text-xs ${sc}`}>
                          <p className="font-semibold truncate leading-tight">{evt.name}</p>
                          {evt.start_time && <p className="opacity-70 mt-0.5">{evt.start_time}</p>}
                          {staffList.length > 0 && (
                            <div className="mt-1.5 space-y-0.5">
                              {staffList.map((s, i) => (
                                <div key={i} className="flex items-center gap-1">
                                  <span className={`inline-block w-1.5 h-1.5 rounded-full shrink-0 ${ROLE_COLOR[s.role?.replace(/ /g,'_')] || 'bg-gray-400'}`} />
                                  <span className="truncate">{s.name}</span>
                                  {s.hours && <span className="opacity-60 shrink-0">{s.hours}h</span>}
                                </div>
                              ))}
                            </div>
                          )}
                          {staffList.length === 0 && (
                            <p className="mt-1 opacity-60 italic">No staff assigned</p>
                          )}
                        </div>
                      );
                    })
                  )}
                </div>
              );
            })}
          </div>

          {weekEvents.length === 0 && (
            <div className="text-center py-6 text-muted-foreground text-sm border-t border-border">
              <CalendarDays className="w-8 h-8 mx-auto mb-2 opacity-30" />
              No events this week
            </div>
          )}
        </div>
      )}

      {/* By Staff View */}
      {view === 'staff' && (
        <div className="space-y-3">
          {staffSummary.length === 0 && (
            <div className="text-center py-12 text-muted-foreground">
              <Users className="w-10 h-10 mx-auto mb-3 opacity-30" />
              <p>No staff members yet. Add staff from the Staff tab.</p>
            </div>
          )}
          {staffSummary.map(member => (
            <div key={member.id} className="bg-card border border-border rounded-xl overflow-hidden">
              {/* Staff header */}
              <div className="flex items-center justify-between px-5 py-3 border-b border-border bg-secondary/20">
                <div className="flex items-center gap-3">
                  <div className={`text-xs font-semibold px-2 py-0.5 rounded-full capitalize ${ROLE_COLOR[member.role] || 'bg-gray-100 text-gray-600'}`}>
                    {member.role?.replace(/_/g, ' ')}
                  </div>
                  <p className="font-semibold">{member.name}</p>
                </div>
                <div className="flex items-center gap-5 text-sm">
                  <div className="flex items-center gap-1.5 text-muted-foreground">
                    <Clock className="w-3.5 h-3.5" />
                    <span>{member.totalHours}h total</span>
                  </div>
                  {member.totalEarnings > 0 && (
                    <div className="flex items-center gap-1.5 text-muted-foreground">
                      <DollarSign className="w-3.5 h-3.5" />
                      <span>${member.totalEarnings.toFixed(0)}</span>
                    </div>
                  )}
                  <span className="text-xs text-muted-foreground">{member.assignments.length} event{member.assignments.length !== 1 ? 's' : ''}</span>
                </div>
              </div>

              {/* Assignments */}
              {member.assignments.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-4">Not assigned to any events</p>
              ) : (
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border">
                      <th className="text-left px-5 py-2 text-xs text-muted-foreground font-medium">Event</th>
                      <th className="text-left px-5 py-2 text-xs text-muted-foreground font-medium hidden md:table-cell">Date</th>
                      <th className="text-left px-5 py-2 text-xs text-muted-foreground font-medium">Role</th>
                      <th className="text-right px-5 py-2 text-xs text-muted-foreground font-medium">Hours</th>
                      <th className="text-right px-5 py-2 text-xs text-muted-foreground font-medium hidden md:table-cell">Pay</th>
                      <th className="text-left px-5 py-2 text-xs text-muted-foreground font-medium">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {member.assignments.map((a, i) => {
                      const sc = STATUS_COLOR[a.event.status] || STATUS_COLOR.inquiry;
                      const pay = (a.hours || 0) * (a.hourly_rate || member.hourly_rate || 0);
                      return (
                        <tr key={i} className="border-t border-border">
                          <td className="px-5 py-2.5">
                            <p className="font-medium">{a.event.name}</p>
                            {a.event.location && <p className="text-xs text-muted-foreground">{a.event.location}</p>}
                          </td>
                          <td className="px-5 py-2.5 hidden md:table-cell text-muted-foreground">
                            {format(parseISO(a.event.event_date), 'MMM d, yyyy')}
                            {a.event.start_time && <span className="block text-xs">{a.event.start_time}</span>}
                          </td>
                          <td className="px-5 py-2.5 capitalize text-muted-foreground">{a.role || '—'}</td>
                          <td className="px-5 py-2.5 text-right">{a.hours || 0}h</td>
                          <td className="px-5 py-2.5 text-right hidden md:table-cell">{pay > 0 ? `$${pay.toFixed(0)}` : '—'}</td>
                          <td className="px-5 py-2.5">
                            <span className={`text-xs font-semibold px-2 py-0.5 rounded-full border ${sc}`}>
                              {a.event.status?.replace(/_/g, ' ')}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}