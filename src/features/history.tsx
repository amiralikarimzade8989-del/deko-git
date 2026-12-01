import { useEffect, useMemo, useState } from 'react';
import { Background, Controls, Handle, Position, ReactFlow, type Edge, type Node, type NodeProps } from '@xyflow/react';
import { GitCommitHorizontal, Search } from 'lucide-react';
import '@xyflow/react/dist/style.css';
import { failure, readGit } from '../api';
import { Message } from '../components/ui';
import type { Form } from '../components/action-form';
import { useLanguage } from '../i18n';
import type { Inspect, Perform } from './changes';
import { graphRows, parseHistory, type Commit } from './history-model';

type VersionNode = Node<{ oid: string; summary: string }, 'version'>;
function Version({ data }: NodeProps<VersionNode>) {
  return <div className="graph-version" dir="auto"><Handle type="target" position={Position.Top}/><GitCommitHorizontal size={15}/>
    <strong>{data.summary}</strong><code>{data.oid.slice(0, 7)}</code><Handle type="source" position={Position.Bottom}/></div>;
}
const nodeTypes = { version: Version };

export function History({ path, revision, inspect, run, ask, advanced, openSearch }: {
  path: string; revision: string | null; inspect: Inspect; run: Perform; ask: (form: Form) => void; advanced: boolean; openSearch: string;
}) {
  const { l } = useLanguage();
  const [rows, setRows] = useState<Commit[]>([]);
  const [offset, setOffset] = useState(0);
  const [search, setSearch] = useState(openSearch);
  const [term, setTerm] = useState(openSearch);
  const [layout, setLayout] = useState<'list' | 'graph'>('list');
  const [selected, setSelected] = useState<Commit>();
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(true);
  useEffect(() => {
    const controller = new AbortController();
    setBusy(true); setMessage('');
    readGit(path, { kind: 'history', a: term, index: offset }, controller.signal).then(value => {
      if (!controller.signal.aborted) setRows(parseHistory(value.text));
    }).catch(e => { if (!controller.signal.aborted) setMessage(failure(e).message); }).finally(() => { if (!controller.signal.aborted) setBusy(false); });
    return () => { controller.abort(); };
  }, [path, revision, offset, term]);
  useEffect(() => { setSearch(openSearch); setTerm(openSearch); setOffset(0); }, [openSearch]);
  const graph = useMemo(() => {
    const nodes: VersionNode[] = graphRows(rows).map((commit, index) => ({
      id: commit.oid, type: 'version', position: { x: commit.lane * 315, y: index * 65 },
      data: { oid: commit.oid, summary: commit.summary }, draggable: false,
    }));
    const known = new Set(nodes.map(node => node.id));
    const edges: Edge[] = rows.flatMap(commit => commit.parents.filter(parent => known.has(parent))
      .map(parent => ({ id: commit.oid + parent, source: commit.oid, target: parent, type: 'smoothstep' })));
    return { nodes, edges };
  }, [rows]);
  const choose = (commit: Commit) => setSelected(commit);
  const uiLocale = l('en', 'fa');
  return <div className="page stack">
    <div className="page-intro"><h1>{l('Version history', 'تاریخچهٔ نسخه‌ها')}</h1><p>{l('Inspect previous versions and see how work paths connect.', 'نسخه‌های پیشین و ارتباط مسیرهای کار را بررسی کنید.')}</p></div>
    <div className="inline toolbar">
      <form className="inline" onSubmit={e => { e.preventDefault(); setTerm(search); setOffset(0); }}>
        <input data-tour="history-search" value={search} onChange={e => setSearch(e.target.value)} aria-label={l('Search commit messages', 'جست‌وجوی پیام نسخه‌ها')} placeholder={l('Search commit messages', 'جست‌وجوی پیام نسخه‌ها')}/><button aria-label={l('Search', 'جست‌وجو')}><Search size={17}/></button>
      </form>
      <div className="segments">
        <button aria-pressed={layout === 'list'} onClick={() => setLayout('list')}>{l('List', 'فهرست')}</button>
        <button data-tour="history-graph" aria-pressed={layout === 'graph'} onClick={() => setLayout('graph')}>{l('Graph', 'نمودار')}</button>
      </div>
      {advanced && <button onClick={() => ask({ kind: 'compare', title: l('Compare versions', 'مقایسهٔ نسخه‌ها'), read: true, inputs: [
        { key: 'a', label: l('Base version or work path', 'نسخه یا مسیر پایه') }, { key: 'b', label: l('Target version or work path', 'نسخه یا مسیر مقصد'), default: 'HEAD' },
      ] })}>{l('Compare', 'مقایسه')}</button>}
    </div>
    {message && <Message error>{message}</Message>}
    {busy ? <p>{l('Reading history…', 'خواندن تاریخچه…')}</p> : rows.length === 0 ? <p className="panel-empty">{l('No matching saved versions.', 'نسخهٔ مطابقی پیدا نشد.')}</p> :
      layout === 'graph' ? <div className="graph" dir="ltr"><ReactFlow nodes={graph.nodes} edges={graph.edges} nodeTypes={nodeTypes}
        nodesConnectable={false} onNodeClick={(_, node) => { const row = rows.find(commit => commit.oid === node.id); if (row) choose(row); }} fitView fitViewOptions={{ maxZoom: 1 }}>
        <Background gap={22}/><Controls showInteractive={false}/>
      </ReactFlow></div> : <div className="panel commit-list">
        {rows.map(commit => <button data-tour="saved-version" key={commit.oid} className="commit-row" aria-pressed={selected?.oid === commit.oid} onClick={() => choose(commit)}>
          <span className="timeline-icon"><GitCommitHorizontal size={17}/></span>
          <span><strong dir="auto">{commit.summary}</strong><small>{commit.author} · {new Date(commit.date).toLocaleDateString(uiLocale)}{commit.refs && ` · ${commit.refs}`}</small></span>
          <code dir="ltr">{commit.oid.slice(0, 8)}</code>
        </button>)}
      </div>}
    {selected && <section className="panel stack selected-commit">
      <h2 dir="auto">{selected.summary}</h2><code dir="ltr">{selected.oid}</code>
      <div className="inline">
        <button onClick={() => void inspect({ kind: 'commitInfo', a: selected.oid }, l('Version details', 'جزئیات نسخه'))}>{l('View changes', 'نمایش تغییرات')}</button>
        {selected.parents.map((parent, i) => <button key={parent} onClick={() => void inspect({ kind: 'commitInfo', a: parent }, l(`Parent ${i + 1}`, `والد ${i + 1}`))}>{l(`Parent ${i + 1}`, `والد ${i + 1}`)}</button>)}
        <button onClick={() => void navigator.clipboard.writeText(selected.oid)}>{l('Copy ID', 'کپی شناسه')}</button>
        {selected.parents.length < 2 && <button onClick={() => void run({ kind: 'revert', a: selected.oid }, l('Undo with a new version', 'بازگردانی با نسخهٔ جدید'), l('Git creates a new version that reverses this version’s changes.', 'گیت نسخهٔ تازه‌ای می‌سازد که اثر این نسخه را معکوس می‌کند.'))}>{l('Undo saved version', 'بازگردانی نسخهٔ ذخیره‌شده')}</button>}
        {advanced && <>
          <button onClick={() => void run({ kind: 'cherryPick', a: selected.oid }, l('Copy saved changes', 'کپی تغییرات ذخیره‌شده'), l('Apply these changes on your current work path.', 'این تغییرات در مسیر کار فعلی اعمال می‌شوند.'))}>{l('Copy changes', 'کپی تغییرات')}</button>
          <button onClick={() => void inspect({ kind: 'verifyCommit', a: selected.oid }, l('Signature details', 'جزئیات امضا'))}>{l('Verify signature', 'بررسی امضا')}</button>
          <button onClick={() => ask({ kind: 'reset', title: l('Move current path to this version', 'انتقال مسیر فعلی به این نسخه'),
            detail: l('Soft keeps files and selections. Mixed keeps files and clears selections. Hard rewrites tracked files and can remove untracked obstructions. Recovery refs preserve saved versions only.', 'نرم فایل‌ها و انتخاب‌ها را نگه می‌دارد. ترکیبی انتخاب‌ها را پاک می‌کند. سخت فایل‌های ردیابی‌شده را بازنویسی و ممکن است فایل‌های مزاحم را حذف کند. مرجع بازیابی فقط نسخه‌های ذخیره‌شده را نگه می‌دارد.'),
            values: { a: selected.oid }, inputs: [{ key: 'b', label: l('Reset mode', 'روش بازنشانی'), mode: 'select', options: [{ value: 'soft', name: l('Soft', 'نرم') }, { value: 'mixed', name: l('Mixed', 'ترکیبی') }, { value: 'hard', name: l('Hard', 'سخت') }] }] })}>{l('Reset path', 'بازنشانی مسیر')}</button>
        </>}
      </div>
    </section>}
    {(offset > 0 || rows.length === 100) && <div className="inline"><button disabled={offset === 0} onClick={() => setOffset(Math.max(0, offset - 100))}>{l('Previous page', 'صفحهٔ پیشین')}</button><button disabled={rows.length < 100} onClick={() => setOffset(offset + 100)}>{l('Next page', 'صفحهٔ بعد')}</button></div>}
  </div>;
}
