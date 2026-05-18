import { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { GitBranch, GitPullRequest, Star, GitFork, AlertCircle, Tag, Clock, User, GitCommit, ExternalLink } from 'lucide-react';

function StatCard({ icon: Icon, label, value, color = 'text-primary' }) {
  return (
    <div className="bg-card border border-border rounded-xl p-5 flex items-center gap-4">
      <div className={`p-2 rounded-lg bg-secondary ${color}`}>
        <Icon className="w-5 h-5" />
      </div>
      <div>
        <p className="text-2xl font-bold">{value ?? '—'}</p>
        <p className="text-xs text-muted-foreground">{label}</p>
      </div>
    </div>
  );
}

function timeAgo(dateStr) {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

export default function GitHub() {
  const [loading, setLoading] = useState(true);
  const [repos, setRepos] = useState([]);
  const [selectedRepo, setSelectedRepo] = useState(null);
  const [data, setData] = useState(null);
  const [tab, setTab] = useState('issues');

  const fetchData = async (repo) => {
    setLoading(true);
    const res = await base44.functions.invoke('githubData', repo ? { repo } : {});
    const d = res.data;
    setRepos(d.repos || []);
    setData(d);
    setLoading(false);
  };

  useEffect(() => { fetchData(null); }, []);

  const handleRepoChange = (repo) => {
    setSelectedRepo(repo);
    fetchData(repo);
  };

  const rd = data?.repoDetails;

  const TABS = [
    { key: 'issues', label: 'Issues', count: data?.issues?.length },
    { key: 'prs', label: 'Pull Requests', count: data?.prs?.length },
    { key: 'commits', label: 'Commits', count: data?.commits?.length },
    { key: 'releases', label: 'Releases', count: data?.releases?.length },
  ];

  return (
    <div className="space-y-6 pb-8">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold font-display">GitHub</h1>
          {data?.user && (
            <p className="text-sm text-muted-foreground flex items-center gap-1.5 mt-1">
              <User className="w-3.5 h-3.5" /> {data.user.login} · {data.user.public_repos} public repos
            </p>
          )}
        </div>
        <div className="w-72">
          <Select value={selectedRepo || ''} onValueChange={handleRepoChange}>
            <SelectTrigger>
              <SelectValue placeholder="Select a repository…" />
            </SelectTrigger>
            <SelectContent>
              {repos.map(r => (
                <SelectItem key={r.full_name} value={r.full_name}>{r.full_name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Repo Stats */}
      {selectedRepo && (
        loading ? (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-20" />)}
          </div>
        ) : rd && !rd.message ? (
          <>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <StatCard icon={Star} label="Stars" value={rd.stargazers_count} color="text-yellow-400" />
              <StatCard icon={GitFork} label="Forks" value={rd.forks_count} color="text-blue-400" />
              <StatCard icon={AlertCircle} label="Open Issues" value={rd.open_issues_count} color="text-red-400" />
              <StatCard icon={GitBranch} label="Default Branch" value={rd.default_branch} color="text-green-400" />
            </div>
            {rd.description && (
              <div className="bg-card border border-border rounded-xl p-4 flex items-start justify-between gap-4">
                <p className="text-sm text-muted-foreground">{rd.description}</p>
                <a href={rd.html_url} target="_blank" rel="noreferrer" className="text-primary hover:underline flex items-center gap-1 text-sm shrink-0">
                  View on GitHub <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            )}
          </>
        ) : null
      )}

      {/* Tabs */}
      {selectedRepo && (
        <div className="space-y-4">
          <div className="flex gap-1 bg-secondary rounded-lg p-1 w-fit">
            {TABS.map(t => (
              <button
                key={t.key}
                onClick={() => setTab(t.key)}
                className={`px-4 py-1.5 rounded-md text-sm font-medium transition-colors flex items-center gap-1.5 ${
                  tab === t.key ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                {t.label}
                {t.count > 0 && <span className="text-xs bg-primary/20 text-primary px-1.5 py-0.5 rounded-full">{t.count}</span>}
              </button>
            ))}
          </div>

          {loading ? (
            <div className="space-y-2">{[...Array(5)].map((_, i) => <Skeleton key={i} className="h-16" />)}</div>
          ) : (
            <>
              {/* Issues */}
              {tab === 'issues' && (
                <div className="space-y-2">
                  {data.issues.length === 0 && <p className="text-muted-foreground text-sm p-4">No open issues.</p>}
                  {data.issues.map(issue => (
                    <a key={issue.id} href={issue.html_url} target="_blank" rel="noreferrer"
                      className="flex items-start gap-3 bg-card border border-border rounded-xl p-4 hover:border-primary/40 transition-colors group">
                      <AlertCircle className="w-4 h-4 text-green-400 mt-0.5 shrink-0" />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium group-hover:text-primary transition-colors truncate">{issue.title}</p>
                        <p className="text-xs text-muted-foreground mt-0.5">#{issue.number} · opened {timeAgo(issue.created_at)} by {issue.user.login}</p>
                        <div className="flex gap-1 mt-1.5 flex-wrap">
                          {issue.labels.map(l => (
                            <span key={l.id} className="text-xs px-1.5 py-0.5 rounded-full border" style={{ borderColor: `#${l.color}`, color: `#${l.color}` }}>{l.name}</span>
                          ))}
                        </div>
                      </div>
                      {issue.comments > 0 && <span className="text-xs text-muted-foreground shrink-0">{issue.comments} 💬</span>}
                    </a>
                  ))}
                </div>
              )}

              {/* PRs */}
              {tab === 'prs' && (
                <div className="space-y-2">
                  {data.prs.length === 0 && <p className="text-muted-foreground text-sm p-4">No open pull requests.</p>}
                  {data.prs.map(pr => (
                    <a key={pr.id} href={pr.html_url} target="_blank" rel="noreferrer"
                      className="flex items-start gap-3 bg-card border border-border rounded-xl p-4 hover:border-primary/40 transition-colors group">
                      <GitPullRequest className="w-4 h-4 text-purple-400 mt-0.5 shrink-0" />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium group-hover:text-primary transition-colors truncate">{pr.title}</p>
                        <p className="text-xs text-muted-foreground mt-0.5">#{pr.number} · {pr.head.ref} → {pr.base.ref} · {timeAgo(pr.created_at)} by {pr.user.login}</p>
                      </div>
                      <Badge variant="outline" className="text-xs shrink-0">{pr.draft ? 'Draft' : 'Open'}</Badge>
                    </a>
                  ))}
                </div>
              )}

              {/* Commits */}
              {tab === 'commits' && (
                <div className="space-y-2">
                  {data.commits.length === 0 && <p className="text-muted-foreground text-sm p-4">No commits found.</p>}
                  {data.commits.map(c => (
                    <a key={c.sha} href={c.html_url} target="_blank" rel="noreferrer"
                      className="flex items-start gap-3 bg-card border border-border rounded-xl p-4 hover:border-primary/40 transition-colors group">
                      <GitCommit className="w-4 h-4 text-primary mt-0.5 shrink-0" />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium group-hover:text-primary transition-colors truncate">{c.commit.message.split('\n')[0]}</p>
                        <p className="text-xs text-muted-foreground mt-0.5">
                          {c.sha.slice(0, 7)} · {c.commit.author.name} · {timeAgo(c.commit.author.date)}
                        </p>
                      </div>
                    </a>
                  ))}
                </div>
              )}

              {/* Releases */}
              {tab === 'releases' && (
                <div className="space-y-2">
                  {data.releases.length === 0 && <p className="text-muted-foreground text-sm p-4">No releases yet.</p>}
                  {data.releases.map(r => (
                    <a key={r.id} href={r.html_url} target="_blank" rel="noreferrer"
                      className="flex items-start gap-3 bg-card border border-border rounded-xl p-4 hover:border-primary/40 transition-colors group">
                      <Tag className="w-4 h-4 text-yellow-400 mt-0.5 shrink-0" />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <p className="text-sm font-medium group-hover:text-primary transition-colors">{r.name || r.tag_name}</p>
                          {r.prerelease && <Badge variant="outline" className="text-xs">Pre-release</Badge>}
                          {r.latest && <Badge className="text-xs">Latest</Badge>}
                        </div>
                        <p className="text-xs text-muted-foreground mt-0.5 flex items-center gap-1">
                          <Clock className="w-3 h-3" /> {timeAgo(r.published_at)} · {r.author.login}
                        </p>
                        {r.body && <p className="text-xs text-muted-foreground mt-1.5 line-clamp-2">{r.body}</p>}
                      </div>
                    </a>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      )}

      {/* Prompt to select a repo */}
      {!selectedRepo && !loading && (
        <div className="text-center py-16 text-muted-foreground">
          <GitBranch className="w-12 h-12 mx-auto mb-3 opacity-30" />
          <p className="text-lg font-medium">Select a repository above</p>
          <p className="text-sm mt-1">to view issues, PRs, commits, and releases</p>
        </div>
      )}
    </div>
  );
}