import { useState, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ChevronLeft, ChevronRight, Plus, X, CalendarDays, Sparkles } from 'lucide-react';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, getDay, isSameDay, isSameMonth, addMonths, subMonths, isToday, parseISO, differenceInDays } from 'date-fns';
import { toast } from 'sonner';
import EventModal from '@/components/calendar/EventModal';

// Major US holidays pre-populated
const HOLIDAYS_2025_2026 = [
  { title: "New Year's Day", date: '2025-01-01', is_holiday: true, color: 'gold', type: 'holiday' },
  { title: "Valentine's Day", date: '2025-02-14', is_holiday: true, color: 'red', type: 'holiday' },
  { title: "St. Patrick's Day", date: '2025-03-17', is_holiday: true, color: 'green', type: 'holiday' },
  { title: "Easter Sunday", date: '2025-04-20', is_holiday: true, color: 'purple', type: 'holiday' },
  { title: "Mother's Day", date: '2025-05-11', is_holiday: true, color: 'red', type: 'holiday' },
  { title: "Memorial Day", date: '2025-05-26', is_holiday: true, color: 'blue', type: 'holiday' },
  { title: "Father's Day", date: '2025-06-15', is_holiday: true, color: 'blue', type: 'holiday' },
  { title: "Independence Day", date: '2025-07-04', is_holiday: true, color: 'red', type: 'holiday' },
  { title: "Labor Day", date: '2025-09-01', is_holiday: true, color: 'blue', type: 'holiday' },
  { title: "Halloween", date: '2025-10-31', is_holiday: true, color: 'orange', type: 'holiday' },
  { title: "Thanksgiving", date: '2025-11-27', is_holiday: true, color: 'orange', type: 'holiday' },
  { title: "Christmas Eve", date: '2025-12-24', is_holiday: true, color: 'red', type: 'holiday' },
  { title: "Christmas Day", date: '2025-12-25', is_holiday: true, color: 'red', type: 'holiday' },
  { title: "New Year's Eve", date: '2025-12-31', is_holiday: true, color: 'gold', type: 'holiday' },
  { title: "New Year's Day", date: '2026-01-01', is_holiday: true, color: 'gold', type: 'holiday' },
  { title: "Valentine's Day", date: '2026-02-14', is_holiday: true, color: 'red', type: 'holiday' },
  { title: "St. Patrick's Day", date: '2026-03-17', is_holiday: true, color: 'green', type: 'holiday' },
  { title: "Mother's Day", date: '2026-05-10', is_holiday: true, color: 'red', type: 'holiday' },
  { title: "Memorial Day", date: '2026-05-25', is_holiday: true, color: 'blue', type: 'holiday' },
  { title: "Father's Day", date: '2026-06-21', is_holiday: true, color: 'blue', type: 'holiday' },
  { title: "Independence Day", date: '2026-07-04', is_holiday: true, color: 'red', type: 'holiday' },
  { title: "Labor Day", date: '2026-09-07', is_holiday: true, color: 'blue', type: 'holiday' },
  { title: "Halloween", date: '2026-10-31', is_holiday: true, color: 'orange', type: 'holiday' },
  { title: "Thanksgiving", date: '2026-11-26', is_holiday: true, color: 'orange', type: 'holiday' },
  { title: "Christmas Eve", date: '2026-12-24', is_holiday: true, color: 'red', type: 'holiday' },
  { title: "Christmas Day", date: '2026-12-25', is_holiday: true, color: 'red', type: 'holiday' },
  { title: "New Year's Eve", date: '2026-12-31', is_holiday: true, color: 'gold', type: 'holiday' },
];

const COLOR_CLASSES = {
  red: 'bg-red-100 text-red-800 border-red-200',
  orange: 'bg-orange-100 text-orange-800 border-orange-200',
  green: 'bg-green-100 text-green-800 border-green-200',
  blue: 'bg-blue-100 text-blue-800 border-blue-200',
  purple: 'bg-purple-100 text-purple-800 border-purple-200',
  gold: 'bg-yellow-100 text-yellow-800 border-yellow-200',
};

