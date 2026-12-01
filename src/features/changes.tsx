import { lazy, Suspense, useEffect, useState } from 'react';
import { CheckCircle2, CircleAlert, File, FileDiff, GitCommitHorizontal, Layers, Plus } from 'lucide-react';
import { basename, failure, readGit, type Change, type Reply, type Request, type Status } from '../api';
import { Field, Message } from '../components/ui';
import { useLanguage } from '../i18n';

const DiffEditor = lazy(() => import('./diff-editor'));
export type Perform = (request: Request, title: string, body?: string) => Promise<boolean>;
export type Inspect = (request: Request, title: string) => Promise<void>;

function fileCode(file: Change) {
  return file.conflict ? '!' : file.worktree === '.' ? file.index : file.worktree === '?' ? '+' : file.worktree;
}

export type Draft = { selected?: string; staged?: boolean; summary?: string; description?: string };

export function Changes({ path, status, run, inspect, busy, dark, advanced, identity, draft, changeDraft, refresh }: {
  path: string; status: Status; run: Perform; inspect: Inspect; busy: boolean; dark: boolean; advanced: boolean; identity: () => void; draft: Draft; changeDraft: (change: Draft) => void; refresh: () => void;
}) {
  const { l, t } = useLanguage();
  const { selected, staged = false, summary = '', description = '' } = draft;
  const [unified, setUnified] = useState(false);
  const [detail, setDetail] = useState<Reply>();
  const [image, setImage] = useState('');
  const [detailError, setDetailError] = useState('');
  const [edited, setEdited] = useState('');

  const active = status.files.find(f => f.path === selected) ?? status.files[0];
  const chosen = status.files.filter(f => f.index !== '.' && !f.conflict);
  const unstaged = status.files.filter(f => f.worktree !== '.' && !f.conflict);
  const sequence: Record<string, string> = { merging: 'merge', rebasing: 'rebase', 'cherry-picking': 'cherry-pick', reverting: 'revert', applying: 'am' };
  const currentSequence = sequence[status.state];

  useEffect(() => {
    if (!active || busy) return;
    const controller = new AbortController();
    setImage('');
    readGit(path, { kind: active.conflict ? 'conflict' : 'diff', a: active.path, checked: staged }, controller.signal).then(result => {
      if (controller.signal.aborted) return;
      setDetail(result); setEdited(result.text); setDetailError('');
      if (!staged && result.after === undefined && /\.(png|jpe?g|gif|webp)$/i.test(active.path)) {
        void readGit(path, { kind: 'image', a: active.path }, controller.signal).then(info => { if (!controller.signal.aborted) setImage(info.text); }).catch(() => {});
      }
    }).catch(error => { if (!controller.signal.aborted) setDetailError(failure(error).message); });
    return () => { controller.abort(); };
  }, [active, path, staged, busy]);

  const stage = (file: Change, check: boolean) => {
    const paths = file.original ? [file.path, file.original] : [file.path];
    void run({ kind: check ? 'stage' : 'unstage', paths }, check ? l('Choose changes', 'انتخاب تغییرات') : l('Unchoose changes', 'لغو انتخاب تغییرات'));
  };
  const resolve = (side: string) => active && run({ kind: 'resolve', a: active.path, b: side, text: edited },
    l('Mark file as resolved', 'علامت‌گذاری فایل به عنوان حل‌شده'), l('This replaces the working file with the chosen result and adds it to the next version.', 'نتیجهٔ انتخاب‌شده جای فایل کاری را می‌گیرد و برای نسخهٔ بعدی انتخاب می‌شود.'));

  return <div className="page stack">
    <div className="page-intro heading-action"><div><h1>{t('changes')}</h1><p>{l('Choose the files you want to keep, then give this version a name. You can find it again in History.', 'فایل‌هایی را که می‌خواهید نگه دارید انتخاب کنید و برای این نسخه یک نام بنویسید. بعداً آن را در تاریخچه پیدا می‌کنید.')}</p></div>
      <button data-tour="changes-refresh" disabled={busy} onClick={refresh}>{t('refresh')}</button>
    </div>
    {currentSequence && <Message><div className="inline"><strong dir="ltr">{currentSequence}</strong>
      <button disabled={busy || status.files.some(f => f.conflict)} onClick={() => void run({ kind: 'continue', a: currentSequence }, l('Continue operation', 'ادامهٔ عملیات'), l('Apply the remaining steps.', 'مرحله‌های باقی‌مانده اعمال می‌شود.'))}>{l('Continue', 'ادامه')}</button>
      <button disabled={busy} onClick={() => void run({ kind: 'abort', a: currentSequence }, l('Abort operation', 'لغو عملیات'), l('Git restores the initial state where possible. Conflict edits can be lost.', 'گیت در صورت امکان وضعیت اولیه را بازمی‌گرداند. ویرایش‌های رفع تعارض ممکن است از دست بروند.'))}>{l('Abort', 'لغو')}</button>
    </div></Message>}
    <div className="changes-layout">
      <section className="panel change-list">
        <div className="panel-head"><strong><Layers size={16}/>{l('Changed files', 'فایل‌های تغییرکرده')}</strong><span className="count">{l(`${chosen.length} selected`, `${chosen.length} انتخاب‌شده`)}</span></div>
        {status.files.length > 0 ? <>
          <div className="batch">
            <button disabled={busy || unstaged.length === 0} onClick={() => void run({ kind: 'stage', paths: [...new Set(unstaged.flatMap(f => f.original ? [f.path, f.original] : [f.path]))] }, l('Choose all changes', 'انتخاب همهٔ تغییرات'))}>{l('Choose all', 'انتخاب همه')}</button>
            <button disabled={busy || chosen.length === 0} onClick={() => void run({ kind: 'unstage', paths: [...new Set(chosen.flatMap(f => f.original ? [f.path, f.original] : [f.path]))] }, l('Unchoose all changes', 'لغو انتخاب همه'))}>{l('Unchoose all', 'لغو انتخاب همه')}</button>
          </div>
          <div className="file-list">
            {status.files.map(f => <div className={f.path === active?.path ? 'file-row active' : 'file-row'} key={f.path}>
              <input data-tour="choose-change" type="checkbox" disabled={busy || f.conflict} checked={f.index !== '.' && !f.conflict} aria-label={l('Choose', 'انتخاب') + ' ' + f.path} onChange={e => stage(f, e.target.checked)}/>
              <button data-tour="changed-file" onClick={() => { changeDraft({ selected: f.path }); if (f.path !== active?.path) setDetail(undefined); setDetailError(''); }} title={f.path}>
                <File size={15}/><span dir="auto">{basename(f.path)}{f.original && <small>{f.original}</small>}</span><code className={`file-code code-${fileCode(f)}`}>{fileCode(f)}</code>
              </button>
            </div>)}
          </div>
        </> : <p className="panel-empty"><CheckCircle2 size={20}/>{l('Change or add a file in your project folder, then refresh to see it here.', 'در پوشهٔ پروژه فایلی اضافه کنید یا تغییر دهید و سپس این صفحه را تازه کنید.')}</p>}
        <form className="commit-form stack" onSubmit={event => {
          event.preventDefault(); void run({ kind: 'commit', a: summary, text: description }, t('save'),
            l(`${chosen.length} chosen files will be saved locally on ${status.branch ?? 'detached HEAD'}.`, A(chosen.length, status.branch))
              + '\n' + chosen.map(file => file.path).join('\n')).then(ok => { if (ok) { changeDraft({ summary: '', description: '' }); } });
        }}>
          <h3><GitCommitHorizontal size={17}/>{t('save')}</h3>
          <Field label={l('Name this version', 'نام این نسخه')}><input data-tour="version-name" value={summary} onChange={e => changeDraft({ summary: e.target.value })} required maxLength={120} dir="auto" placeholder={l('For example, finished the first draft', 'مثلاً پیش‌نویس اول را تمام کردم')}/></Field>
          {advanced && <Field label={l('Description (optional)', 'توضیح (اختیاری)')}><textarea rows={3} value={description} onChange={e => changeDraft({ description: e.target.value })} dir="auto"/></Field>}
          <button className="text-button" type="button" onClick={identity}>{l('Review author identity', 'بررسی هویت نویسنده')}</button>
          <button data-tour="save-version" className="primary" disabled={busy || !summary.trim() || !chosen.length || status.files.some(f => f.conflict)}>{t('save')}</button>
        </form>
      </section>
      <section className="panel diff-panel">
        <div className="panel-head"><strong><FileDiff size={17}/>{active ? <span title={active.path} dir="auto">{active.path}</span> : l('File preview', 'پیش‌نمایش فایل')}</strong>
          {active && !active.conflict && <button className="compact" onClick={() => setUnified(!unified)}>{unified ? l('Side by side', 'کنار هم') : l('Unified', 'یکپارچه')}</button>}</div>
        {!active ? <p className="panel-empty">{l('Select a changed file to compare versions.', 'فایل تغییرکرده‌ای را برای مقایسه انتخاب کنید.')}</p> : <>
          {active.index !== '.' && !active.conflict && <label className="check diff-control"><input type="checkbox" checked={staged} onChange={e => { changeDraft({ staged: e.target.checked }); setDetail(undefined); }}/>{l('Show chosen changes', 'نمایش تغییرات انتخاب‌شده')}</label>}
          {detailError ? <Message error>{detailError}</Message> : !detail ? <p className="panel-empty">{t('working')}</p> : active.conflict ? <>
            <Message><strong><CircleAlert size={16}/>{l('Resolve the conflicting file', 'حل تعارض فایل')}</strong></Message>
            <div className="conflict-sides">{[[l('Base', 'پایه'), detail.base], [l('Current (ours)', 'فعلی (ما)'), detail.before], [l('Incoming (theirs)', 'ورودی (آن‌ها)'), detail.after]].map(([label, text]) =>
              <div key={label}><h4>{label}</h4><pre dir="ltr">{text ?? '∅'}</pre></div>)}</div>
            <Field label={l('Resolved text', 'متن حل‌شده')}><textarea dir="ltr" rows={8} value={edited} onChange={e => setEdited(e.target.value)}/></Field>
            <div className="inline toolbar"><button disabled={busy || detail.before === undefined} onClick={() => void resolve('ours')}>{l('Use current', 'استفاده از فعلی')}</button>
              <button disabled={busy || detail.after === undefined} onClick={() => void resolve('theirs')}>{l('Use incoming', 'استفاده از ورودی')}</button>
              <button className="primary" disabled={busy} onClick={() => void resolve('edit')}>{l('Save resolved text', 'ذخیرهٔ متن حل‌شده')}</button></div>
          </> : <>
            {image ? <img className="image-preview" src={image} alt={active.path}/> : detail.before !== undefined || detail.after !== undefined ? <Suspense fallback={<pre dir="ltr">{detail.text}</pre>}>
              <DiffEditor path={active.path} original={detail.before ?? ''} changed={detail.after ?? ''} unified={unified} dark={dark}/>
            </Suspense> : <pre dir="ltr">{detail.text || l('Binary, large, or unreadable file.', 'فایل دودویی، بزرگ یا ناخوانا.')}</pre>}
            <div className="inline toolbar">
              {active.index === '.' && <button disabled={busy} onClick={() => stage(active, true)}><Plus size={15}/>{l('Choose file', 'انتخاب فایل')}</button>}
              {active.worktree !== '.' && active.worktree !== '?' && <button disabled={busy} onClick={() => void run({ kind: 'restore', a: active.path }, l('Restore file', 'بازیابی فایل'), l('DeKo Git backs up the current file and replaces it with the index version.', 'دکو گیت از فایل فعلی پشتیبان می‌گیرد و آن را با نسخهٔ انتخاب‌شده جایگزین می‌کند.'))}>{l('Restore file', 'بازیابی فایل')}</button>}
              {advanced && <><button disabled={busy} onClick={() => void inspect({ kind: 'fileHistory', a: active.path }, l('File history', 'تاریخچهٔ فایل'))}>{l('File history', 'تاریخچهٔ فایل')}</button>
              <button disabled={busy} onClick={() => void inspect({ kind: 'blame', a: active.path }, l('Who last changed this line?', 'چه کسی آخرین تغییر را انجام داد؟'))}>{l('Line history', 'تاریخچهٔ خط')}</button></>}
            </div>
            {detail.text.split('\n').filter(line => line.startsWith('@@ ')).map((header, index) => <div className="inline hunk" key={header}>
              <code dir="ltr">{header}</code><button disabled={busy} onClick={() => void run({ kind: 'stageHunk', a: active.path, checked: staged, index }, staged ? l('Unchoose section', 'لغو انتخاب بخش') : l('Choose section', 'انتخاب بخش'))}>{staged ? l('Unchoose section', 'لغو انتخاب بخش') : l('Choose section', 'انتخاب بخش')}</button>
              {!staged && advanced && <button disabled={busy} onClick={() => void run({ kind: 'restoreHunk', a: active.path, index }, l('Restore section', 'بازیابی بخش'), l('DeKo Git backs up the file and discards working changes in the selected section.', 'دکو گیت از فایل پشتیبان می‌گیرد و تغییرات کاری بخش انتخاب‌شده را حذف می‌کند.'))}>{l('Restore section', 'بازیابی بخش')}</button>}
            </div>)}
          </>}
        </>}
      </section>
    </div>
  </div>;
}

function A(n: number, branch: string | null) {
  return `${n} فایل انتخاب‌شده به‌صورت محلی در ${branch ?? 'شاخهٔ جداشده'} ذخیره می‌شود.`;
}
