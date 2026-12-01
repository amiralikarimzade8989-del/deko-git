import { useEffect, useState } from 'react';
import { GitBranch, GitMerge, Plus } from 'lucide-react';
import { failure, readGit } from '../api';
import type { Form } from '../components/action-form';
import { Message } from '../components/ui';
import { useLanguage } from '../i18n';
import type { Inspect, Perform } from './changes';

export function Branches({ path, marker, advanced, busy, ask, run, inspect }: {
  path: string; marker: number; advanced: boolean; busy: boolean; ask: (form: Form) => void; run: Perform; inspect: Inspect;
}) {
  const { l, t } = useLanguage();
  const [rows, setRows] = useState<string[][]>([]);
  const [error, setError] = useState('');
  useEffect(() => {
    const controller = new AbortController();
    readGit(path, { kind: 'refs' }, controller.signal).then(value => { if (!controller.signal.aborted) { setRows(value.text.trimEnd().split('\n').filter(Boolean).map(row => row.split('\t'))); setError(''); } })
      .catch(e => { if (!controller.signal.aborted) setError(failure(e).message); });
    return () => { controller.abort(); };
  }, [path, marker]);
  return <div className="page stack">
    <div className="page-intro heading-action"><div><h1>{t('branches')}</h1><p>{l('Work on a separate branch and combine your changes when ready.', 'روی شاخه‌ای جدا کار کنید و هر زمان آماده بودید تغییرات را ترکیب کنید.')}</p></div>
      <button data-tour="create-branch" className="primary" disabled={busy} onClick={() => ask({ kind: 'branch', title: l('Create work path', 'ساخت مسیر کار'),
        detail: l('Create a branch from the current version or choose another starting point.', 'شاخه‌ای از نسخهٔ فعلی بسازید یا نقطهٔ شروع دیگری انتخاب کنید.'),
        inputs: [
          { key: 'a', label: l('New work path name', 'نام مسیر کار جدید') },
          { key: 'b', label: l('Starting ref (optional)', 'مرجع شروع (اختیاری)'), optional: true },
          { key: 'checked', label: l('Switch to the new work path', 'تغییر به مسیر کار جدید'), mode: 'check', default: true },
        ]})}><Plus size={17}/>{l('Create work path', 'ساخت مسیر کار')}</button>
    </div>
    {error && <Message error>{error}</Message>}
    {rows.length === 0 ? <p className="panel-empty">{l('Work paths appear after the first saved version.', 'مسیرهای کار پس از اولین نسخهٔ ذخیره‌شده نمایش داده می‌شوند.')}</p> : <div className="panel">
      {rows.filter(([r]) => !r.endsWith('/HEAD')).map(([ref, oid, upstream, current]) => {
        const local = ref.startsWith('refs/heads/');
        const name = ref.replace(/^refs\/(heads|remotes)\//, '');
        return <div className="branch-row" key={ref}>
          <GitBranch size={19}/><div className="branch-name"><strong dir="ltr">{name}</strong><small dir="ltr">{oid?.slice(0, 8)}{upstream && ` · ${upstream}`}</small></div>
          {current === '*' ? <span className="pill">{l('Current', 'فعلی')}</span> : local ?
            <button data-tour="switch-branch" disabled={busy} onClick={() => void run({ kind: 'switch', a: name }, l('Switch work path', 'تغییر مسیر کار'), l(`Switch the working folder to ${name}.`, `پوشهٔ کاری به ${name} تغییر می‌کند.`))}>{l('Switch', 'تغییر')}</button> :
            <button disabled={busy} onClick={() => ask({ kind: 'track', title: l('Track online work path', 'ردیابی مسیر کار آنلاین'), values: { b: ref }, inputs: [{ key: 'a', label: l('Local name', 'نام محلی'), default: name.split('/').slice(1).join('/') }] })}>{l('Track', 'ردیابی')}</button>}
          {advanced && <details className="item-options"><summary>{l('Options', 'گزینه‌ها')}</summary>
            <div className="inline">
              {current !== '*' && <>
                <button disabled={busy} onClick={() => void inspect({ kind: 'compare', a: 'HEAD', b: ref }, l('Compare with current work path', 'مقایسه با مسیر کار فعلی'))}>{l('Compare', 'مقایسه')}</button>
                <button disabled={busy} onClick={() => void run({ kind: 'merge', a: ref }, l('Combine work paths', 'ترکیب مسیرهای کار'), l(`Combine ${name} into the current work path. Git pauses if files conflict.`, `${name} با مسیر کار فعلی ترکیب می‌شود. گیت در صورت تعارض متوقف می‌شود.`))}><GitMerge size={15}/>{l('Combine', 'ترکیب')}</button>
                <button disabled={busy} onClick={() => void run({ kind: 'rebase', a: ref }, l('Move changes onto a new base', 'انتقال تغییرات به پایهٔ جدید'), l('This rewrites versions on the current work path. Avoid rebasing shared history.', 'این کار نسخه‌های مسیر فعلی را بازنویسی می‌کند. تاریخچهٔ مشترک را بازنویسی نکنید.'))}>{l('Rebase', 'تغییر پایه')}</button>
              </>}
              {local && <>
                <button disabled={busy} onClick={() => ask({ kind: 'renameBranch', title: l('Rename local work path', 'تغییر نام مسیر کار محلی'), values: { a: name }, inputs: [{ key: 'b', label: l('New name', 'نام جدید') }] })}>{l('Rename', 'تغییر نام')}</button>
                <button disabled={busy} onClick={() => ask({ kind: 'upstream', title: l('Set upstream', 'تنظیم مسیر بالادست'), values: { a: name }, inputs: [{ key: 'b', label: l('Upstream work path', 'مسیر کار بالادست') }] })}>{l('Set upstream', 'تنظیم بالادست')}</button>
                {current !== '*' && <button disabled={busy} onClick={() => void run({ kind: 'deleteBranch', a: name }, l('Delete local work path', 'حذف مسیر کار محلی'), l(`Delete ${name} locally. Git refuses to delete an unmerged branch.`, `${name} به‌صورت محلی حذف می‌شود. گیت شاخهٔ ادغام‌نشده را حذف نمی‌کند.`))}>{l('Delete locally', 'حذف محلی')}</button>}
              </>}
            </div>
          </details>}
        </div>;
      })}
    </div>}
  </div>;
}
