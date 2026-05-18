import { useState } from 'react';
import { Link } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Loader2, UserPlus } from 'lucide-react';
import AddStaffModal from '@/components/auth/AddStaffModal';

export default function SignIn() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showAddStaff, setShowAddStaff] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await base44.auth.loginViaEmailPassword(email, password);
      window.location.href = '/';
    } catch (err) {
      setError(err.message || 'Invalid email or password');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogle = () => {
    base44.auth.loginWithProvider('google', '/');
  };

  const handleMicrosoft = () => {
    base44.auth.loginWithProvider('microsoft', '/');
  };

  const handleApple = () => {
    base44.auth.loginWithProvider('apple', '/');
  };

  const handleFacebook = () => {
    base44.auth.loginWithProvider('facebook', '/');
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4">
      <AddStaffModal isOpen={showAddStaff} onClose={() => setShowAddStaff(false)} />
      <div className="w-full max-w-md space-y-8">
        <div className="text-center">
          <h1 className="font-display text-4xl font-bold text-primary">Kitchen</h1>
          <p className="text-xs text-muted-foreground tracking-widest uppercase mt-1">Cost Pro</p>
          <p className="text-muted-foreground mt-6 text-sm">Sign in to your account</p>
          <button
            onClick={() => setShowAddStaff(true)}
            className="text-xs text-primary hover:underline mt-2 flex items-center justify-center gap-1 mx-auto"
          >
            <UserPlus className="w-3 h-3" /> Admin: Add staff member
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="bg-destructive/10 border border-destructive/20 text-destructive text-sm rounded-lg p-3">
              {error}
            </div>
          )}
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input id="email" type="email" value={email} onChange={e => setEmail(e.target.value)} required placeholder="chef@kitchen.com" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="password">Password</Label>
            <Input id="password" type="password" value={password} onChange={e => setPassword(e.target.value)} required placeholder="••••••••" />
          </div>
          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
            Sign In
          </Button>
        </form>

        <Button variant="outline" className="w-full" onClick={handleGoogle}>
          Continue with Google
        </Button>
        <Button variant="outline" className="w-full" onClick={handleMicrosoft}>
          Continue with Microsoft
        </Button>
        <Button variant="outline" className="w-full" onClick={handleApple}>
          Continue with Apple
        </Button>
        <Button variant="outline" className="w-full" onClick={handleFacebook}>
          Continue with Facebook
        </Button>

        <div className="text-center text-sm space-y-2">
          <Link to="/forgot-password" className="text-primary hover:underline block">Forgot password?</Link>
          <p className="text-muted-foreground">
            Don't have an account?{' '}
            <Link to="/register" className="text-primary hover:underline">Register</Link>
          </p>
        </div>
      </div>
    </div>
  );
}