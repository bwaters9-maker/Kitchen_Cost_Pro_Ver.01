import { Mail } from 'lucide-react';

export default function ChefCard({ user, compact = false }) {
  if (!user) return null;

  if (compact) {
    return (
      <div className="flex gap-3 items-center">
        {user.headshot_url && (
          <img src={user.headshot_url} alt={user.full_name} className="w-12 h-12 rounded-full object-cover" />
        )}
        <div className="flex-1 min-w-0">
          <p className="font-semibold text-sm truncate">{user.full_name}</p>
          {user.title && <p className="text-xs text-muted-foreground truncate">{user.title}</p>}
        </div>
      </div>
    );
  }

  return (
    <div className="bg-card border border-border rounded-lg p-6 space-y-4">
      <div className="flex gap-4">
        {user.headshot_url && (
          <img src={user.headshot_url} alt={user.full_name} className="w-24 h-24 rounded-lg object-cover" />
        )}
        <div className="flex-1">
          <p className="font-semibold text-lg">{user.full_name}</p>
          {user.title && <p className="text-sm text-muted-foreground">{user.title}</p>}
          {user.email && (
            <a href={`mailto:${user.email}`} className="flex items-center gap-1 text-xs text-primary hover:underline mt-2">
              <Mail className="w-3 h-3" /> {user.email}
            </a>
          )}
        </div>
      </div>

      {user.bio && (
        <div className="text-sm text-muted-foreground leading-relaxed">
          {user.bio}
        </div>
      )}

      {user.credentials && user.credentials.length > 0 && (
        <div className="pt-3 border-t border-border space-y-2">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Credentials</p>
          <ul className="space-y-1">
            {user.credentials.map((cred, i) => (
              <li key={i} className="text-sm text-muted-foreground flex items-start gap-2">
                <span className="text-primary mt-1">•</span>
                <span>{cred}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}