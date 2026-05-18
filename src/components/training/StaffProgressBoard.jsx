import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { ChevronDown, ChevronRight, CheckCircle2, Clock, AlertCircle, Circle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';

const STATUS_CONFIG = {
  passed:      { label: 'Passed',      icon: CheckCircle2, color: 'text-green-600',  bg: 'bg-green-50 border-green-200'  },
  completed:   { label: 'Pending',     icon: Clock,        color: 'text-amber-600',  bg: 'bg-amber-50 border-amber-200'  },
  in_progress: { label: 'In Progress', icon: AlertCircle,  color: 'text-blue-600',   bg: 'bg-blue-50 border-blue-200'    },
};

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
  other:          'bg-gray-100 text-gray-800',
};

export default function StaffProgressBoard({ staff, modules, completions }) {
  const [expandedStaff, setExpandedStaff] = useState(null);

  const getStaffCompletions = (staffId) =>
    completions.filter(c => c.staff_id === staffId);

  const getPassRate = (staffId) => {
    const sc = getStaffCompletions(staffId);
    if (sc.length === 0) return 0;
    return Math.round((sc.filter(c => c.status === 'passed').length / sc.length) * 100);
  };

  if (staff.length === 0) {
    return (
      <div className="text-center py-16 text-muted-foreground">
        <p>No active staff members found.</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {staff.map(member => {
        const sc = getStaffCompletions(member.id);
        const passed = sc.filter(c => c.status === 'passed').length;
        const passRate = getPassRate(member.id);
        const isExpanded = expandedStaff === member.id;

        return (
          <Card key={member.id} className="overflow-hidden">
            <button
              className="w-full text-left"
              onClick={() => setExpandedStaff(isExpanded ? null : member.id)}
            >
              <CardContent className="py-4 px-6">
                <div className="flex items-center gap-4">
                  {/* Avatar */}
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-sm shrink-0">
                    {member.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)}
                  </div>

                  {/* Name & role */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="font-semibold text-sm">{member.name}</p>
                      <Badge variant="outline" className="text-xs capitalize">
                        {member.role?.replace(/_/g, ' ')}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-3 mt-1.5">
                      <Progress value={passRate} className="h-1.5 flex-1 max-w-48" />
                      <span className="text-xs text-muted-foreground whitespace-nowrap">
                        {passed}/{sc.length} modules · {passRate}% verified
                      </span>
                    </div>
                  </div>

                  {/* Status pills */}
                  <div className="hidden sm:flex items-center gap-2 shrink-0">
                    {sc.filter(c => c.status === 'passed').length > 0 && (
                      <span className="text-xs bg-green-50 border border-green-200 text-green-700 px-2 py-1 rounded-full">
                        ✓ {sc.filter(c => c.status === 'passed').length} passed
                      </span>
                    )}
                    {sc.filter(c => c.status === 'completed').length > 0 && (
                      <span className="text-xs bg-amber-50 border border-amber-200 text-amber-700 px-2 py-1 rounded-full">
                        ⏳ {sc.filter(c => c.status === 'completed').length} pending
                      </span>
                    )}
                    {sc.filter(c => c.status === 'in_progress').length > 0 && (
                      <span className="text-xs bg-blue-50 border border-blue-200 text-blue-700 px-2 py-1 rounded-full">
                        ◷ {sc.filter(c => c.status === 'in_progress').length} in progress
                      </span>
                    )}
                    {sc.length === 0 && (
                      <span className="text-xs text-muted-foreground">No assignments</span>
                    )}
                  </div>

                  {isExpanded
                    ? <ChevronDown className="w-4 h-4 text-muted-foreground shrink-0" />
                    : <ChevronRight className="w-4 h-4 text-muted-foreground shrink-0" />
                  }
                </div>
              </CardContent>
            </button>

            {isExpanded && (
              <div className="border-t border-border bg-muted/30 px-6 py-4">
                {sc.length === 0 ? (
                  <p className="text-sm text-muted-foreground italic py-2">No training modules assigned.</p>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {sc.map(completion => {
                      const module = modules.find(m => m.id === completion.module_id);
                      const cfg = STATUS_CONFIG[completion.status] || STATUS_CONFIG.in_progress;
                      const Icon = cfg.icon;
                      return (
                        <div
                          key={completion.id}
                          className={cn('border rounded-lg p-3 bg-card text-sm', cfg.bg)}
                        >
                          <div className="flex items-start gap-2">
                            <Icon className={cn('w-4 h-4 mt-0.5 shrink-0', cfg.color)} />
                            <div className="flex-1 min-w-0">
                              <p className="font-medium leading-snug">{completion.module_title}</p>
                              {module && (
                                <Badge className={cn('text-[10px] mt-1', CATEGORY_COLORS[module.category] || 'bg-gray-100 text-gray-800')}>
                                  {module.category.replace(/_/g, ' ')}
                                </Badge>
                              )}
                              <div className="flex gap-3 mt-1.5 text-xs text-muted-foreground flex-wrap">
                                <span className={cn('font-medium', cfg.color)}>{cfg.label}</span>
                                {completion.completed_at && (
                                  <span>
                                    {format(new Date(completion.completed_at), 'MMM d, yyyy')}
                                  </span>
                                )}
                                {completion.time_spent_minutes && (
                                  <span>{completion.time_spent_minutes}m spent</span>
                                )}
                              </div>
                              {completion.notes && (
                                <p className="text-xs text-muted-foreground mt-1 italic">"{completion.notes}"</p>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </Card>
        );
      })}
    </div>
  );
}