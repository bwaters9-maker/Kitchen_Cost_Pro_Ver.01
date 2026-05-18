import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { format } from 'date-fns';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { Printer, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const today = format(new Date(), 'yyyy-MM-dd');
const todayDisplay = format(new Date(), 'EEEE, MMMM d');

export default function PrintCribSheet() {
  const navigate = useNavigate();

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
  const sortedShifts = [...shifts].sort((a, b) => a.start_time?.localeCompare(b.start_time));

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <Skeleton className="h-64 w-96" />
      </div>
    );
  }

  const CribSheetCard = () => (
    <div className="w-full h-full border border-black p-3 flex flex-col text-xs bg-white">
      <div className="mb-2 pb-2 border-b border-black">
        <p className="font-bold text-center text-sm">BACCHUS</p>
        <p className="text-center font-semibold">{todayDisplay}</p>
      </div>

      {/* Catering Events */}
      <div className="mb-2 pb-2 border-b border-black">
        <p className="font-bold mb-1">CATERING EVENTS</p>
        {todayCatering.length === 0 ? (
          <p className="text-gray-500 italic">None</p>
        ) : (
          <div className="space-y-1">
            {todayCatering.slice(0, 2).map(evt => (
              <div key={evt.id} className="text-xs">
                <p className="font-semibold">{evt.name}</p>
                <p className="text-gray-600">
                  {evt.start_time && `${evt.start_time}–${evt.end_time || ''} · `}
                  {evt.guest_count ? `${evt.guest_count} guests` : ''}
                </p>
              </div>
            ))}
            {todayCatering.length > 2 && <p className="text-gray-500">+{todayCatering.length - 2} more</p>}
          </div>
        )}
      </div>

      {/* Staff */}
      <div className="mb-2 pb-2 border-b border-black">
        <p className="font-bold mb-1">STAFF LINEUP</p>
        {sortedShifts.length === 0 ? (
          <p className="text-gray-500 italic">None</p>
        ) : (
          <div className="space-y-1">
            {sortedShifts.slice(0, 6).map(shift => (
              <div key={shift.id} className="flex justify-between">
                <span className="font-semibold">{shift.staff_name}</span>
                <span className="text-gray-600">{shift.start_time}–{shift.end_time}</span>
              </div>
            ))}
            {sortedShifts.length > 6 && <p className="text-gray-500">+{sortedShifts.length - 6} more</p>}
          </div>
        )}
      </div>

      {/* Prep Tasks */}
      <div className="flex-1 overflow-hidden">
        <p className="font-bold mb-1">PREP TASKS</p>
        {pendingPrep.length === 0 ? (
          <p className="text-gray-500 italic">None</p>
        ) : (
          <div className="space-y-0.5 text-xs">
            {pendingPrep.slice(0, 4).map(run => (
              <div key={run.id} className="flex justify-between">
                <span>{run.recipe_name}</span>
                <span className="text-gray-600">{run.portions}p</span>
              </div>
            ))}
            {pendingPrep.length > 4 && <p className="text-gray-500">+{pendingPrep.length - 4} more</p>}
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-100 p-4">
      {/* Control Bar */}
      <div className="flex gap-2 mb-4 sticky top-4 z-10">
        <Button onClick={() => window.print()} className="gap-2">
          <Printer className="w-4 h-4" />
          Print
        </Button>
        <Button variant="outline" onClick={() => navigate(-1)} className="gap-2">
          <X className="w-4 h-4" />
          Close
        </Button>
      </div>

      {/* 8.5" × 11" Sheet: 4 cards in 2×2 grid */}
      <div className="bg-white mx-auto" style={{ width: '8.5in', height: '11in', padding: '0.25in' }}>
        <div className="grid grid-cols-2 gap-2 h-full">
          {[0, 1, 2, 3].map(i => (
            <CribSheetCard key={i} />
          ))}
        </div>
      </div>

      {/* Print Styles */}
      <style>{`
        @media print {
          body { background: white; margin: 0; padding: 0; }
          * { box-sizing: border-box; }
          button { display: none; }
          [class*="sticky"] { position: static; }
        }
        @page {
          size: 8.5in 11in;
          margin: 0;
          padding: 0;
        }
      `}</style>
    </div>
  );
}