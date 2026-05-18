import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { Plus, Search, Calendar, Users, DollarSign, ClipboardList, ChefHat, UserCircle } from 'lucide-react';
import { format, parseISO, isPast } from 'date-fns';
import { toast } from 'sonner';
import CateringEventForm from '@/components/catering/CateringEventForm';
import CateringEventDetail from '@/components/catering/CateringEventDetail';
import CateringClientList from '@/components/catering/CateringClientList';
import StaffSchedule from '@/components/catering/StaffSchedule';
import CateringPlannerChat from '@/components/catering/CateringPlannerChat';

const STATUS_CONFIG = {
  inquiry:       { label: 'Inquiry',        color: 'bg-gray-100 text-gray-700' },
  proposal_sent: { label: 'Proposal Sent',  color: 'bg-blue-100 text-blue-700' },
  confirmed:     { label: 'Confirmed',      color: 'bg-green-100 text-green-700' },
  in_progress:   { label: 'In Progress',    color: 'bg-yellow-100 text-yellow-700' },
  completed:     { label: 'Completed',      color: 'bg-primary/10 text-primary' },
  cancelled:     { label: 'Cancelled',      color: 'bg-red-100 text-red-700' },
};

const TABS = ['Events', 'Clients', 'Staff', 'Schedule'];

