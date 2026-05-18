import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { format } from 'date-fns';
import { Skeleton } from '@/components/ui/skeleton';
import { Link } from 'react-router-dom';
import { Printer } from 'lucide-react';
import { CalendarDays, Users, Utensils, ClipboardList, ConciergeBell } from 'lucide-react';

const today = format(new Date(), 'yyyy-MM-dd');
const todayDisplay = format(new Date(), 'EEEE, MMMM d');

export default function DailyCribSheet() {
  const { data: prepRuns = [], isLoading: loadingPrep } = useQuery({
    queryKey: ['prep-today'],
    queryFn: () => base44.entities.ProductionRun.filter({ scheduled_date: today }),
  });

  const { data: shifts = [], isLoading: loadingShifts } = useQuery({
    queryKey: ['shifts-today'],
    queryFn: () => base44.entities.StaffShift.filter({ shift_date: today, shift_type: 'restaurant' }),
  });

  const { data: cateringEvents = [], isLoading: loadingCatering } = useQuery({
    queryKey: ['catering-today'],
    queryFn: () => base44.entities.CateringEvent.list('-event_date', 50),
  });

  const todayCatering = cateringEvents.filter(e => e.event_date === today && e.status !== 'cancelled');

  const isLoading = loadingPrep || loadingShifts || loadingCatering;

  const pendingPrep = prepRuns.filter(r => !r.is_complete);
  const donePrep = prepRuns.filter(r => r.is_complete);

  // Group shifts by time
  const sortedShifts = [...shifts].sort((a, b) => a.start_time?.localeCompare(b.start_time));

  if (isLoading) {
    return (
      <div className="space-y-3">
        <Skeleton className="h-6 w-48" />
        {Array(4).fill(0).map((_, i) => <Skeleton key={i} className="h-12 rounded-lg" />)}
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <CalendarDays className="w-4 h-4 text-primary" />
          <span className="text-sm font-semibold text-primary">{todayDisplay}</span>
        </div>
        <Link to="/print-crib" className="inline-flex items-center gap-1.5 text-xs px-2.5 py-1.5 rounded-md border border-border hover:border-primary hover:text-primary transition-colors">
          <Printer className="w-3 h-3" />
          Print (4-Up)
        </Link>
      </div>

      {/* Catering events today */}
      <Section
        icon={<ConciergeBell className="w-4 h-4" />}
        title="Catering Events"
        empty={todayCatering.length === 0}
        emptyText="No catering events today"
      >
        {todayCatering.map(evt => (
          <div key={evt.id} className="flex items-start justify-between py-2 border-b border-border last:border-0">
            <div>
              <p className="font-semibold text-sm">{evt.name}</p>
              <p className="text-xs text-muted-foreground">
                {evt.start_time && `${evt.start_time}${evt.end_time ? ` – ${evt.end_time}` : ''} · `}
                {evt.guest_count ? `${evt.guest_count} guests` : ''}
                {evt.location ? ` · ${evt.location}` : ''}
              </p>
            </div>
            <span className={`text-xs px-2 py-0.5 rounded-full font-semibold shrink-0 ml-2 ${
              evt.status === 'confirmed' ? 'bg-green-100 text-green-700' :
              evt.status === 'in_progress' ? 'bg-yellow-100 text-yellow-700' :
              'bg-gray-100 text-gray-600'
            }`}>{evt.status?.replace(/_/g, ' ')}</span>
          </div>
        ))}
      </Section>

      {/* Staff on today */}
      <Section
        icon={<Users className="w-4 h-4" />}
        title="Staff On Today"
        empty={sortedShifts.length === 0}
        emptyText="No restaurant shifts scheduled"
      >
        {sortedShifts.map(shift => (
          <div key={shift.id} className="flex items-center justify-between py-2 border-b border-border last:border-0">
            <div>
              <p className="font-semibold text-sm">{shift.staff_name}</p>
              {shift.position && <p className="text-xs text-muted-foreground capitalize">{shift.position}</p>}
            </div>
            <span className="text-xs text-muted-foreground font-medium">{shift.start_time} – {shift.end_time}</span>
          </div>
        ))}
      </Section>

      {/* Prep list */}
      <Section
        icon={<ClipboardList className="w-4 h-4" />}
        title={`Prep Tasks (${donePrep.length}/${prepRuns.length} done)`}
        empty={prepRuns.length === 0}
        emptyText="No prep scheduled"
        link={{ to: '/prep', label: 'Open Prep' }}
      >
        {pendingPrep.slice(0, 5).map(run => (
          <div key={run.id} className="flex items-center gap-2 py-2 border-b border-border last:border-0">
            <span className="w-2 h-2 rounded-full bg-primary shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="font-medium text-sm truncate">{run.recipe_name}</p>
              {run.station && <p className="text-xs text-muted-foreground">{run.station}{run.assignee ? ` · ${run.assignee}` : ''}</p>}
            </div>
            <span className="text-xs text-muted-foreground shrink-0">{run.portions} portions</span>
          </div>
        ))}
        {pendingPrep.length > 5 && (
          <p className="text-xs text-muted-foreground pt-2">+{pendingPrep.length - 5} more tasks</p>
        )}
      </Section>
    </div>
  );
}

function Section({ icon, title, empty, emptyText, children, link }) {
  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-1.5 text-sm font-semibold text-foreground">
          <span className="text-muted-foreground">{icon}</span>
          {title}
        </div>
        {link && (
          <Link to={link.to} className="text-xs text-primary hover:underline underline-offset-2">{link.label} →</Link>
        )}
      </div>
      {empty ? (
        <p className="text-xs text-muted-foreground italic py-2">{emptyText}</p>
      ) : children}
    </div>
  );
}