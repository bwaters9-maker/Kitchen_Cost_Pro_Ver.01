import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Plus, GraduationCap } from 'lucide-react';
import StaffProgressBoard from '@/components/training/StaffProgressBoard';
import ManagerVerificationPanel from '@/components/training/ManagerVerificationPanel';
import AssignModuleModal from '@/components/training/AssignModuleModal';

export default function TrainingDashboard() {
  const [tab, setTab] = useState('staff');
  const [showAssign, setShowAssign] = useState(false);
  const queryClient = useQueryClient();

  const { data: completions = [] } = useQuery({
    queryKey: ['module-completions'],
    queryFn: () => base44.entities.ModuleCompletion.list('-completed_at', 200),
  });

  const { data: modules = [] } = useQuery({
    queryKey: ['training-modules'],
    queryFn: () => base44.entities.TrainingModule.filter({ is_active: true }),
  });

  const { data: staff = [] } = useQuery({
    queryKey: ['staff'],
    queryFn: () => base44.entities.StaffMember.filter({ is_active: true }),
  });

  const verifyMutation = useMutation({
    mutationFn: ({ id, status, notes }) =>
      base44.entities.ModuleCompletion.update(id, { status, notes }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['module-completions'] }),
  });

  const pendingVerification = completions.filter(c => c.status === 'completed');
  const totalPassed = completions.filter(c => c.status === 'passed').length;

  return (
    <div className="space-y-6 max-w-7xl">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-3xl font-bold font-display flex items-center gap-3">
            <GraduationCap className="w-8 h-8 text-primary" />
            Training & Skill Tracking
          </h1>
          <p className="text-muted-foreground mt-1">
            {staff.length} staff · {modules.length} modules · {totalPassed} skills verified
          </p>
        </div>
        <Button onClick={() => setShowAssign(true)} className="gap-2">
          <Plus className="w-4 h-4" />
          Assign Module
        </Button>
      </div>

      {/* Summary pills */}
      <div className="flex flex-wrap gap-3">
        <div className="bg-amber-50 border border-amber-200 text-amber-800 text-sm font-medium px-4 py-2 rounded-full">
          {pendingVerification.length} awaiting manager verification
        </div>
        <div className="bg-green-50 border border-green-200 text-green-800 text-sm font-medium px-4 py-2 rounded-full">
          {totalPassed} skills passed
        </div>
        <div className="bg-blue-50 border border-blue-200 text-blue-800 text-sm font-medium px-4 py-2 rounded-full">
          {completions.filter(c => c.status === 'in_progress').length} in progress
        </div>
      </div>

      <Tabs value={tab} onValueChange={setTab}>
        <TabsList>
          <TabsTrigger value="staff">Staff Progress</TabsTrigger>
          <TabsTrigger value="manager" className="relative">
            Manager Verification
            {pendingVerification.length > 0 && (
              <span className="ml-2 bg-amber-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full">
                {pendingVerification.length}
              </span>
            )}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="staff" className="mt-4">
          <StaffProgressBoard
            staff={staff}
            modules={modules}
            completions={completions}
          />
        </TabsContent>

        <TabsContent value="manager" className="mt-4">
          <ManagerVerificationPanel
            completions={pendingVerification}
            modules={modules}
            onVerify={(id, status, notes) => verifyMutation.mutate({ id, status, notes })}
          />
        </TabsContent>
      </Tabs>

      {showAssign && (
        <AssignModuleModal
          staff={staff}
          modules={modules}
          onClose={() => setShowAssign(false)}
          onSuccess={() => {
            queryClient.invalidateQueries({ queryKey: ['module-completions'] });
            setShowAssign(false);
          }}
        />
      )}
    </div>
  );
}