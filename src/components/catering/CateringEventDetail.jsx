import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ArrowLeft, Printer, Plus, Trash2, CheckCircle2, Circle, FileText, Users, Clock, DollarSign, Utensils, AlertTriangle } from 'lucide-react';
import { format, parseISO } from 'date-fns';
import { toast } from 'sonner';
import CateringEventForm from './CateringEventForm';

const STATUS_CONFIG = {
  inquiry:       { label: 'Inquiry',        color: 'bg-gray-100 text-gray-700' },
  proposal_sent: { label: 'Proposal Sent',  color: 'bg-blue-100 text-blue-700' },
  confirmed:     { label: 'Confirmed',      color: 'bg-green-100 text-green-700' },
  in_progress:   { label: 'In Progress',    color: 'bg-yellow-100 text-yellow-700' },
  completed:     { label: 'Completed',      color: 'bg-primary/10 text-primary' },
  cancelled:     { label: 'Cancelled',      color: 'bg-red-100 text-red-700' },
};

export default function CateringEventDetail({ event, clients, staff, onUpdate, onDelete, onClose }) {
  const queryClient = useQueryClient();
  const [showEdit, setShowEdit] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');
  const [newStaffEntry, setNewStaffEntry] = useState({ name: '', role: '', hours: '', hourly_rate: '' });
  const [newTimelineEntry, setNewTimelineEntry] = useState({ time: '', task: '' });
  const [newMenuItem, setNewMenuItem] = useState({ recipe_name: '', portions: '', course: '', station: '', unit_price: '' });

  const sc = STATUS_CONFIG[event.status] || STATUS_CONFIG.inquiry;

  const { data: recipes = [] } = useQuery({
    queryKey: ['recipes-active'],
    queryFn: () => base44.entities.Recipe.filter({ is_active: true }, 'name'),
  });

  // Invoice
  const { data: invoices = [] } = useQuery({
    queryKey: ['catering-invoices', event.id],
    queryFn: () => base44.entities.CateringInvoice.filter({ event_id: event.id }),
  });

  const createInvoiceMutation = useMutation({
    mutationFn: (data) => base44.entities.CateringInvoice.create(data),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['catering-invoices', event.id] }); toast.success('Invoice created'); },
  });

  const updateInvoiceMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.CateringInvoice.update(id, data),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['catering-invoices', event.id] }); toast.success('Invoice updated'); },
  });

  const handleAddStaff = () => {
    if (!newStaffEntry.name) return;
    const updated = [...(event.staff || []), {
      name: newStaffEntry.name,
      role: newStaffEntry.role,
      hours: parseFloat(newStaffEntry.hours) || 0,
      hourly_rate: parseFloat(newStaffEntry.hourly_rate) || 0,
    }];
    onUpdate({ staff: updated });
    setNewStaffEntry({ name: '', role: '', hours: '', hourly_rate: '' });
  };

  const handleRemoveStaff = (idx) => {
    const updated = (event.staff || []).filter((_, i) => i !== idx);
    onUpdate({ staff: updated });
  };

  const handleAddTimeline = () => {
    if (!newTimelineEntry.time || !newTimelineEntry.task) return;
    const updated = [...(event.timeline || []), newTimelineEntry].sort((a, b) => a.time.localeCompare(b.time));
    onUpdate({ timeline: updated });
    setNewTimelineEntry({ time: '', task: '' });
  };

  const handleRemoveTimeline = (idx) => {
    onUpdate({ timeline: (event.timeline || []).filter((_, i) => i !== idx) });
  };

  const handleAddMenuItem = () => {
    if (!newMenuItem.recipe_name || !newMenuItem.portions) return;
    const updated = [...(event.items || []), {
      recipe_name: newMenuItem.recipe_name,
      portions: parseInt(newMenuItem.portions),
      course: newMenuItem.course,
      station: newMenuItem.station,
      unit_price: parseFloat(newMenuItem.unit_price) || null,
    }];
    onUpdate({ items: updated });
    setNewMenuItem({ recipe_name: '', portions: '', course: '', station: '', unit_price: '' });
  };

  const handleRemoveMenuItem = (idx) => {
    onUpdate({ items: (event.items || []).filter((_, i) => i !== idx) });
  };

  const generateInvoice = () => {
    const subtotal = event.quote_total || 0;
    const tax = subtotal * 0.08;
    const total = subtotal + tax;
    createInvoiceMutation.mutate({
      event_id: event.id,
      client_id: event.client_id,
      invoice_number: `INV-${Date.now().toString().slice(-6)}`,
      issue_date: new Date().toISOString().split('T')[0],
      due_date: event.event_date,
      status: 'draft',
      line_items: (event.items || []).map(item => ({
        description: `${item.recipe_name}${item.course ? ` (${item.course})` : ''}`,
        quantity: item.portions || 1,
        unit_price: item.unit_price || 0,
        total: (item.portions || 1) * (item.unit_price || 0),
      })),
      subtotal,
      tax_rate: 8,
      tax_amount: tax,
      total_amount: total,
      amount_paid: event.deposit_paid ? (event.deposit_amount || 0) : 0,
      balance_remaining: total - (event.deposit_paid ? (event.deposit_amount || 0) : 0),
      notes: event.client_facing_notes || '',
    });
  };

  const totalLaborCost = (event.staff || []).reduce((s, m) => s + (m.hours || 0) * (m.hourly_rate || 0), 0);

  const TABS = ['overview', 'menu', 'staff', 'timeline', 'financials'];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-3">
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-2xl font-bold font-display">{event.name}</h1>
            <div className="flex items-center gap-2 mt-1 flex-wrap">
              <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${sc.color}`}>{sc.label}</span>
              <span className="text-sm text-muted-foreground">{format(parseISO(event.event_date), 'EEEE, MMMM d, yyyy')}</span>
              {event.start_time && <span className="text-sm text-muted-foreground">{event.start_time} – {event.end_time}</span>}
              {event.guest_count && <span className="text-sm text-muted-foreground">· {event.guest_count} guests</span>}
            </div>
          </div>
        </div>
        <div className="flex gap-2 shrink-0">
          <Button variant="outline" size="sm" onClick={() => setShowEdit(true)}>Edit</Button>
          <Button variant="outline" size="sm" onClick={generateInvoice}>
            <FileText className="w-4 h-4 mr-1.5" /> Generate Invoice
          </Button>
          <Button variant="ghost" size="sm" className="text-destructive" onClick={onDelete}>Delete</Button>
        </div>
      </div>

      {/* Status quick actions */}
      <div className="flex gap-2 flex-wrap">
        <span className="text-xs text-muted-foreground self-center">Quick update:</span>
        {Object.entries(STATUS_CONFIG).map(([key, cfg]) => (
          <button key={key} onClick={() => onUpdate({ status: key })}
            className={`text-xs px-3 py-1 rounded-full border transition-colors ${event.status === key ? `${cfg.color} border-transparent` : 'border-border text-muted-foreground hover:border-primary'}`}>
            {cfg.label}
          </button>
        ))}
      </div>

      {/* Deposit + contract badges */}
      <div className="flex gap-3 flex-wrap">
        <button
          onClick={() => onUpdate({ deposit_paid: !event.deposit_paid, deposit_paid_date: !event.deposit_paid ? new Date().toISOString().split('T')[0] : null })}
          className={`flex items-center gap-2 text-sm px-3 py-1.5 rounded-lg border transition-colors ${event.deposit_paid ? 'bg-green-50 border-green-200 text-green-700' : 'border-border text-muted-foreground hover:border-primary'}`}
        >
          {event.deposit_paid ? <CheckCircle2 className="w-4 h-4" /> : <Circle className="w-4 h-4" />}
          Deposit {event.deposit_paid ? 'Received' : 'Pending'} {event.deposit_amount ? `($${event.deposit_amount.toLocaleString()})` : ''}
        </button>
        <button
          onClick={() => onUpdate({ contract_signed: !event.contract_signed, contract_signed_date: !event.contract_signed ? new Date().toISOString().split('T')[0] : null })}
          className={`flex items-center gap-2 text-sm px-3 py-1.5 rounded-lg border transition-colors ${event.contract_signed ? 'bg-green-50 border-green-200 text-green-700' : 'border-border text-muted-foreground hover:border-primary'}`}
        >
          {event.contract_signed ? <CheckCircle2 className="w-4 h-4" /> : <Circle className="w-4 h-4" />}
          Contract {event.contract_signed ? 'Signed' : 'Not Signed'}
        </button>
        <button
          onClick={() => onUpdate({ balance_paid: !event.balance_paid, balance_paid_date: !event.balance_paid ? new Date().toISOString().split('T')[0] : null })}
          className={`flex items-center gap-2 text-sm px-3 py-1.5 rounded-lg border transition-colors ${event.balance_paid ? 'bg-green-50 border-green-200 text-green-700' : 'border-border text-muted-foreground hover:border-primary'}`}
        >
          {event.balance_paid ? <CheckCircle2 className="w-4 h-4" /> : <Circle className="w-4 h-4" />}
          Balance {event.balance_paid ? 'Paid' : 'Due'}
        </button>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-secondary rounded-lg p-1 w-fit">
        {TABS.map(t => (
          <button key={t} onClick={() => setActiveTab(t)}
            className={`px-3 py-1.5 rounded-md text-sm font-medium capitalize transition-colors ${activeTab === t ? 'bg-card shadow-sm text-foreground' : 'text-muted-foreground hover:text-foreground'}`}>
            {t}
          </button>
        ))}
      </div>

      {/* Overview tab */}
      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-card border border-border rounded-xl p-5 space-y-3">
            <h3 className="font-semibold flex items-center gap-2"><Utensils className="w-4 h-4" /> Event Details</h3>
            {event.client_name && <InfoRow label="Client" value={event.client_name} />}
            {event.location && <InfoRow label="Location" value={event.location} />}
            {event.event_type && <InfoRow label="Type" value={event.event_type.replace(/_/g, ' ')} />}
            {event.service_style && <InfoRow label="Service" value={event.service_style.replace(/_/g, ' ')} />}
            {event.venue_notes && <InfoRow label="Venue Notes" value={event.venue_notes} />}
          </div>
          <div className="bg-card border border-border rounded-xl p-5 space-y-3">
            <h3 className="font-semibold flex items-center gap-2"><DollarSign className="w-4 h-4" /> Financial Summary</h3>
            {event.quote_total && <InfoRow label="Quote Total" value={`$${event.quote_total.toLocaleString()}`} />}
            {event.deposit_amount && <InfoRow label="Deposit" value={`$${event.deposit_amount.toLocaleString()}`} />}
            <InfoRow label="Labor Cost" value={`$${totalLaborCost.toFixed(0)}`} />
            {event.notes && <InfoRow label="Notes" value={event.notes} />}
          </div>
          {event.dietary_notes && (
            <div className="bg-orange-50 border border-orange-200 rounded-xl p-4 md:col-span-2">
              <p className="text-xs font-bold text-orange-700 uppercase tracking-widest mb-1 flex items-center gap-1"><AlertTriangle className="w-3 h-3" /> Dietary & Allergen Notes</p>
              <p className="text-sm text-orange-900">{event.dietary_notes}</p>
            </div>
          )}
          {invoices.length > 0 && (
            <div className="bg-card border border-border rounded-xl p-5 md:col-span-2">
              <h3 className="font-semibold mb-3">Invoices</h3>
              {invoices.map(inv => (
                <div key={inv.id} className="flex items-center justify-between py-2 border-b border-border last:border-0">
                  <div>
                    <p className="font-medium text-sm">{inv.invoice_number}</p>
                    <p className="text-xs text-muted-foreground">Issued {inv.issue_date} · Due {inv.due_date}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-semibold">${inv.total_amount?.toLocaleString()}</span>
                    <Select value={inv.status} onValueChange={v => updateInvoiceMutation.mutate({ id: inv.id, data: { status: v } })}>
                      <SelectTrigger className="w-28 h-7 text-xs"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {['draft','sent','partial','paid','overdue','cancelled'].map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Menu tab */}
      {activeTab === 'menu' && (
        <div className="space-y-4">
          <div className="bg-card border border-border rounded-xl overflow-hidden">
            <div className="px-5 py-3 border-b border-border bg-secondary/20 flex items-center justify-between">
              <h3 className="font-semibold">Menu Items</h3>
            </div>
            {(event.items || []).length === 0 ? (
              <p className="text-center py-8 text-muted-foreground text-sm">No menu items added yet</p>
            ) : (
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left px-5 py-2 text-muted-foreground font-medium">Recipe</th>
                    <th className="text-left px-5 py-2 text-muted-foreground font-medium">Course</th>
                    <th className="text-left px-5 py-2 text-muted-foreground font-medium">Station</th>
                    <th className="text-right px-5 py-2 text-muted-foreground font-medium">Portions</th>
                    <th className="text-right px-5 py-2 text-muted-foreground font-medium">Unit $</th>
                    <th className="px-5 py-2" />
                  </tr>
                </thead>
                <tbody>
                  {(event.items || []).map((item, i) => (
                    <tr key={i} className="border-t border-border">
                      <td className="px-5 py-2.5 font-medium">{item.recipe_name}</td>
                      <td className="px-5 py-2.5 text-muted-foreground capitalize">{item.course || '—'}</td>
                      <td className="px-5 py-2.5 text-muted-foreground capitalize">{item.station || '—'}</td>
                      <td className="px-5 py-2.5 text-right">{item.portions}</td>
                      <td className="px-5 py-2.5 text-right">{item.unit_price ? `$${item.unit_price}` : '—'}</td>
                      <td className="px-5 py-2.5 text-right">
                        <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive" onClick={() => handleRemoveMenuItem(i)}>
                          <Trash2 className="w-3.5 h-3.5" />
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          {/* Add menu item */}
          <div className="bg-card border border-border rounded-xl p-4 space-y-3">
            <p className="font-semibold text-sm">Add Menu Item</p>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              <Select value={newMenuItem.recipe_name} onValueChange={v => setNewMenuItem(f => ({ ...f, recipe_name: v }))}>
                <SelectTrigger><SelectValue placeholder="Choose recipe..." /></SelectTrigger>
                <SelectContent>
                  {recipes.map(r => <SelectItem key={r.id} value={r.name}>{r.name}</SelectItem>)}
                </SelectContent>
              </Select>
              <Input placeholder="Portions" type="number" value={newMenuItem.portions} onChange={e => setNewMenuItem(f => ({ ...f, portions: e.target.value }))} />
              <Input placeholder="Course (appetizer, entrée...)" value={newMenuItem.course} onChange={e => setNewMenuItem(f => ({ ...f, course: e.target.value }))} />
              <Input placeholder="Station" value={newMenuItem.station} onChange={e => setNewMenuItem(f => ({ ...f, station: e.target.value }))} />
              <Input placeholder="Unit price ($)" type="number" value={newMenuItem.unit_price} onChange={e => setNewMenuItem(f => ({ ...f, unit_price: e.target.value }))} />
              <Button onClick={handleAddMenuItem} disabled={!newMenuItem.recipe_name || !newMenuItem.portions}>
                <Plus className="w-4 h-4 mr-1.5" /> Add
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Staff tab */}
      {activeTab === 'staff' && (
        <div className="space-y-4">
          <div className="bg-card border border-border rounded-xl overflow-hidden">
            {(event.staff || []).length === 0 ? (
              <p className="text-center py-8 text-muted-foreground text-sm">No staff assigned yet</p>
            ) : (
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border bg-secondary/20">
                    <th className="text-left px-5 py-2 text-muted-foreground font-medium">Name</th>
                    <th className="text-left px-5 py-2 text-muted-foreground font-medium">Role</th>
                    <th className="text-right px-5 py-2 text-muted-foreground font-medium">Hours</th>
                    <th className="text-right px-5 py-2 text-muted-foreground font-medium">Rate</th>
                    <th className="text-right px-5 py-2 text-muted-foreground font-medium">Total</th>
                    <th className="px-5 py-2" />
                  </tr>
                </thead>
                <tbody>
                  {(event.staff || []).map((m, i) => (
                    <tr key={i} className="border-t border-border">
                      <td className="px-5 py-2.5 font-medium">{m.name}</td>
                      <td className="px-5 py-2.5 capitalize text-muted-foreground">{m.role || '—'}</td>
                      <td className="px-5 py-2.5 text-right">{m.hours || 0}</td>
                      <td className="px-5 py-2.5 text-right">${m.hourly_rate || 0}/hr</td>
                      <td className="px-5 py-2.5 text-right font-semibold">${((m.hours || 0) * (m.hourly_rate || 0)).toFixed(0)}</td>
                      <td className="px-5 py-2.5 text-right">
                        <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive" onClick={() => handleRemoveStaff(i)}>
                          <Trash2 className="w-3.5 h-3.5" />
                        </Button>
                      </td>
                    </tr>
                  ))}
                  <tr className="border-t border-border bg-secondary/10">
                    <td colSpan={4} className="px-5 py-2 text-right font-semibold text-sm">Total Labor Cost</td>
                    <td className="px-5 py-2 text-right font-bold">${totalLaborCost.toFixed(0)}</td>
                    <td />
                  </tr>
                </tbody>
              </table>
            )}
          </div>

          {/* Add staff */}
          <div className="bg-card border border-border rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <p className="font-semibold text-sm">Assign Staff</p>
              {staff.length === 0 && (
                <p className="text-xs text-muted-foreground">Go to the <strong>Staff</strong> tab in Catering to add staff members first</p>
              )}
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {staff.length > 0 ? (
                <Select value={newStaffEntry.name} onValueChange={v => {
                  const s = staff.find(m => m.name === v);
                  setNewStaffEntry(f => ({ ...f, name: v, role: s?.role?.replace(/_/g, ' ') || '', hourly_rate: s?.hourly_rate?.toString() || '' }));
                }}>
                  <SelectTrigger><SelectValue placeholder="Pick from roster..." /></SelectTrigger>
                  <SelectContent>
                    {staff.map(s => <SelectItem key={s.id} value={s.name}>{s.name} ({s.role?.replace(/_/g, ' ')})</SelectItem>)}
                  </SelectContent>
                </Select>
              ) : (
                <Input placeholder="Staff name" value={newStaffEntry.name} onChange={e => setNewStaffEntry(f => ({ ...f, name: e.target.value }))} />
              )}
              <Input placeholder="Role" value={newStaffEntry.role} onChange={e => setNewStaffEntry(f => ({ ...f, role: e.target.value }))} />
              <Input placeholder="Hours" type="number" value={newStaffEntry.hours} onChange={e => setNewStaffEntry(f => ({ ...f, hours: e.target.value }))} />
              <Input placeholder="$/hr" type="number" value={newStaffEntry.hourly_rate} onChange={e => setNewStaffEntry(f => ({ ...f, hourly_rate: e.target.value }))} />
            </div>
            <Button size="sm" onClick={handleAddStaff} disabled={!newStaffEntry.name}><Plus className="w-4 h-4 mr-1.5" /> Assign</Button>
          </div>
        </div>
      )}

      {/* Timeline tab */}
      {activeTab === 'timeline' && (
        <div className="space-y-4">
          <div className="bg-card border border-border rounded-xl overflow-hidden">
            <div className="px-5 py-3 border-b border-border bg-secondary/20">
              <h3 className="font-semibold">Day-of Timeline</h3>
            </div>
            {(event.timeline || []).length === 0 ? (
              <p className="text-center py-8 text-muted-foreground text-sm">No timeline entries yet</p>
            ) : (
              <div className="divide-y divide-border">
                {(event.timeline || []).map((entry, i) => (
                  <div key={i} className="flex items-center gap-4 px-5 py-3">
                    <span className="text-sm font-semibold text-primary w-20 shrink-0">{entry.time}</span>
                    <span className="text-sm flex-1">{entry.task}</span>
                    <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive shrink-0" onClick={() => handleRemoveTimeline(i)}>
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-card border border-border rounded-xl p-4 flex gap-3">
            <Input placeholder="Time (e.g. 4:00 PM)" value={newTimelineEntry.time} onChange={e => setNewTimelineEntry(f => ({ ...f, time: e.target.value }))} className="w-40 shrink-0" />
            <Input placeholder="Task or milestone" value={newTimelineEntry.task} onChange={e => setNewTimelineEntry(f => ({ ...f, task: e.target.value }))} />
            <Button onClick={handleAddTimeline} disabled={!newTimelineEntry.time || !newTimelineEntry.task}><Plus className="w-4 h-4 mr-1.5" /> Add</Button>
          </div>
        </div>
      )}

      {/* Financials tab */}
      {activeTab === 'financials' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-card border border-border rounded-xl p-5 space-y-4">
            <h3 className="font-semibold">Cost Breakdown</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between"><span className="text-muted-foreground">Food Cost</span><span>${(event.food_cost_total || 0).toLocaleString()}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Labor Cost</span><span>${totalLaborCost.toFixed(0)}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Rental / Equipment</span><span>${(event.rental_cost || 0).toLocaleString()}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Other Costs</span><span>${(event.other_costs || 0).toLocaleString()}</span></div>
              <div className="flex justify-between font-semibold border-t border-border pt-2">
                <span>Total Costs</span>
                <span>${((event.food_cost_total || 0) + totalLaborCost + (event.rental_cost || 0) + (event.other_costs || 0)).toFixed(0)}</span>
              </div>
            </div>
            <div className="space-y-2 pt-2">
              {[
                { label: 'Food Cost', field: 'food_cost_total' },
                { label: 'Rental Cost', field: 'rental_cost' },
                { label: 'Other Costs', field: 'other_costs' },
              ].map(({ label, field }) => (
                <div key={field} className="flex gap-2 items-center">
                  <Label className="text-xs w-24 shrink-0">{label}</Label>
                  <Input
                    type="number"
                    defaultValue={event[field] || ''}
                    className="h-7 text-xs"
                    onBlur={e => onUpdate({ [field]: parseFloat(e.target.value) || 0 })}
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="bg-card border border-border rounded-xl p-5 space-y-4">
            <h3 className="font-semibold">Revenue & Payment</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between"><span className="text-muted-foreground">Quote Total</span><span className="font-semibold">${(event.quote_total || 0).toLocaleString()}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Deposit</span><span className={event.deposit_paid ? 'text-green-600' : 'text-orange-500'}>{event.deposit_paid ? '✓' : '○'} ${(event.deposit_amount || 0).toLocaleString()}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Balance Due</span><span className={event.balance_paid ? 'text-green-600' : 'text-foreground'}>{event.balance_paid ? '✓ Paid' : `$${((event.quote_total || 0) - (event.deposit_paid ? event.deposit_amount || 0 : 0)).toLocaleString()}`}</span></div>
              <div className="flex justify-between font-semibold text-green-700 border-t border-border pt-2">
                <span>Gross Profit</span>
                <span>${((event.quote_total || 0) - (event.food_cost_total || 0) - totalLaborCost - (event.rental_cost || 0) - (event.other_costs || 0)).toFixed(0)}</span>
              </div>
            </div>

            <div className="space-y-2 pt-2">
              {[
                { label: 'Quote Total', field: 'quote_total' },
                { label: 'Deposit Amt', field: 'deposit_amount' },
              ].map(({ label, field }) => (
                <div key={field} className="flex gap-2 items-center">
                  <Label className="text-xs w-24 shrink-0">{label}</Label>
                  <Input
                    type="number"
                    defaultValue={event[field] || ''}
                    className="h-7 text-xs"
                    onBlur={e => onUpdate({ [field]: parseFloat(e.target.value) || 0 })}
                  />
                </div>
              ))}
            </div>

            {invoices.length === 0 && (
              <Button variant="outline" size="sm" className="w-full gap-2" onClick={generateInvoice}>
                <FileText className="w-4 h-4" /> Generate Invoice
              </Button>
            )}
          </div>
        </div>
      )}

      {showEdit && (
        <CateringEventForm
          event={event}
          clients={clients}
          onSave={(data) => { onUpdate(data); setShowEdit(false); }}
          onClose={() => setShowEdit(false)}
        />
      )}
    </div>
  );
}

function InfoRow({ label, value }) {
  return (
    <div className="flex gap-2 text-sm">
      <span className="text-muted-foreground w-28 shrink-0">{label}</span>
      <span className="text-foreground capitalize">{value}</span>
    </div>
  );
}