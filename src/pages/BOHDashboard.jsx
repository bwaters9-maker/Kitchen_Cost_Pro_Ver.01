import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { format } from 'date-fns';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { CheckCircle2, Clock, AlertCircle, Book } from 'lucide-react';
import { cn } from '@/lib/utils';

const today = format(new Date(), 'yyyy-MM-dd');

export default function BOHDashboard() {
  const [currentStaffId, setCurrentStaffId] = useState(null);
  const [selectedTask, setSelectedTask] = useState(null);
  const [selectedModule, setSelectedModule] = useState(null);

  // Get current user to determine staff ID
  useEffect(() => {
    async function getUser() {
      const user = await base44.auth.me();
      // In a real scenario, you'd look up the staff member by email
      // For now, this is a placeholder
    }
    getUser();
  }, []);

  const { data: todaysTasks = [] } = useQuery({
    queryKey: ['tasks-today'],
    queryFn: () => base44.entities.KitchenTask.filter({ task_date: today }),
    enabled: !!currentStaffId,
  });

  const { data: activeModules = [] } = useQuery({
    queryKey: ['training-modules-active'],
    queryFn: () => base44.entities.TrainingModule.filter({ is_active: true }),
  });

  const { data: completions = [] } = useQuery({
    queryKey: ['module-completions'],
    queryFn: () => base44.entities.ModuleCompletion.filter({ staff_id: currentStaffId }),
    enabled: !!currentStaffId,
  });

  const assignedTasks = todaysTasks.filter(t => t.assigned_to_staff_id === currentStaffId);
  const completedTasks = assignedTasks.filter(t => t.status === 'completed');

  const priorityColors = {
    critical: 'bg-red-100 text-red-800 border-red-300',
    high: 'bg-orange-100 text-orange-800 border-orange-300',
    medium: 'bg-blue-100 text-blue-800 border-blue-300',
    low: 'bg-gray-100 text-gray-800 border-gray-300',
  };

  const statusIcons = {
    assigned: <AlertCircle className="w-4 h-4 text-blue-600" />,
    in_progress: <Clock className="w-4 h-4 text-amber-600 animate-spin" />,
    completed: <CheckCircle2 className="w-4 h-4 text-green-600" />,
  };

  return (
    <div className="space-y-6 max-w-6xl">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold font-display mb-1">Kitchen Station</h1>
        <p className="text-muted-foreground">Your daily tasks and training modules</p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Assigned Today</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{assignedTasks.length}</div>
            <p className="text-xs text-muted-foreground mt-1">tasks to complete</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Completed</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-green-600">{completedTasks.length}</div>
            <p className="text-xs text-muted-foreground mt-1">of {assignedTasks.length}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Training Modules</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{activeModules.length}</div>
            <p className="text-xs text-muted-foreground mt-1">available</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-3 gap-6">
        {/* Tasks */}
        <div className="col-span-2 space-y-4">
          <div>
            <h2 className="text-xl font-semibold mb-3 flex items-center gap-2">
              <Clock className="w-5 h-5 text-primary" />
              Today's Tasks
            </h2>
            <div className="space-y-2">
              {assignedTasks.length === 0 ? (
                <p className="text-muted-foreground italic">No tasks assigned today.</p>
              ) : (
                assignedTasks.map(task => (
                  <div
                    key={task.id}
                    onClick={() => setSelectedTask(task)}
                    className="p-4 border border-border rounded-lg hover:shadow-md cursor-pointer transition-all"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          {statusIcons[task.status]}
                          <p className="font-semibold text-sm">{task.title}</p>
                        </div>
                        <p className="text-xs text-muted-foreground">{task.station}</p>
                        {task.related_recipe_name && (
                          <p className="text-xs text-muted-foreground mt-1">Recipe: {task.related_recipe_name}</p>
                        )}
                        {task.quality_standards?.length > 0 && (
                          <div className="text-xs mt-2 space-y-0.5">
                            <p className="font-medium text-foreground">Standards:</p>
                            <ul className="list-disc list-inside text-muted-foreground">
                              {task.quality_standards.slice(0, 2).map((std, i) => (
                                <li key={i}>{std}</li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                      <div className="flex flex-col gap-2 shrink-0">
                        <Badge className={priorityColors[task.priority]}>
                          {task.priority}
                        </Badge>
                        {task.time_estimate_minutes && (
                          <span className="text-xs text-muted-foreground text-right">
                            ~{task.time_estimate_minutes}m
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Training Modules */}
        <div className="space-y-4">
          <h2 className="text-xl font-semibold mb-3 flex items-center gap-2">
            <Book className="w-5 h-5 text-accent" />
            Training
          </h2>
          <div className="space-y-2">
            {activeModules.length === 0 ? (
              <p className="text-muted-foreground italic text-sm">No active modules.</p>
            ) : (
              activeModules.slice(0, 5).map(module => {
                const isCompleted = completions.some(c => c.module_id === module.id && c.status === 'completed');
                return (
                  <div
                    key={module.id}
                    onClick={() => setSelectedModule(module)}
                    className={cn(
                      'p-3 border rounded-lg cursor-pointer transition-all hover:shadow-md',
                      isCompleted ? 'bg-green-50 border-green-200' : 'bg-card border-border'
                    )}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-sm line-clamp-2">{module.title}</p>
                        <p className="text-xs text-muted-foreground mt-0.5">
                          {module.duration_minutes} min · {module.difficulty}
                        </p>
                      </div>
                      {isCompleted && <CheckCircle2 className="w-4 h-4 text-green-600 shrink-0" />}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>

      {/* Task Detail Modal */}
      {selectedTask && (
        <TaskDetailModal task={selectedTask} onClose={() => setSelectedTask(null)} />
      )}

      {/* Module Detail Modal */}
      {selectedModule && (
        <ModuleDetailModal module={selectedModule} onClose={() => setSelectedModule(null)} />
      )}
    </div>
  );
}

function TaskDetailModal({ task, onClose }) {
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <CardHeader className="flex flex-row items-start justify-between">
          <div>
            <CardTitle>{task.title}</CardTitle>
            <p className="text-sm text-muted-foreground mt-1">{task.station}</p>
          </div>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground">✕</button>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <p className="font-semibold mb-1">Instructions</p>
            <p className="text-sm text-foreground whitespace-pre-line">{task.description}</p>
          </div>
          {task.quality_standards?.length > 0 && (
            <div>
              <p className="font-semibold mb-2">Quality Standards</p>
              <ul className="space-y-1">
                {task.quality_standards.map((std, i) => (
                  <li key={i} className="text-sm flex gap-2">
                    <span className="text-primary">•</span>
                    <span>{std}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
          {task.required_tools?.length > 0 && (
            <div>
              <p className="font-semibold mb-2">Required Tools</p>
              <div className="flex flex-wrap gap-2">
                {task.required_tools.map((tool, i) => (
                  <Badge key={i} variant="outline">{tool}</Badge>
                ))}
              </div>
            </div>
          )}
          <div className="flex gap-2">
            <Button onClick={onClose} variant="outline">Close</Button>
            <Button>Mark as In Progress</Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function ModuleDetailModal({ module, onClose }) {
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <CardHeader className="flex flex-row items-start justify-between">
          <div>
            <CardTitle>{module.title}</CardTitle>
            <div className="flex gap-2 mt-2">
              <Badge variant="outline">{module.category.replace(/_/g, ' ')}</Badge>
              <Badge variant="outline">{module.difficulty}</Badge>
            </div>
          </div>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground">✕</button>
        </CardHeader>
        <CardContent className="space-y-4">
          {module.image_url && (
            <img src={module.image_url} alt={module.title} className="w-full h-48 object-cover rounded-lg" />
          )}
          <div>
            <p className="text-sm text-foreground whitespace-pre-line">{module.content}</p>
          </div>
          {module.key_points?.length > 0 && (
            <div>
              <p className="font-semibold mb-2">Key Takeaways</p>
              <ul className="space-y-1">
                {module.key_points.map((point, i) => (
                  <li key={i} className="text-sm flex gap-2">
                    <span className="text-accent">✓</span>
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
          <div className="flex gap-2">
            <Button onClick={onClose} variant="outline">Close</Button>
            <Button>Mark as Complete</Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}