export default function Catering() {
  const queryClient = useQueryClient();
  const [tab, setTab] = useState('Events');
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState(null);

  const { data: events = [], isLoading } = useQuery({
    queryKey: ['catering-events-all'],
    queryFn: () => base44.entities.CateringEvent.list('-event_date', 200),
  });

  const { data: clients = [] } = useQuery({
    queryKey: ['catering-clients'],
    queryFn: () => base44.entities.CateringClient.filter({ is_active: true }, 'name'),
  });

  const { data: staff = [] } = useQuery({
    queryKey: ['staff-members'],
    queryFn: () => base44.entities.StaffMember.filter({ is_active: true }, 'name'),
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.CateringEvent.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['catering-events-all'] });
      setShowForm(false);
      toast.success('Event created');
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.CateringEvent.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['catering-events-all'] });
      toast.success('Event updated');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.CateringEvent.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['catering-events-all'] });
      setSelectedEvent(null);
      toast.success('Event deleted');
    },
  });

  const filtered = events.filter(e =>
    e.name?.toLowerCase().includes(search.toLowerCase()) ||
    e.client_name?.toLowerCase().includes(search.toLowerCase()) ||
    e.location?.toLowerCase().includes(search.toLowerCase())
  );

  // Summary stats
  const upcoming = events.filter(e => !isPast(parseISO(e.event_date)) && e.status !== 'cancelled').length;
  const totalRevenue = events.filter(e => e.status === 'completed').reduce((s, e) => s + (e.quote_total || 0), 0);
  const pendingDeposits = events.filter(e => e.status === 'confirmed' && !e.deposit_paid).length;
  const thisMonth = events.filter(e => {
    const d = parseISO(e.event_date);
    const now = new Date();
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
  }).length;

  if (selectedEvent) {
    return (
      <CateringEventDetail
        event={selectedEvent}
        clients={clients}
        staff={staff}
        onUpdate={(data) => updateMutation.mutate({ id: selectedEvent.id, data })}
        onDelete={() => deleteMutation.mutate(selectedEvent.id)}
        onClose={() => setSelectedEvent(null)}
      />
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-3xl font-bold font-display">Catering</h1>
          <p className="text-muted-foreground mt-1">Manage events, clients, quotes, and invoices</p>
        </div>
        {tab === 'Events' && (
          <Button onClick={() => setShowForm(true)} className="gap-2">
            <Plus className="w-4 h-4" /> New Event
          </Button>
        )}
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Upcoming Events', value: upcoming, icon: Calendar, color: 'text-primary' },
          { label: 'This Month', value: thisMonth, icon: ClipboardList, color: 'text-accent' },
          { label: 'Pending Deposits', value: pendingDeposits, icon: DollarSign, color: 'text-orange-500' },
          { label: 'Revenue (Completed)', value: `$${totalRevenue.toLocaleString()}`, icon: DollarSign, color: 'text-green-600' },
        ].map(s => (
          <div key={s.label} className="bg-card border border-border rounded-xl p-4 flex items-center gap-3">
            <s.icon className={`w-5 h-5 ${s.color} shrink-0`} />
            <div>
              <p className="text-2xl font-bold">{s.value}</p>
              <p className="text-xs text-muted-foreground">{s.label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-secondary rounded-lg p-1 w-fit">
        {TABS.map(t => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-4 py-1.5 rounded-md text-sm font-medium transition-colors ${tab === t ? 'bg-card shadow-sm text-foreground' : 'text-muted-foreground hover:text-foreground'}`}
          >
            {t}
          </button>
        ))}
      </div>

      {/* Events tab */}
      {tab === 'Events' && (
        <div className="space-y-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              className="pl-9"
              placeholder="Search events, clients, locations..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>

          {isLoading ? (
            <div className="space-y-3">{Array(4).fill(0).map((_, i) => <Skeleton key={i} className="h-20 rounded-xl" />)}</div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-16 text-muted-foreground">
              <ChefHat className="w-12 h-12 mx-auto mb-3 opacity-30" />
              <p className="font-medium">No events found</p>
              <Button className="mt-4 gap-2" onClick={() => setShowForm(true)}><Plus className="w-4 h-4" /> Create your first event</Button>
            </div>
          ) : (
            <div className="bg-card border border-border rounded-xl overflow-hidden">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border bg-secondary/30">
                    <th className="text-left px-5 py-3 font-semibold text-muted-foreground">Event</th>
                    <th className="text-left px-5 py-3 font-semibold text-muted-foreground hidden md:table-cell">Date</th>
                    <th className="text-left px-5 py-3 font-semibold text-muted-foreground hidden lg:table-cell">Guests</th>
                    <th className="text-left px-5 py-3 font-semibold text-muted-foreground hidden lg:table-cell">Quote</th>
                    <th className="text-left px-5 py-3 font-semibold text-muted-foreground">Status</th>
                    <th className="text-left px-5 py-3 font-semibold text-muted-foreground hidden md:table-cell">Deposit</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map(evt => {
                    const sc = STATUS_CONFIG[evt.status] || STATUS_CONFIG.inquiry;
                    return (
                      <tr
                        key={evt.id}
                        onClick={() => setSelectedEvent(evt)}
                        className="border-b border-border last:border-0 hover:bg-secondary/30 cursor-pointer transition-colors"
                      >
                        <td className="px-5 py-3">
                          <p className="font-medium">{evt.name}</p>
                          {evt.client_name && <p className="text-xs text-muted-foreground">{evt.client_name}</p>}
                          {evt.location && <p className="text-xs text-muted-foreground">{evt.location}</p>}
                        </td>
                        <td className="px-5 py-3 hidden md:table-cell text-muted-foreground">
                          {format(parseISO(evt.event_date), 'MMM d, yyyy')}
                          {evt.start_time && <span className="block text-xs">{evt.start_time}</span>}
                        </td>
                        <td className="px-5 py-3 hidden lg:table-cell">{evt.guest_count || '—'}</td>
                        <td className="px-5 py-3 hidden lg:table-cell font-semibold">
                          {evt.quote_total ? `$${evt.quote_total.toLocaleString()}` : '—'}
                        </td>
                        <td className="px-5 py-3">
                          <span className={`text-xs font-semibold px-2 py-1 rounded-full ${sc.color}`}>{sc.label}</span>
                        </td>
                        <td className="px-5 py-3 hidden md:table-cell">
                          {evt.status === 'confirmed' || evt.status === 'completed' ? (
                            <span className={`text-xs font-medium ${evt.deposit_paid ? 'text-green-600' : 'text-orange-500'}`}>
                              {evt.deposit_paid ? '✓ Paid' : '⚠ Pending'}
                            </span>
                          ) : '—'}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Clients tab */}
      {tab === 'Clients' && <CateringClientList clients={clients} />}

      {/* Staff tab */}
      {tab === 'Staff' && <StaffTab staff={staff} />}

      {/* Schedule tab */}
      {tab === 'Schedule' && <StaffSchedule events={events} staff={staff} />}

      {/* New event form modal */}
      {showForm && (
        <CateringEventForm
          clients={clients}
          onSave={(data) => createMutation.mutate(data)}
          onClose={() => setShowForm(false)}
        />
      )}

      <CateringPlannerChat />
    </div>
  );
}

// Defined OUTSIDE Catering to prevent remount on every keystroke
function StaffTab({ staff }) {
  const queryClient = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: '', role: 'server', email: '', phone: '', hourly_rate: '' });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.StaffMember.create(data),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['staff-members'] }); setShowForm(false); toast.success('Staff added'); },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.StaffMember.delete(id),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['staff-members'] }); toast.success('Staff removed'); },
  });

  const ROLES = ['chef','sous_chef','line_cook','prep_cook','server','bartender','event_captain','dishwasher','other'];

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <p className="text-sm text-muted-foreground">{staff.length} active staff members</p>
        <Button size="sm" className="gap-2" onClick={() => setShowForm(true)}><Plus className="w-4 h-4" /> Add Staff</Button>
      </div>

      {showForm && (
        <div className="bg-card border border-border rounded-xl p-5 space-y-3">
          <p className="font-semibold">New Staff Member</p>
          <div className="grid grid-cols-2 gap-3">
            <Input placeholder="Full name *" value={form.name} onChange={e => { const v = e.target.value; setForm(f => ({ ...f, name: v })); }} />
            <select className="border border-input rounded-md px-3 py-2 text-sm bg-background" value={form.role} onChange={e => { const v = e.target.value; setForm(f => ({ ...f, role: v })); }}>
              {ROLES.map(r => <option key={r} value={r}>{r.replace(/_/g, ' ')}</option>)}
            </select>
            <Input placeholder="Email" value={form.email} onChange={e => { const v = e.target.value; setForm(f => ({ ...f, email: v })); }} />
            <Input placeholder="Phone" value={form.phone} onChange={e => { const v = e.target.value; setForm(f => ({ ...f, phone: v })); }} />
            <Input placeholder="Hourly rate ($)" type="number" value={form.hourly_rate} onChange={e => { const v = e.target.value; setForm(f => ({ ...f, hourly_rate: v })); }} />
          </div>
          <div className="flex gap-2">
            <Button size="sm" disabled={!form.name} onClick={() => createMutation.mutate({ ...form, hourly_rate: parseFloat(form.hourly_rate) || null, is_active: true })}>Save</Button>
            <Button size="sm" variant="outline" onClick={() => setShowForm(false)}>Cancel</Button>
          </div>
        </div>
      )}

      <div className="bg-card border border-border rounded-xl overflow-hidden">
        {staff.length === 0 ? (
          <p className="text-center py-10 text-muted-foreground">No staff added yet</p>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-secondary/30">
                <th className="text-left px-5 py-3 font-semibold text-muted-foreground">Name</th>
                <th className="text-left px-5 py-3 font-semibold text-muted-foreground">Role</th>
                <th className="text-left px-5 py-3 font-semibold text-muted-foreground hidden md:table-cell">Contact</th>
                <th className="text-left px-5 py-3 font-semibold text-muted-foreground hidden md:table-cell">Rate</th>
                <th className="px-5 py-3" />
              </tr>
            </thead>
            <tbody>
              {staff.map(s => (
                <tr key={s.id} className="border-b border-border last:border-0">
                  <td className="px-5 py-3 font-medium">{s.name}</td>
                  <td className="px-5 py-3 capitalize text-muted-foreground">{s.role?.replace(/_/g, ' ')}</td>
                  <td className="px-5 py-3 hidden md:table-cell text-muted-foreground">{s.email || s.phone || '—'}</td>
                  <td className="px-5 py-3 hidden md:table-cell">{s.hourly_rate ? `$${s.hourly_rate}/hr` : '—'}</td>
                  <td className="px-5 py-3 text-right">
                    <Button variant="ghost" size="sm" className="text-destructive h-7" onClick={() => deleteMutation.mutate(s.id)}>Remove</Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}