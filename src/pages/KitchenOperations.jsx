import { useState, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { format } from 'date-fns';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Plus, RefreshCw, CalendarDays, ChefHat } from 'lucide-react';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import KanbanCard from '@/components/kitchen/KanbanCard';
import StationProgressBar from '@/components/kitchen/StationProgressBar';
import CreateTaskDialog from '@/components/kitchen/CreateTaskDialog';
import { toast } from 'sonner';

const STATUSES = [
  { id: 'assigned', label: 'To Do', color: 'bg-slate-100 border-slate-300', headerColor: 'bg-slate-200 text-slate-700' },
  { id: 'in_progress', label: 'In Progress', color: 'bg-amber-50 border-amber-300', headerColor: 'bg-amber-100 text-amber-800' },
  { id: 'completed', label: 'Completed', color: 'bg-green-50 border-green-300', headerColor: 'bg-green-100 text-green-800' },
  { id: 'on_hold', label: 'On Hold', color: 'bg-red-50 border-red-300', headerColor: 'bg-red-100 text-red-800' },
];

export default function KitchenOperations() {
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [selectedStation, setSelectedStation] = useState('all');
  const [showCreate, setShowCreate] = useState(false);
  const queryClient = useQueryClient();

  const { data: tasks = [], isLoading } = useQuery({
    queryKey: ['kitchen-tasks', selectedDate],
    queryFn: () => base44.entities.KitchenTask.filter({ task_date: selectedDate }),
    refetchInterval: 30000,
  });

  const { data: staff = [] } = useQuery({
    queryKey: ['staff'],
    queryFn: () => base44.entities.StaffMember.filter({ is_active: true }),
  });

  const updateStatusMutation = useMutation({
    mutationFn: ({ id, status }) => base44.entities.KitchenTask.update(id, { status }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['kitchen-tasks', selectedDate] }),
    onError: () => toast.error('Failed to update task status'),
  });

  // Derive stations from tasks
  const stations = useMemo(() => {
    const s = [...new Set(tasks.map(t => t.station).filter(Boolean))].sort();
    return s;
  }, [tasks]);

  const filteredTasks = useMemo(() => {
    if (selectedStation === 'all') return tasks;
    return tasks.filter(t => t.station === selectedStation);
  }, [tasks, selectedStation]);

  // Group tasks by status
  const tasksByStatus = useMemo(() => {
    const groups = {};
    STATUSES.forEach(s => { groups[s.id] = []; });
    filteredTasks.forEach(t => {
      const status = t.status || 'assigned';
      if (groups[status]) groups[status].push(t);
      else groups['assigned'].push(t);
    });
    return groups;
  }, [filteredTasks]);

  // Station-level progress
  const stationProgress = useMemo(() => {
    return stations.map(station => {
      const stationTasks = tasks.filter(t => t.station === station);
      const completed = stationTasks.filter(t => t.status === 'completed').length;
      return { station, total: stationTasks.length, completed };
    });
  }, [tasks, stations]);

  // Overall progress
  const totalCompleted = tasks.filter(t => t.status === 'completed').length;
  const overallProgress = tasks.length > 0 ? Math.round((totalCompleted / tasks.length) * 100) : 0;

  const handleDragEnd = (result) => {
    const { destination, source, draggableId } = result;
    if (!destination) return;
    if (destination.droppableId === source.droppableId) return;
    updateStatusMutation.mutate({ id: draggableId, status: destination.droppableId });
  };

  const handleRefresh = () => {
    queryClient.invalidateQueries({ queryKey: ['kitchen-tasks', selectedDate] });
    toast.success('Tasks refreshed');
  };

  return (
    <div className="space-y-5 h-full">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold font-display flex items-center gap-3">
            <ChefHat className="w-7 h-7 text-primary" />
            Kitchen Operations
          </h1>
          <p className="text-muted-foreground mt-1">Drag tasks between columns to update status</p>
        </div>
        <div className="flex flex-wrap gap-2 items-center">
          <Input
            type="date"
            value={selectedDate}
            onChange={e => setSelectedDate(e.target.value)}
            className="w-40"
          />
          <Button variant="outline" size="sm" onClick={handleRefresh} className="gap-1.5">
            <RefreshCw className="w-3.5 h-3.5" /> Refresh
          </Button>
          <Button size="sm" onClick={() => setShowCreate(true)} className="gap-1.5">
            <Plus className="w-4 h-4" /> New Task
          </Button>
        </div>
      </div>

      {/* Overall Progress */}
      {tasks.length > 0 && (
        <div className="bg-card border border-border rounded-xl p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-semibold">Overall Day Progress</span>
            <span className="text-sm font-bold text-primary">{overallProgress}% complete</span>
          </div>
          <Progress value={overallProgress} className="h-2.5 mb-3" />
          <div className="flex flex-wrap gap-3">
            {STATUSES.map(s => (
              <div key={s.id} className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <span className={`w-2 h-2 rounded-full inline-block ${s.id === 'completed' ? 'bg-green-500' : s.id === 'in_progress' ? 'bg-amber-500' : s.id === 'on_hold' ? 'bg-red-400' : 'bg-slate-400'}`} />
                {s.label}: <strong className="text-foreground">{(tasksByStatus[s.id] || []).length}</strong>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Station Progress Bars */}
      {stationProgress.length > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-3">
          {stationProgress.map(sp => (
            <StationProgressBar key={sp.station} {...sp} />
          ))}
        </div>
      )}

      {/* Station Filter */}
      {stations.length > 0 && (
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setSelectedStation('all')}
            className={`px-3 py-1 rounded-full text-xs font-medium border transition-colors ${selectedStation === 'all' ? 'bg-primary text-primary-foreground border-primary' : 'bg-card border-border hover:border-primary hover:text-primary'}`}
          >
            All Stations
          </button>
          {stations.map(s => (
            <button
              key={s}
              onClick={() => setSelectedStation(s)}
              className={`px-3 py-1 rounded-full text-xs font-medium border transition-colors ${selectedStation === s ? 'bg-primary text-primary-foreground border-primary' : 'bg-card border-border hover:border-primary hover:text-primary'}`}
            >
              {s}
            </button>
          ))}
        </div>
      )}

      {/* Kanban Board */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {STATUSES.map(s => (
            <div key={s.id} className="bg-card border border-border rounded-xl h-64 animate-pulse" />
          ))}
        </div>
      ) : tasks.length === 0 ? (
        <div className="text-center py-20 text-muted-foreground">
          <CalendarDays className="w-14 h-14 mx-auto mb-4 opacity-30" />
          <p className="text-lg font-medium">No tasks scheduled</p>
          <p className="text-sm mt-1">Create a task for {format(new Date(selectedDate + 'T00:00:00'), 'MMMM d, yyyy')}</p>
          <Button className="mt-4" onClick={() => setShowCreate(true)}>
            <Plus className="w-4 h-4 mr-2" /> Create Task
          </Button>
        </div>
      ) : (
        <DragDropContext onDragEnd={handleDragEnd}>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 pb-6">
            {STATUSES.map(status => (
              <div key={status.id} className="flex flex-col min-h-0">
                {/* Column Header */}
                <div className={`flex items-center justify-between px-3 py-2.5 rounded-t-xl border border-b-0 ${status.headerColor} border-transparent`}>
                  <span className="text-xs font-bold uppercase tracking-wider">{status.label}</span>
                  <Badge variant="secondary" className="text-xs h-5 px-1.5">
                    {(tasksByStatus[status.id] || []).length}
                  </Badge>
                </div>

                {/* Drop Zone */}
                <Droppable droppableId={status.id}>
                  {(provided, snapshot) => (
                    <div
                      ref={provided.innerRef}
                      {...provided.droppableProps}
                      className={`flex-1 min-h-48 p-2 rounded-b-xl border transition-colors space-y-2 ${status.color} ${snapshot.isDraggingOver ? 'ring-2 ring-primary/40' : ''}`}
                    >
                      {(tasksByStatus[status.id] || []).map((task, index) => (
                        <Draggable key={task.id} draggableId={task.id} index={index}>
                          {(provided, snapshot) => (
                            <div
                              ref={provided.innerRef}
                              {...provided.draggableProps}
                              {...provided.dragHandleProps}
                            >
                              <KanbanCard task={task} isDragging={snapshot.isDragging} />
                            </div>
                          )}
                        </Draggable>
                      ))}
                      {provided.placeholder}
                      {(tasksByStatus[status.id] || []).length === 0 && !snapshot.isDraggingOver && (
                        <div className="flex items-center justify-center h-20 text-xs text-muted-foreground/50 italic">
                          Drop tasks here
                        </div>
                      )}
                    </div>
                  )}
                </Droppable>
              </div>
            ))}
          </div>
        </DragDropContext>
      )}

      <CreateTaskDialog
        open={showCreate}
        onClose={() => setShowCreate(false)}
        staff={staff}
        selectedDate={selectedDate}
        onCreated={() => {
          queryClient.invalidateQueries({ queryKey: ['kitchen-tasks', selectedDate] });
          setShowCreate(false);
        }}
      />
    </div>
  );
}