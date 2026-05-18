import { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { CheckCircle2, XCircle, ChevronDown, ChevronUp } from 'lucide-react';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';

const CATEGORY_COLORS = {
  knife_skills:   'bg-amber-100 text-amber-800',
  mother_sauces:  'bg-orange-100 text-orange-800',
  braising:       'bg-red-100 text-red-800',
  plating:        'bg-purple-100 text-purple-800',
  mise_en_place:  'bg-blue-100 text-blue-800',
  stock_making:   'bg-yellow-100 text-yellow-800',
  pastry:         'bg-pink-100 text-pink-800',
  menu_specific:  'bg-green-100 text-green-800',
  safety:         'bg-gray-100 text-gray-800',
};

function VerificationCard({ completion, module, onVerify }) {
  const [expanded, setExpanded] = useState(false);
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(null);

  const handleAction = async (status) => {
    setLoading(status);
    await onVerify(completion.id, status, notes);
    setLoading(null);
  };

  return (
    <Card className="border-2 border-amber-200 bg-amber-50/40">
      <CardContent className="py-4 px-5">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap mb-1">
              <p className="font-semibold text-sm">{completion.staff_name}</p>
              <span className="text-muted-foreground text-xs">completed</span>
              <p className="font-medium text-sm text-primary">{completion.module_title}</p>
            </div>
            <div className="flex flex-wrap gap-2 items-center">
              {module && (
                <Badge className={cn('text-[10px]', CATEGORY_COLORS[module.category] || 'bg-gray-100 text-gray-800')}>
                  {module.category.replace(/_/g, ' ')}
                </Badge>
              )}
              {module && <Badge variant="outline" className="text-[10px]">{module.difficulty}</Badge>}
              {completion.completed_at && (
                <span className="text-xs text-muted-foreground">
                  {format(new Date(completion.completed_at), 'MMM d, yyyy')}
                </span>
              )}
              {completion.time_spent_minutes && (
                <span className="text-xs text-muted-foreground">{completion.time_spent_minutes}m spent</span>
              )}
            </div>
            {module?.key_points?.length > 0 && (
              <div className="mt-2">
                <button
                  onClick={() => setExpanded(e => !e)}
                  className="flex items-center gap-1 text-xs text-primary hover:underline"
                >
                  {expanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                  {expanded ? 'Hide' : 'View'} module criteria
                </button>
                {expanded && (
                  <ul className="mt-2 list-disc list-inside text-xs text-muted-foreground space-y-0.5 bg-white/60 rounded-lg p-3 border border-border">
                    {module.key_points.map((pt, i) => <li key={i}>{pt}</li>)}
                  </ul>
                )}
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="flex flex-col gap-2 shrink-0 min-w-[200px]">
            <Textarea
              value={notes}
              onChange={e => setNotes(e.target.value)}
              placeholder="Verification notes (optional)…"
              rows={2}
              className="text-xs bg-white"
            />
            <div className="flex gap-2">
              <Button
                size="sm"
                className="flex-1 bg-green-600 hover:bg-green-700 text-white gap-1.5"
                onClick={() => handleAction('passed')}
                disabled={!!loading}
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                {loading === 'passed' ? 'Saving…' : 'Verify & Pass'}
              </Button>
              <Button
                size="sm"
                variant="outline"
                className="flex-1 border-red-300 text-red-600 hover:bg-red-50 gap-1.5"
                onClick={() => handleAction('in_progress')}
                disabled={!!loading}
              >
                <XCircle className="w-3.5 h-3.5" />
                {loading === 'in_progress' ? 'Saving…' : 'Needs Redo'}
              </Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export default function ManagerVerificationPanel({ completions, modules, onVerify }) {
  if (completions.length === 0) {
    return (
      <div className="text-center py-16 text-muted-foreground">
        <CheckCircle2 className="w-12 h-12 mx-auto mb-3 opacity-20" />
        <p className="font-medium">All clear — nothing pending verification.</p>
        <p className="text-sm mt-1">Staff completions will appear here for your sign-off.</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <p className="text-sm text-muted-foreground">
        Review each staff member's completed module against the required standards before verifying skill acquisition.
      </p>
      {completions.map(completion => {
        const module = modules.find(m => m.id === completion.module_id);
        return (
          <VerificationCard
            key={completion.id}
            completion={completion}
            module={module}
            onVerify={onVerify}
          />
        );
      })}
    </div>
  );
}