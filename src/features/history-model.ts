export interface Commit { oid: string; parents: string[]; author: string; date: string; refs: string; summary: string }

export function parseHistory(text: string): Commit[] {
  const fields = text.split('\0');
  const result: Commit[] = [];
  for (let index = 0; index + 5 < fields.length; index += 6) {
    const [oid, parents, author, date, refs, summary] = fields.slice(index, index + 6);
    result.push({ oid, parents: parents ? parents.split(' ') : [], author, date, refs, summary });
  }
  return result;
}

export function graphRows(commits: Commit[]) {
  const lanes: (string | null)[] = [];
  return commits.map(commit => {
    let lane = lanes.indexOf(commit.oid);
    if (lane === -1) lane = lanes.findIndex(value => value === null);
    if (lane === -1) lane = lanes.length;
    lanes[lane] = null;
    commit.parents.forEach((parent, i) => {
      if (lanes.includes(parent)) return;
      const firstFree = lanes.findIndex(value => value === null);
      const next = i === 0 ? lane : firstFree === -1 ? lanes.length : firstFree;
      if (lanes[next] === null || lanes[next] === undefined) lanes[next] = parent;
    });
    return { ...commit, lane };
  });
}
