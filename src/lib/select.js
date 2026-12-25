// Pick the launches that belong to this PR. Branch is the reliable key (GitHub
// Actions stamps launches with the merge SHA, not the PR head), so: exact-branch
// match, then prefer the commit group that matches the PR head SHA if present,
// else the most-recent commit's launches.
export function selectLaunches(launches, branch, sha) {
  const onBranch = launches.filter((l) => (l.branch || '') === branch);
  if (!onBranch.length) return { launches: [], commit: null };

  const shaMatch = sha
    ? onBranch.filter(
        (l) => l.commit && (l.commit === sha || l.commit.startsWith(sha) || sha.startsWith(l.commit)),
      )
    : [];
  if (shaMatch.length) return { launches: shaMatch, commit: shaMatch[0].commit };

  // Most recent first, then group by that top launch's commit.
  const sorted = [...onBranch].sort(
    (a, b) => new Date(b.createdAt || b.startedAt || 0) - new Date(a.createdAt || a.startedAt || 0),
  );
  const topCommit = sorted[0].commit;
  const group = topCommit ? sorted.filter((l) => l.commit === topCommit) : [sorted[0]];
  return { launches: group, commit: topCommit || null };
}
