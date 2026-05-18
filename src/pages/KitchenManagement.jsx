import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { format, addDays } from 'date-fns';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Plus, Edit2, Trash2, BookOpen } from 'lucide-react';
import { cn } from '@/lib/utils';

const today = format(new Date(), 'yyyy-MM-dd');

export default function KitchenManagement() {
  const [activeTab, setActiveTab] = useState('tasks');
  const [showCreateTask, setShowCreateTask] = useState(false);
  const [showCreateModule, setShowCreateModule] = useState(false);

  const { data: allTasks = [] } = useQuery({
    queryKey: ['all-tasks'],
    queryFn: () => base44.entities.KitchenTask.list('-task_date', 100),
  });

  const { data: allModules = [] } = useQuery({
    queryKey: ['all-modules'],
    queryFn: () => base44.entities.TrainingModule.list('-created_date', 50),
  });

  const { data: staff = [] } = useQuery({
    queryKey: ['staff'],
    queryFn: () => base44.entities.StaffMember.filter({ is_active: true }),
  });

  const todaysTasks = allTasks.filter(t => t.task_date === today);
  const upcomingTasks = allTasks.filter(t => t.task_date > today && t.task_date <= format(addDays(new Date(), 7), 'yyyy-MM-dd'));

  return (
    <div className="space-y-6 max-w-7xl">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold font-display mb-1">Kitchen Management</h1>
          <p className="text-muted-foreground">Task assignments & training modules</p>
        </div>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList>
          <TabsTrigger value="tasks">Task Assignments</TabsTrigger>
          <TabsTrigger value="modules">Training Modules</TabsTrigger>
        </TabsList>

        {/* Tasks Tab */}
        <TabsContent value="tasks" className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-lg font-semibold">Today's Task Assignments</h2>
            <Button onClick={() => setShowCreateTask(true)} className="gap-2">
              <Plus className="w-4 h-4" />
              New Task
            </Button>
          </div>

          {/* Today's Tasks */}
          <div className="space-y-3">
            {todaysTasks.length === 0 ? (
              <p className="text-muted-foreground italic">No tasks scheduled for today.</p>
            ) : (
              todaysTasks.map(task => (
                <TaskCard key={task.id} task={task} staff={staff} />
              ))
            )}
          </div>

          {/* Upcoming Tasks */}
          {upcomingTasks.length > 0 && (
            <div className="mt-6">
              <h3 className="text-md font-semibold mb-3">Upcoming (Next 7 Days)</h3>
              <div className="space-y-2">
                {upcomingTasks.slice(0, 5).map(task => (
                  <div key={task.id} className="p-3 border border-border rounded-lg text-sm">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium">{task.title}</p>
                        <p className="text-xs text-muted-foreground">
                          {format(new Date(task.task_date + 'T00:00:00'), 'MMM d')} · {task.assigned_to_name} · {task.station}
                        </p>
                      </div>
                      <Badge variant="outline">{task.priority}</Badge>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </TabsContent>

        {/* Modules Tab */}
        <TabsContent value="modules" className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-lg font-semibold">Training Modules</h2>
            <Button onClick={() => setShowCreateModule(true)} className="gap-2">
              <Plus className="w-4 h-4" />
              New Module
            </Button>
          </div>

          {/* Active Modules */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {allModules.filter(m => m.is_active).length === 0 ? (
              <p className="text-muted-foreground italic">No active training modules.</p>
            ) : (
              allModules.filter(m => m.is_active).map(module => (
                <ModuleCard key={module.id} module={module} />
              ))
            )}
          </div>
        </TabsContent>
      </Tabs>

      {/* Create Task Modal */}
      {showCreateTask && (
        <CreateTaskModal onClose={() => setShowCreateTask(false)} staff={staff} />
      )}

      {/* Create Module Modal */}
      {showCreateModule && (
        <CreateModuleModal onClose={() => setShowCreateModule(false)} />
      )}
    </div>
  );
}

function TaskCard({ task, staff }) {
  const priorityColors = {
    critical: 'bg-red-100 text-red-800',
    high: 'bg-orange-100 text-orange-800',
    medium: 'bg-blue-100 text-blue-800',
    low: 'bg-gray-100 text-gray-800',
  };

  const statusColors = {
    assigned: 'bg-blue-50 border-blue-200',
    in_progress: 'bg-amber-50 border-amber-200',
    completed: 'bg-green-50 border-green-200',
  };

  return (
    <Card className={cn('border-2', statusColors[task.status])}>
      <CardContent className="pt-6">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1">
            <h3 className="font-semibold mb-1">{task.title}</h3>
            <div className="flex flex-wrap gap-2 mb-3">
              <Badge variant="outline">{task.station}</Badge>
              <Badge className={priorityColors[task.priority]}>{task.priority}</Badge>
              <Badge variant="outline">{task.status.replace('_', ' ')}</Badge>
            </div>
            <p className="text-sm text-muted-foreground">{task.description}</p>
            <div className="mt-2 flex gap-4 text-sm text-muted-foreground">
              <span>Assigned: {task.assigned_to_name}</span>
              {task.time_estimate_minutes && <span>~{task.time_estimate_minutes}m</span>}
            </div>
          </div>
          <div className="flex gap-2 shrink-0">
            <Button size="icon" variant="ghost">
              <Edit2 className="w-4 h-4" />
            </Button>
            <Button size="icon" variant="ghost">
              <Trash2 className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function ModuleCard({ module }) {
  const categoryColors = {
    knife_skills: 'bg-amber-100 text-amber-800',
    mother_sauces: 'bg-orange-100 text-orange-800',
    braising: 'bg-red-100 text-red-800',
    plating: 'bg-purple-100 text-purple-800',
    mise_en_place: 'bg-blue-100 text-blue-800',
    stock_making: 'bg-yellow-100 text-yellow-800',
    pastry: 'bg-pink-100 text-pink-800',
    menu_specific: 'bg-green-100 text-green-800',
  };

  return (
    <Card className="hover:shadow-lg transition-shadow cursor-pointer">
      <CardHeader>
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <CardTitle className="text-base">{module.title}</CardTitle>
            <p className="text-xs text-muted-foreground mt-1">{module.description}</p>
          </div>
          <Edit2 className="w-4 h-4 text-muted-foreground shrink-0" />
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex flex-wrap gap-2">
          <Badge className={categoryColors[module.category] || 'bg-gray-100 text-gray-800'}>
            {module.category.replace(/_/g, ' ')}
          </Badge>
          <Badge variant="outline">{module.difficulty}</Badge>
          <Badge variant="outline">{module.duration_minutes}m</Badge>
        </div>
        {module.key_points?.length > 0 && (
          <div className="text-xs space-y-1">
            <p className="font-semibold">Key points:</p>
            <ul className="list-disc list-inside text-muted-foreground">
              {module.key_points.slice(0, 2).map((point, i) => (
                <li key={i} className="line-clamp-1">{point}</li>
              ))}
            </ul>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function CreateTaskModal({ onClose, staff }) {
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <Card className="w-full max-w-2xl">
        <CardHeader className="flex flex-row items-start justify-between">
          <CardTitle>Create New Task</CardTitle>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground">✕</button>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <label className="text-sm font-medium">Title</label>
            <Input placeholder="e.g., Prep brunoise mirepoix for stock" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium">Station</label>
              <Input placeholder="e.g., Sauté" />
            </div>
            <div>
              <label className="text-sm font-medium">Assigned To</label>
              <select className="w-full px-3 py-2 border border-border rounded-md text-sm">
                <option>Select staff member</option>
                {staff.map(s => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className="text-sm font-medium">Description</label>
            <textarea className="w-full px-3 py-2 border border-border rounded-md text-sm" rows="4" placeholder="Detailed instructions..." />
          </div>
          <div className="flex gap-2 justify-end">
            <Button variant="outline" onClick={onClose}>Cancel</Button>
            <Button>Create Task</Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function CreateModuleModal({ onClose }) {
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <CardHeader className="flex flex-row items-start justify-between">
          <CardTitle>Create Training Module</CardTitle>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground">✕</button>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <label className="text-sm font-medium">Title</label>
            <Input placeholder="e.g., Classical Béchamel: Consistency & Technique" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium">Category</label>
              <select className="w-full px-3 py-2 border border-border rounded-md text-sm">
                <option>knife_skills</option>
                <option>mother_sauces</option>
                <option>braising</option>
                <option>plating</option>
                <option>mise_en_place</option>
              </select>
            </div>
            <div>
              <label className="text-sm font-medium">Difficulty</label>
              <select className="w-full px-3 py-2 border border-border rounded-md text-sm">
                <option>beginner</option>
                <option>intermediate</option>
                <option>advanced</option>
              </select>
            </div>
          </div>
          <div>
            <label className="text-sm font-medium">Content</label>
            <textarea className="w-full px-3 py-2 border border-border rounded-md text-sm" rows="6" placeholder="Markdown-formatted content..." />
          </div>
          <div className="flex gap-2 justify-end">
            <Button variant="outline" onClick={onClose}>Cancel</Button>
            <Button>Create Module</Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}