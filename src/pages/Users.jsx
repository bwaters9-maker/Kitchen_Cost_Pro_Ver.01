import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { Users, UserPlus, ShieldCheck, Shield, Mail, Loader2 } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';

const ROLE_CONFIG = {
  admin: {
    label: 'Admin',
    description: 'Full access — can manage users, recipes, costs, and all settings',
    icon: ShieldCheck,
    className: 'bg-primary/10 text-primary border-primary/20',
  },
  user: {
    label: 'Staff',
    description: 'Can view recipes, manage prep checklists, and update inventory',
    icon: Shield,
    className: 'bg-secondary text-secondary-foreground border-border',
  },
};

export default function UsersPage() {
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState('user');
  const [inviting, setInviting] = useState(false);
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { data: currentUser } = useQuery({
    queryKey: ['me'],
    queryFn: () => base44.auth.me(),
  });

  const { data: users = [], isLoading } = useQuery({
    queryKey: ['users'],
    queryFn: () => base44.entities.User.list(),
    enabled: currentUser?.role === 'admin',
  });

  const updateRoleMutation = useMutation({
    mutationFn: ({ id, role }) => base44.entities.User.update(id, { role }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      toast({ title: 'Role updated' });
    },
  });

  const handleInvite = async () => {
    if (!inviteEmail.trim()) return;
    setInviting(true);
    try {
      await base44.users.inviteUser(inviteEmail.trim(), inviteRole);
      toast({ title: 'Invitation sent', description: `${inviteEmail} has been invited as ${ROLE_CONFIG[inviteRole].label}.` });
      setInviteEmail('');
      setInviteRole('user');
    } catch (e) {
      toast({ title: 'Error', description: e.message, variant: 'destructive' });
    }
    setInviting(false);
  };

  if (currentUser?.role !== 'admin') {
    return (
      <div className="flex flex-col items-center justify-center py-32 text-muted-foreground">
        <ShieldCheck className="w-14 h-14 mb-4 opacity-20" />
        <p className="text-lg font-medium">Admin access required</p>
        <p className="text-sm mt-1">Only admins can manage users and permissions.</p>
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-3xl">
      <div>
        <h1 className="text-3xl font-bold font-display">Users & Permissions</h1>
        <p className="text-muted-foreground mt-1">Invite staff and manage access levels</p>
      </div>

      {/* Permission Levels */}
      <div className="bg-card border border-border rounded-xl p-6 space-y-4">
        <h2 className="font-semibold text-base flex items-center gap-2">
          <Shield className="w-4 h-4 text-primary" /> Permission Levels
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {Object.entries(ROLE_CONFIG).map(([role, cfg]) => (
            <div key={role} className={`rounded-lg border px-4 py-3 ${cfg.className}`}>
              <div className="flex items-center gap-2 mb-1">
                <cfg.icon className="w-4 h-4" />
                <span className="font-semibold text-sm">{cfg.label}</span>
              </div>
              <p className="text-xs opacity-75">{cfg.description}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Invite */}
      <div className="bg-card border border-border rounded-xl p-6 space-y-4">
        <h2 className="font-semibold text-base flex items-center gap-2">
          <UserPlus className="w-4 h-4 text-primary" /> Invite User
        </h2>
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              className="pl-10"
              placeholder="colleague@email.com"
              value={inviteEmail}
              onChange={e => setInviteEmail(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleInvite()}
            />
          </div>
          <Select value={inviteRole} onValueChange={setInviteRole}>
            <SelectTrigger className="w-36">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="user">Staff</SelectItem>
              <SelectItem value="admin">Admin</SelectItem>
            </SelectContent>
          </Select>
          <Button onClick={handleInvite} disabled={inviting || !inviteEmail.trim()} className="gap-2">
            {inviting ? <Loader2 className="w-4 h-4 animate-spin" /> : <UserPlus className="w-4 h-4" />}
            Invite
          </Button>
        </div>
      </div>

      {/* User List */}
      <div className="bg-card border border-border rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-border flex items-center gap-2">
          <Users className="w-4 h-4 text-primary" />
          <h2 className="font-semibold text-base">Team Members</h2>
          {!isLoading && <Badge variant="secondary" className="ml-auto">{users.length}</Badge>}
        </div>

        {isLoading ? (
          <div className="p-4 space-y-3">
            {Array(3).fill(0).map((_, i) => <Skeleton key={i} className="h-14 rounded-lg" />)}
          </div>
        ) : (
          <div className="divide-y divide-border">
            {users.map(user => {
              const cfg = ROLE_CONFIG[user.role] || ROLE_CONFIG.user;
              const isCurrentUser = user.email === currentUser?.email;
              return (
                <div key={user.id} className="flex items-center gap-4 px-6 py-4">
                  <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center text-primary font-semibold text-sm shrink-0">
                    {(user.full_name || user.email || '?')[0].toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm truncate">
                      {user.full_name || '—'}
                      {isCurrentUser && <span className="ml-2 text-xs text-muted-foreground">(you)</span>}
                    </p>
                    <p className="text-xs text-muted-foreground truncate">{user.email}</p>
                  </div>
                  <Select
                    value={user.role || 'user'}
                    onValueChange={(role) => updateRoleMutation.mutate({ id: user.id, role })}
                    disabled={isCurrentUser}
                  >
                    <SelectTrigger className="w-32 h-8 text-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="user">Staff</SelectItem>
                      <SelectItem value="admin">Admin</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}