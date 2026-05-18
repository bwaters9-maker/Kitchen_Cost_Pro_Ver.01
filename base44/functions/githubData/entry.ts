import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const { accessToken } = await base44.asServiceRole.connectors.getConnection('github');

    const headers = {
      Authorization: `Bearer ${accessToken}`,
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
    };

    const body = await req.json().catch(() => ({}));
    const { repo, path } = body; // e.g. "owner/repo", optional file path

    // Always fetch: user info + repos list
    const [userRes, reposRes] = await Promise.all([
      fetch('https://api.github.com/user', { headers }),
      fetch('https://api.github.com/user/repos?per_page=50&sort=updated', { headers }),
    ]);

    const user = await userRes.json();
    const repos = await reposRes.json();

    // If a file path is requested, fetch file content from the first repo
    if (path && !repo) {
      const firstRepo = Array.isArray(repos) && repos[0] ? repos[0].full_name : null;
      if (!firstRepo) return Response.json({ error: 'No repo found' }, { status: 404 });
      const fileRes = await fetch(`https://api.github.com/repos/${firstRepo}/contents/${path}`, { headers });
      const fileData = await fileRes.json();
      if (fileData.content) {
        const content = atob(fileData.content.replace(/\n/g, ''));
        return Response.json({ content, path, repo: firstRepo });
      }
      return Response.json({ error: 'File not found', detail: fileData }, { status: 404 });
    }

    if (!repo) {
      return Response.json({ user, repos, issues: [], prs: [], commits: [], releases: [] });
    }

    // If a file path is requested within a specific repo
    if (path) {
      const fileRes = await fetch(`https://api.github.com/repos/${repo}/contents/${path}`, { headers });
      const fileData = await fileRes.json();
      if (fileData.content) {
        const content = atob(fileData.content.replace(/\n/g, ''));
        return Response.json({ content, path, repo });
      }
      return Response.json({ error: 'File not found', detail: fileData }, { status: 404 });
    }

    // Fetch repo-specific data in parallel
    const [issuesRes, prsRes, commitsRes, releasesRes, repoRes] = await Promise.all([
      fetch(`https://api.github.com/repos/${repo}/issues?state=open&per_page=20`, { headers }),
      fetch(`https://api.github.com/repos/${repo}/pulls?state=open&per_page=20`, { headers }),
      fetch(`https://api.github.com/repos/${repo}/commits?per_page=20`, { headers }),
      fetch(`https://api.github.com/repos/${repo}/releases?per_page=10`, { headers }),
      fetch(`https://api.github.com/repos/${repo}`, { headers }),
    ]);

    const [issues, prs, commits, releases, repoDetails] = await Promise.all([
      issuesRes.json(),
      prsRes.json(),
      commitsRes.json(),
      releasesRes.json(),
      repoRes.json(),
    ]);

    // issues endpoint returns PRs too, filter them out
    const realIssues = Array.isArray(issues) ? issues.filter(i => !i.pull_request) : [];

    return Response.json({
      user,
      repos: Array.isArray(repos) ? repos : [],
      repoDetails,
      issues: realIssues,
      prs: Array.isArray(prs) ? prs : [],
      commits: Array.isArray(commits) ? commits : [],
      releases: Array.isArray(releases) ? releases : [],
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});