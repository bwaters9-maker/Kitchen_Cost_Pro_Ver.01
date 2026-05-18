import { useState, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { X, Trash2, Sparkles, Loader2, ChevronRight, RefreshCw } from 'lucide-react';
import { format } from 'date-fns';
import { base44 } from '@/api/base44Client';

const TYPE_OPTIONS = [
  { value: 'holiday', label: '🎉 Holiday' },
  { value: 'special_event', label: '⭐ Special Event' },
  { value: 'feature_idea', label: '💡 Feature Idea' },
  { value: 'deadline', label: '⏰ Deadline' },
  { value: 'other', label: '📌 Other' },
];

const COLOR_OPTIONS = [
  { value: 'red', label: '🔴 Red' },
  { value: 'orange', label: '🟠 Orange' },
  { value: 'green', label: '🟢 Green' },
  { value: 'blue', label: '🔵 Blue' },
  { value: 'purple', label: '🟣 Purple' },
  { value: 'gold', label: '🟡 Gold' },
];

function AiPlanner({ eventTitle, eventDate }) {
  const [aiData, setAiData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [followUp, setFollowUp] = useState('');
  const [followUpAnswer, setFollowUpAnswer] = useState(null);
  const [followUpLoading, setFollowUpLoading] = useState(false);

  const fetchAiPlan = async () => {
    setLoading(true);
    setAiData(null);
    try {
      const result = await base44.integrations.Core.InvokeLLM({
        prompt: `You are a culinary consultant for Bacchus Wine Bar, an upscale wine bar and restaurant.

The chef needs help planning for: "${eventTitle}" on ${format(eventDate, 'MMMM d, yyyy')}.

Please provide:
1. **Trend Predictions**: 3-5 current food/drink trends that are perfect for this occasion (be specific and trendy)
2. **Featured Dish Ideas**: 4-6 specific dish or cocktail ideas that would wow guests for this event
3. **Setup Checklist**: 6-8 action steps the chef should take in the weeks leading up to this event (with rough timing, e.g. "2 weeks before")
4. **Wine Pairing Suggestions**: 3 wine styles or specific varietals that complement this occasion
5. **Pro Tip**: One high-impact insider tip specific to this holiday/event

Be specific, creative, and practical. This is for a wine bar so wine integration is important.`,
        add_context_from_internet: true,
        response_json_schema: {
          type: 'object',
          properties: {
            trend_predictions: { type: 'array', items: { type: 'object', properties: { trend: { type: 'string' }, why: { type: 'string' } }, required: ['trend', 'why'] } },
            dish_ideas: { type: 'array', items: { type: 'object', properties: { name: { type: 'string' }, description: { type: 'string' } }, required: ['name', 'description'] } },
            setup_checklist: { type: 'array', items: { type: 'object', properties: { timing: { type: 'string' }, task: { type: 'string' } }, required: ['timing', 'task'] } },
            wine_pairings: { type: 'array', items: { type: 'object', properties: { style: { type: 'string' }, note: { type: 'string' } }, required: ['style', 'note'] } },
            pro_tip: { type: 'string' },
          },
        },
      });
      setAiData(result);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleFollowUp = async () => {
    if (!followUp.trim()) return;
    setFollowUpLoading(true);
    setFollowUpAnswer(null);
    try {
      const answer = await base44.integrations.Core.InvokeLLM({
        prompt: `You are a culinary consultant for Bacchus Wine Bar. The chef is planning for "${eventTitle}" on ${format(eventDate, 'MMMM d, yyyy')}.

They have a follow-up question: "${followUp}"

Give a concise, practical answer (2-4 sentences) focused on what a wine bar chef should do.`,
        add_context_from_internet: false,
      });
      setFollowUpAnswer(answer);
    } catch (err) {
      setFollowUpAnswer('Sorry, could not get an answer. Please try again.');
    } finally {
      setFollowUpLoading(false);
    }
  };

  useEffect(() => {
    fetchAiPlan();
  }, [eventTitle]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-full py-12 gap-3">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
        <p className="text-sm text-muted-foreground">Generating your AI plan for {eventTitle}...</p>
      </div>
    );
  }

  if (!aiData) return null;

  return (
    <div className="space-y-5 overflow-y-auto max-h-[65vh] pr-1">
      {/* Trend Predictions */}
      <div>
        <h4 className="text-xs font-bold uppercase tracking-widest text-primary mb-2">🔥 Trend Predictions</h4>
        <div className="space-y-2">
          {aiData.trend_predictions?.map((t, i) => (
            <div key={i} className="bg-primary/5 border border-primary/10 rounded-lg p-3">
              <p className="text-sm font-semibold text-foreground">{t.trend}</p>
              <p className="text-xs text-muted-foreground mt-0.5">{t.why}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Dish Ideas */}
      <div>
        <h4 className="text-xs font-bold uppercase tracking-widest text-accent mb-2">💡 Feature Dish & Drink Ideas</h4>
        <div className="grid grid-cols-1 gap-2">
          {aiData.dish_ideas?.map((d, i) => (
            <div key={i} className="flex gap-2 items-start">
              <ChevronRight className="w-3 h-3 text-accent mt-1 shrink-0" />
              <div>
                <p className="text-sm font-medium">{d.name}</p>
                <p className="text-xs text-muted-foreground">{d.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Wine Pairings */}
      <div>
        <h4 className="text-xs font-bold uppercase tracking-widest text-purple-600 mb-2">🍷 Wine Pairings</h4>
        <div className="space-y-1.5">
          {aiData.wine_pairings?.map((w, i) => (
            <div key={i} className="flex gap-2 items-start text-sm">
              <span className="font-medium shrink-0">{w.style}:</span>
              <span className="text-muted-foreground text-xs">{w.note}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Setup Checklist */}
      <div>
        <h4 className="text-xs font-bold uppercase tracking-widest text-orange-600 mb-2">📋 Prep Checklist</h4>
        <div className="space-y-2">
          {aiData.setup_checklist?.map((s, i) => (
            <div key={i} className="flex gap-3 items-start">
              <span className="text-[10px] font-semibold bg-orange-100 text-orange-700 rounded px-1.5 py-0.5 shrink-0 whitespace-nowrap">{s.timing}</span>
              <p className="text-xs text-foreground">{s.task}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Pro Tip */}
      {aiData.pro_tip && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
          <p className="text-xs font-bold text-yellow-800 mb-1">⭐ Pro Tip</p>
          <p className="text-xs text-yellow-900">{aiData.pro_tip}</p>
        </div>
      )}

      {/* Follow-up Q&A */}
      <div className="border-t border-border pt-4">
        <h4 className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-2">Ask a Follow-up</h4>
        <div className="flex gap-2">
          <Input
            value={followUp}
            onChange={e => setFollowUp(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleFollowUp()}
            placeholder="e.g. What appetizers work for large groups?"
            className="text-xs"
          />
          <Button size="sm" onClick={handleFollowUp} disabled={followUpLoading || !followUp.trim()}>
            {followUpLoading ? <Loader2 className="w-3 h-3 animate-spin" /> : 'Ask'}
          </Button>
        </div>
        {followUpAnswer && (
          <div className="mt-3 bg-secondary rounded-lg p-3 text-xs text-foreground leading-relaxed">
            {followUpAnswer}
          </div>
        )}
      </div>

      <Button variant="ghost" size="sm" className="w-full gap-2 text-muted-foreground" onClick={fetchAiPlan}>
        <RefreshCw className="w-3 h-3" /> Regenerate Ideas
      </Button>
    </div>
  );
}

export default function EventModal({ day, event, onSave, onDelete, onClose }) {
  const isHoliday = event?.is_holiday && !event?.id;
  const isEditing = !!event?.id;
  const eventTitle = event?.title || format(day, 'MMMM d');

  const [form, setForm] = useState({
    title: event?.title || '',
    type: event?.type || 'special_event',
    color: event?.color || 'blue',
    notes: event?.notes || '',
  });

  const handleSave = () => {
    if (!form.title.trim()) return;
    onSave(form);
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-card rounded-xl shadow-2xl w-full max-w-4xl max-h-[90vh] flex flex-col border border-border overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-border shrink-0">
          <div className="flex items-center gap-3">
            <Sparkles className="w-5 h-5 text-primary" />
            <div>
              <h3 className="font-semibold text-lg leading-tight">
                {isHoliday ? `Plan for ${event.title}` : isEditing ? 'Edit Event' : 'New Event'}
              </h3>
              <p className="text-sm text-muted-foreground">{format(day, 'MMMM d, yyyy')}</p>
            </div>
          </div>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground p-1">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body: two columns */}
        <div className="flex flex-1 overflow-hidden">
          {/* Left: Event Form */}
          <div className="w-80 shrink-0 border-r border-border p-6 overflow-y-auto space-y-4">
            <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Event Details</p>

            <div>
              <Label htmlFor="title" className="text-xs mb-1 block">Title</Label>
              <Input
                id="title"
                value={form.title}
                onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
                placeholder="e.g. Valentine's Day Prix Fixe"
              />
            </div>

            <div>
              <Label className="text-xs mb-1 block">Type</Label>
              <Select value={form.type} onValueChange={v => setForm(f => ({ ...f, type: v }))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {TYPE_OPTIONS.map(o => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label className="text-xs mb-1 block">Color</Label>
              <Select value={form.color} onValueChange={v => setForm(f => ({ ...f, color: v }))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {COLOR_OPTIONS.map(o => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="notes" className="text-xs mb-1 block">Your Notes / Ideas</Label>
              <Textarea
                id="notes"
                value={form.notes}
                onChange={e => setForm(f => ({ ...f, notes: e.target.value }))}
                placeholder="Jot down your own ideas here..."
                rows={6}
              />
            </div>

            <div className="flex flex-col gap-2 pt-2">
              <Button onClick={handleSave} disabled={!form.title.trim()}>
                {isEditing ? 'Save Changes' : 'Add to Calendar'}
              </Button>
              {isEditing && (
                <Button variant="outline" onClick={() => onDelete(event.id)} className="text-destructive hover:text-destructive gap-2">
                  <Trash2 className="w-4 h-4" /> Delete Event
                </Button>
              )}
              <Button variant="ghost" onClick={onClose}>Cancel</Button>
            </div>
          </div>

          {/* Right: AI Planner */}
          <div className="flex-1 p-6 overflow-y-auto bg-secondary/20">
            <div className="flex items-center gap-2 mb-4">
              <Sparkles className="w-4 h-4 text-primary" />
              <p className="text-xs font-bold uppercase tracking-widest text-primary">AI Event Planner</p>
            </div>
            <AiPlanner eventTitle={eventTitle} eventDate={day} />
          </div>
        </div>
      </div>
    </div>
  );
}