const COLOR_DOT = {
  red: 'bg-red-500',
  orange: 'bg-orange-500',
  green: 'bg-green-500',
  blue: 'bg-blue-500',
  purple: 'bg-purple-500',
  gold: 'bg-yellow-500',
};

export default function EventCalendar() {
  const queryClient = useQueryClient();
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDay, setSelectedDay] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState(null);

  const { data: userEvents = [] } = useQuery({
    queryKey: ['calendarEvents'],
    queryFn: () => base44.entities.CalendarEvent.list('-date', 500),
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.CalendarEvent.create(data),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['calendarEvents'] }); toast.success('Event added'); },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.CalendarEvent.update(id, data),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['calendarEvents'] }); toast.success('Event updated'); },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.CalendarEvent.delete(id),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['calendarEvents'] }); toast.success('Event deleted'); },
  });

  // Merge holidays + user events
  const allEvents = useMemo(() => {
    const holidays = HOLIDAYS_2025_2026.map((h, i) => ({ ...h, id: `holiday-${i}`, created_by: '__system__' }));
    return [...holidays, ...userEvents];
  }, [userEvents]);

  // Calendar grid
  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(currentMonth);
  const days = eachDayOfInterval({ start: monthStart, end: monthEnd });
  const startPad = getDay(monthStart); // 0=Sun

  const getEventsForDay = (day) => allEvents.filter(e => isSameDay(parseISO(e.date), day));

  // Upcoming events in next 30 days
  const today = new Date();
  const upcoming = allEvents
    .filter(e => {
      const d = parseISO(e.date);
      const diff = differenceInDays(d, today);
      return diff >= 0 && diff <= 30;
    })
    .sort((a, b) => parseISO(a.date) - parseISO(b.date))
    .slice(0, 8);

  const handleDayClick = (day) => {
    setSelectedDay(day);
    setEditingEvent(null);
    setModalOpen(true);
  };

  const handleEventClick = (e, event) => {
    e.stopPropagation();
    if (event.is_holiday && event.created_by === '__system__') {
      // For holidays, open modal pre-filled so user can add notes/ideas
      setSelectedDay(parseISO(event.date));
      setEditingEvent({ ...event, id: null }); // treat as new
    } else {
      setSelectedDay(parseISO(event.date));
      setEditingEvent(event);
    }
    setModalOpen(true);
  };

  const handleSave = (data) => {
    if (editingEvent?.id) {
      updateMutation.mutate({ id: editingEvent.id, data });
    } else {
      createMutation.mutate({ ...data, date: format(selectedDay, 'yyyy-MM-dd') });
    }
    setModalOpen(false);
  };

  const handleDelete = (id) => {
    deleteMutation.mutate(id);
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold font-display">Event Calendar</h1>
          <p className="text-muted-foreground mt-1">Plan specials and features ahead of every holiday & event</p>
        </div>
        <Button onClick={() => { setSelectedDay(new Date()); setEditingEvent(null); setModalOpen(true); }} className="gap-2">
          <Plus className="w-4 h-4" /> Add Event
        </Button>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-4 gap-6">
        {/* Calendar */}
        <div className="xl:col-span-3">
          <Card className="p-6">
            {/* Month nav */}
            <div className="flex items-center justify-between mb-6">
              <button onClick={() => setCurrentMonth(subMonths(currentMonth, 1))} className="p-2 rounded-lg hover:bg-secondary transition-colors">
                <ChevronLeft className="w-5 h-5" />
              </button>
              <h2 className="text-xl font-semibold font-display">{format(currentMonth, 'MMMM yyyy')}</h2>
              <button onClick={() => setCurrentMonth(addMonths(currentMonth, 1))} className="p-2 rounded-lg hover:bg-secondary transition-colors">
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>

            {/* Day headers */}
            <div className="grid grid-cols-7 mb-2">
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => (
                <div key={d} className="text-center text-xs font-semibold text-muted-foreground py-2">{d}</div>
              ))}
            </div>

            {/* Grid */}
            <div className="grid grid-cols-7 gap-1">
              {/* Padding cells */}
              {Array.from({ length: startPad }).map((_, i) => (
                <div key={`pad-${i}`} className="h-24" />
              ))}
              {/* Day cells */}
              {days.map(day => {
                const dayEvents = getEventsForDay(day);
                const isCurrentDay = isToday(day);
                return (
                  <div
                    key={day.toISOString()}
                    onClick={() => handleDayClick(day)}
                    className={`h-24 p-1.5 rounded-lg border cursor-pointer transition-colors overflow-hidden ${
                      isCurrentDay ? 'border-primary bg-primary/5' : 'border-border hover:bg-secondary/50'
                    }`}
                  >
                    <p className={`text-xs font-semibold mb-1 ${isCurrentDay ? 'text-primary' : 'text-foreground'}`}>
                      {format(day, 'd')}
                    </p>
                    <div className="space-y-0.5">
                      {dayEvents.slice(0, 2).map((event, i) => (
                        <div
                          key={i}
                          onClick={(e) => handleEventClick(e, event)}
                          className={`text-[10px] px-1 py-0.5 rounded truncate border font-medium cursor-pointer hover:opacity-80 ${COLOR_CLASSES[event.color || 'blue']}`}
                        >
                          {event.title}
                        </div>
                      ))}
                      {dayEvents.length > 2 && (
                        <div className="text-[10px] text-muted-foreground pl-1">+{dayEvents.length - 2} more</div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>
        </div>

        {/* Upcoming sidebar */}
        <div className="xl:col-span-1 space-y-4">
          <Card className="p-4">
            <div className="flex items-center gap-2 mb-4">
              <CalendarDays className="w-4 h-4 text-primary" />
              <h3 className="font-semibold text-sm">Coming Up (30 days)</h3>
            </div>
            {upcoming.length === 0 ? (
              <p className="text-xs text-muted-foreground">No events in the next 30 days</p>
            ) : (
              <div className="space-y-3">
                {upcoming.map((event, i) => {
                  const diff = differenceInDays(parseISO(event.date), today);
                  return (
                    <div
                      key={i}
                      onClick={(e) => handleEventClick(e, event)}
                      className="cursor-pointer hover:bg-secondary/50 rounded-lg p-2 -mx-2 transition-colors"
                    >
                      <div className="flex items-start gap-2">
                        <div className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${COLOR_DOT[event.color || 'blue']}`} />
                        <div className="min-w-0">
                          <p className="text-xs font-medium truncate">{event.title}</p>
                          <p className="text-[10px] text-muted-foreground">{format(parseISO(event.date), 'MMM d')}</p>
                        </div>
                        <Badge variant="outline" className="text-[9px] shrink-0 ml-auto">
                          {diff === 0 ? 'Today' : diff === 1 ? 'Tomorrow' : `${diff}d`}
                        </Badge>
                      </div>
                      {event.notes && (
                        <p className="text-[10px] text-muted-foreground mt-1 pl-4 truncate">{event.notes}</p>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </Card>

          <Card className="p-4">
            <div className="flex items-center gap-2 mb-3">
              <Sparkles className="w-4 h-4 text-accent" />
              <h3 className="font-semibold text-sm">Planning Tips</h3>
            </div>
            <ul className="space-y-2 text-[11px] text-muted-foreground">
              <li>🎯 Click any holiday to add feature ideas & menu notes</li>
              <li>📅 Add custom events for private dining or pop-ups</li>
              <li>✍️ Use notes to brainstorm dishes 2–3 weeks ahead</li>
              <li>🔔 Upcoming panel shows the next 30 days at a glance</li>
            </ul>
          </Card>
        </div>
      </div>

      {modalOpen && selectedDay && (
        <EventModal
          day={selectedDay}
          event={editingEvent}
          onSave={handleSave}
          onDelete={handleDelete}
          onClose={() => setModalOpen(false)}
        />
      )}
    </div>
  );
}