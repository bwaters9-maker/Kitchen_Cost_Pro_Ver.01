import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { X } from 'lucide-react';

const EVENT_TYPES = ['wedding','corporate','birthday','holiday_party','funeral','cocktail_party','fundraiser','private_dinner','other'];
const SERVICE_STYLES = ['plated','buffet','family_style','cocktail_stations','food_trucks','mixed'];
const STATUSES = ['inquiry','proposal_sent','confirmed','in_progress','completed','cancelled'];

export default function CateringEventForm({ clients = [], event = null, onSave, onClose }) {
  const [form, setForm] = useState({
    name: event?.name || '',
    client_id: event?.client_id || '',
    client_name: event?.client_name || '',
    event_date: event?.event_date || '',
    start_time: event?.start_time || '',
    end_time: event?.end_time || '',
    guest_count: event?.guest_count || '',
    location: event?.location || '',
    event_type: event?.event_type || 'other',
    service_style: event?.service_style || 'plated',
    status: event?.status || 'inquiry',
    quote_total: event?.quote_total || '',
    deposit_amount: event?.deposit_amount || '',
    dietary_notes: event?.dietary_notes || '',
    notes: event?.notes || '',
    venue_notes: event?.venue_notes || '',
  });

  const handleClientChange = (clientId) => {
    const client = clients.find(c => c.id === clientId);
    setForm(f => ({ ...f, client_id: clientId, client_name: client?.name || '' }));
  };

  const handleSave = () => {
    if (!form.name || !form.event_date) return;
    onSave({
      ...form,
      guest_count: form.guest_count ? Number(form.guest_count) : null,
      quote_total: form.quote_total ? Number(form.quote_total) : null,
      deposit_amount: form.deposit_amount ? Number(form.deposit_amount) : null,
    });
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-card rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto border border-border">
        <div className="flex items-center justify-between px-6 py-4 border-b border-border sticky top-0 bg-card">
          <h3 className="font-semibold text-lg">{event ? 'Edit Event' : 'New Catering Event'}</h3>
          <button onClick={onClose}><X className="w-5 h-5 text-muted-foreground" /></button>
        </div>

        <div className="p-6 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <Label className="text-xs mb-1 block">Event Name *</Label>
              <Input placeholder="e.g. Johnson Wedding Reception" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
            </div>

            <div>
              <Label className="text-xs mb-1 block">Client</Label>
              <Select value={form.client_id} onValueChange={handleClientChange}>
                <SelectTrigger><SelectValue placeholder="Select client..." /></SelectTrigger>
                <SelectContent>
                  {clients.map(c => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label className="text-xs mb-1 block">Status</Label>
              <Select value={form.status} onValueChange={v => setForm(f => ({ ...f, status: v }))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {STATUSES.map(s => <SelectItem key={s} value={s}>{s.replace(/_/g, ' ')}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label className="text-xs mb-1 block">Event Date *</Label>
              <Input type="date" value={form.event_date} onChange={e => setForm(f => ({ ...f, event_date: e.target.value }))} />
            </div>

            <div>
              <Label className="text-xs mb-1 block">Guest Count</Label>
              <Input type="number" placeholder="150" value={form.guest_count} onChange={e => setForm(f => ({ ...f, guest_count: e.target.value }))} />
            </div>

            <div>
              <Label className="text-xs mb-1 block">Start Time</Label>
              <Input placeholder="6:00 PM" value={form.start_time} onChange={e => setForm(f => ({ ...f, start_time: e.target.value }))} />
            </div>

            <div>
              <Label className="text-xs mb-1 block">End Time</Label>
              <Input placeholder="10:00 PM" value={form.end_time} onChange={e => setForm(f => ({ ...f, end_time: e.target.value }))} />
            </div>

            <div>
              <Label className="text-xs mb-1 block">Event Type</Label>
              <Select value={form.event_type} onValueChange={v => setForm(f => ({ ...f, event_type: v }))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {EVENT_TYPES.map(t => <SelectItem key={t} value={t}>{t.replace(/_/g, ' ')}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label className="text-xs mb-1 block">Service Style</Label>
              <Select value={form.service_style} onValueChange={v => setForm(f => ({ ...f, service_style: v }))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {SERVICE_STYLES.map(s => <SelectItem key={s} value={s}>{s.replace(/_/g, ' ')}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>

            <div className="md:col-span-2">
              <Label className="text-xs mb-1 block">Location / Venue</Label>
              <Input placeholder="123 Main St, City, State" value={form.location} onChange={e => setForm(f => ({ ...f, location: e.target.value }))} />
            </div>

            <div>
              <Label className="text-xs mb-1 block">Quote Total ($)</Label>
              <Input type="number" placeholder="5000" value={form.quote_total} onChange={e => setForm(f => ({ ...f, quote_total: e.target.value }))} />
            </div>

            <div>
              <Label className="text-xs mb-1 block">Deposit Amount ($)</Label>
              <Input type="number" placeholder="1500" value={form.deposit_amount} onChange={e => setForm(f => ({ ...f, deposit_amount: e.target.value }))} />
            </div>

            <div className="md:col-span-2">
              <Label className="text-xs mb-1 block">Dietary Restrictions / Allergens</Label>
              <Textarea placeholder="e.g. 3 guests nut-free, 5 vegetarian, 1 celiac..." rows={2} value={form.dietary_notes} onChange={e => setForm(f => ({ ...f, dietary_notes: e.target.value }))} />
            </div>

            <div className="md:col-span-2">
              <Label className="text-xs mb-1 block">Venue Notes</Label>
              <Textarea placeholder="Kitchen access, parking, load-in time, equipment on site..." rows={2} value={form.venue_notes} onChange={e => setForm(f => ({ ...f, venue_notes: e.target.value }))} />
            </div>

            <div className="md:col-span-2">
              <Label className="text-xs mb-1 block">Internal Notes</Label>
              <Textarea placeholder="Internal notes visible only to your team..." rows={2} value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} />
            </div>
          </div>

          <div className="flex gap-2 pt-2">
            <Button onClick={handleSave} disabled={!form.name || !form.event_date} className="flex-1">
              {event ? 'Save Changes' : 'Create Event'}
            </Button>
            <Button variant="outline" onClick={onClose}>Cancel</Button>
          </div>
        </div>
      </div>
    </div>
  );
}